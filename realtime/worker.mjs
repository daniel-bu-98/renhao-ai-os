import { createHash, randomInt, randomUUID } from "node:crypto";
import { change, createRoom, expire, hostLease, membership, requestLease, validateCreation, view } from "../lib/river/room.mjs";

const keyPattern = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
const hash = (value) => createHash("sha256").update(value).digest("hex");
const commands = new Set([
  "join",
  "leave",
  "sit",
  "rest",
  "watch",
  "rebuy",
  "chat",
  "play",
  "deal",
  "lock",
  "approve",
  "deny",
  "transfer",
  "kick",
]);

function reply(body, status = 200, origin = "") {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "Access-Control-Allow-Origin": origin,
      Vary: "Origin",
    },
  });
}

const worker = {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/health") return reply({ ok: true, version: 2 });
    const origin = request.headers.get("Origin");
    if (!origin || !env.ORIGINS.split(",").includes(origin)) return new Response(null, { status: 403 });
    const ip = request.headers.get("CF-Connecting-IP") || "dev";
    if (pathname === "/create" && request.method === "POST") {
      if (!(await env.CREATES.limit({ key: ip })).success)
        return reply({ error: "开房太频繁，请稍后再试" }, 429, origin);
      const size = Number(request.headers.get("Content-Length"));
      if (!size || size > 2048) return reply({ error: "请求无效" }, 400, origin);
      const c = await request.json().catch(() => null);
      if (!c || !keyPattern.test(c.key) || !validateCreation(c))
        return reply({ error: "请检查昵称和设置" }, 400, origin);
      // The legacy service only issues 100000..999999. Never probe both services for a room.
      for (let attempt = 0; attempt < 6; attempt++) {
        const code = String(randomInt(100000)).padStart(6, "0");
        const table = env.TABLE.get(env.TABLE.idFromName(code));
        const result = await table.fetch("https://room/create", {
          method: "POST",
          body: JSON.stringify({
            code,
            key: hash(c.key),
            name: c.name,
            avatar: c.avatar,
            blind: c.blind,
            depth: c.depth,
            seats: c.seats,
            seconds: c.seconds,
          }),
        });
        if (result.status === 201) return reply({ code }, 201, origin);
        if (result.status !== 409) break;
      }
      return reply({ error: "暂时无法开房，请重试" }, 503, origin);
    }
    const match = pathname.match(/^\/room\/(0\d{5})$/);
    if (!match || request.method !== "GET" || request.headers.get("Upgrade")?.toLowerCase() !== "websocket")
      return new Response(null, { status: 404 });
    if (!(await env.CONNECTS.limit({ key: ip })).success) return new Response(null, { status: 429 });
    return env.TABLE.get(env.TABLE.idFromName(match[1])).fetch(request);
  },
};

export default worker;

function send(ws, message) {
  try {
    ws.send(JSON.stringify(message));
  } catch {
    /* A disconnected client restores from durable state. */
  }
}

function end(ws, error, id) {
  send(ws, { error, id, ended: true });
  try {
    ws.close(1000, "closed");
  } catch {
    /* Already closed. */
  }
}

// Hibernation keeps sockets and their per-connection identity while the object sleeps.
export class RiverTable {
  constructor(ctx) {
    this.ctx = ctx;
    ctx.blockConcurrencyWhile(async () => {
      this.room = await ctx.storage.get("room");
    });
  }

  async fetch(request) {
    if (new URL(request.url).pathname === "/create") {
      const initial = await request.json();
      if (this.room) return new Response(null, { status: 409 });
      this.room = createRoom({ ...initial, at: Date.now() });
      await this.save();
      return new Response(null, { status: 201 });
    }
    const [client, ws] = Object.values(new WebSocketPair());
    const now = Date.now();
    this.ctx.acceptWebSocket(ws);
    ws.serializeAttachment({ key: null, seen: now, count: 0, since: now });
    if (!this.room || this.room.expires <= now) end(ws, "房间不存在或已结束");
    else if (this.ctx.getWebSockets().length > 40) end(ws, "房间连接已满");
    else await this.schedule(now);
    return new Response(null, { status: 101, webSocket: client });
  }

  connections() {
    return this.ctx
      .getWebSockets()
      .filter((ws) => ws.readyState === 1)
      .map((ws) => ({ ws, ...ws.deserializeAttachment() }));
  }

  // Host ownership follows the connected host, not whichever client sent the last bet.
  presence(now) {
    const r = this.room;
    const online = new Set(
      this.connections()
        .filter((s) => s.key && now - s.seen < hostLease)
        .map((s) => s.key),
    );
    const host = r.members.find((m) => m.id === r.host);
    if (host && online.has(host.key)) r.hostSeen = now;
    if (now - r.hostSeen < hostLease) return false;
    const next = r.members.find((m) => online.has(m.key));
    if (!next) return false;
    r.host = next.id;
    r.hostSeen = now;
    return true;
  }

  async schedule(now) {
    const r = this.room;
    if (!r) return;
    const due = [r.expires, ...r.queue.map((p) => p.at + requestLease)];
    if (r.deadline) due.push(r.deadline);
    const sockets = this.connections();
    const host = r.members.find((m) => m.id === r.host);
    const present = sockets.filter((s) => s.key === host?.key);
    if (!present.length && r.hostSeen + hostLease > now) due.push(r.hostSeen + hostLease);
    for (const s of sockets) due.push(s.seen + (s.key ? hostLease : 10000));
    const at = Math.max(now + 1, Math.min(...due));
    if ((await this.ctx.storage.getAlarm()) !== at) await this.ctx.storage.setAlarm(at);
  }

  async save() {
    if (!this.room.members.length) {
      this.room = null;
      await this.ctx.storage.delete("room");
      await this.ctx.storage.deleteAlarm();
      return;
    }
    await this.ctx.storage.put("room", this.room);
    await this.schedule(Date.now());
  }

  push(sender, id, error, left = false) {
    const now = Date.now();
    for (const { ws, key } of this.connections()) {
      if (!key) continue;
      const ack = ws === sender ? { id, error } : {};
      if (ws === sender && left) {
        send(ws, { id, left: true });
        ws.close(1000, "left");
        continue;
      }
      const state = this.room && view(this.room, key, now);
      if (!state) end(ws, ack.error || "申请未通过或已离开房间", ack.id);
      else send(ws, { ...ack, state });
    }
  }

  async alarm() {
    const r = this.room;
    if (!r) return;
    const now = Date.now();
    if (now >= r.expires) {
      for (const { ws } of this.connections()) end(ws, "房间已结束");
      r.members = [];
      return this.save();
    }
    for (const { ws, key, seen } of this.connections()) {
      if (now - seen >= (key ? hostLease : 10000)) ws.close(4000, "reconnect");
    }
    const transfer = this.presence(now);
    if (expire(r, now) || transfer) {
      r.seq++;
      await this.save();
      this.push();
    } else await this.schedule(now);
  }

  async webSocketMessage(ws, raw) {
    const now = Date.now(),
      r = this.room;
    if (!r || r.expires <= now) return end(ws, "房间已结束");
    const meta = ws.deserializeAttachment();
    if (now - meta.since >= 10000) {
      meta.since = now;
      meta.count = 0;
    }
    if (++meta.count > 40 || typeof raw !== "string" || raw.length > 1500) return end(ws, "请求过多或过长");
    let c;
    try {
      c = JSON.parse(raw);
    } catch {
      return end(ws, "请求无效");
    }
    if (!c || typeof c.op !== "string") return end(ws, "请求无效");
    const first = !meta.key;
    if (first) {
      if (!["join", "restore"].includes(c.op) || !keyPattern.test(c.key)) return end(ws, "连接无效");
      meta.key = hash(c.key);
    } else if (c.key || c.op === "join" || c.op === "restore") return end(ws, "连接无效");
    const key = meta.key;
    meta.seen = now;
    ws.serializeAttachment(meta);
    const current = membership(r, key, now);
    if (c.op !== "join" && !current) return end(ws, "申请未通过或已离开房间");
    const transfer = this.presence(now);
    if (c.op === "restore" || c.op === "ping") {
      if (expire(r, now) || transfer) {
        r.seq++;
        await this.save();
        this.push(ws, c.id);
      } else if (first) send(ws, { id: c.id, state: view(r, key, now) });
      else send(ws, { pong: true });
      return;
    }
    if (
      !commands.has(c.op) ||
      !Number.isSafeInteger(c.id) ||
      (current === "pending" && !["leave", "join"].includes(c.op))
    )
      return send(ws, { id: c.id, error: "操作无效" });
    const error = change(r, { ...c, key, at: now, id: randomUUID(), watch: c.watch === true });
    await this.save();
    this.push(ws, c.id, error, c.op === "leave" && !error);
  }

  async webSocketClose(ws, code) {
    // Finish the hibernating socket's closing handshake so a client can reconnect immediately.
    if (code !== 1006) ws.close();
    const r = this.room;
    if (!r) return;
    const { key, seen } = ws.deserializeAttachment();
    if (r.members.find((m) => m.id === r.host)?.key === key) {
      r.hostSeen = Math.max(r.hostSeen, seen);
      await this.save();
    }
  }

  webSocketError(ws) {
    ws.close(1011, "reconnect");
  }
}

import { createHash, randomInt, randomUUID } from "node:crypto";
import { getHookByToken, getRun, resumeHook, start } from "workflow/api";
import { HookConflictError, HookNotFoundError } from "workflow/internal/errors";
import { river } from "@/workflows/river";
import { membership, needsTick, validateCreation, view } from "@/lib/river/room.mjs";

export const runtime = "nodejs";
export const maxDuration = 30;
const reply = (body, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
const fail = (error, status = 400) => reply({ error }, status);
const gone = () => fail("申请未通过或已离开房间", 410);
const tokenFor = (code) => "river:v1:" + code;
const rates = new Map();

function limited(req, op) {
  // Best-effort per-instance burst limit; bound queues and payloads independently.
  const ip = req.headers.get("x-vercel-forwarded-for") || req.headers.get("x-real-ip") || "local";
  const key = ip + (op === "create" ? ":new" : ":room");
  const minute = Math.floor(Date.now() / 60000);
  if (rates.size > 4096) rates.clear();
  const bucket = rates.get(key);
  const count = bucket?.minute === minute ? bucket.count + 1 : 1;
  rates.set(key, { minute, count });
  return count > (op === "create" ? 10 : 600);
}

async function read(reader, ms) {
  let timer;
  try {
    const result = await Promise.race([
      reader.read(),
      new Promise((resolve) => {
        timer = setTimeout(() => resolve(null), ms);
      }),
    ]);
    if (result?.done) throw new Error("ended");
    return result?.value;
  } finally {
    clearTimeout(timer);
  }
}

async function openRoom(c) {
  for (let i = 0; i < 4; i++) {
    c.code = String(randomInt(100000, 1000000));
    const token = tokenFor(c.code);
    try {
      return await start(river, [token, c], { hook: { token } });
    } catch (e) {
      if (!HookConflictError.is(e)) throw e;
    }
  }
  throw new Error("busy");
}

export async function POST(req) {
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return fail("请求无效", 403);
  if (!req.headers.has("content-length") || Number(req.headers.get("content-length")) > 2048)
    return fail("请求过长", 413);
  const b = await req.json().catch(() => null);
  if (!b || typeof b.key !== "string" || !/^[a-f0-9-]{36}$/.test(b.key) || JSON.stringify(b).length > 1500)
    return fail("请求无效");
  if (limited(req, b.op)) return fail("操作太快，稍后再试", 429);
  const { op, name, avatar, blind, depth, seats, seconds, invite, target, turn, action, amount, text } = b;
  const key = createHash("sha256").update(b.key).digest("hex");
  const c = {
    op,
    key,
    name,
    avatar,
    blind,
    depth,
    seats,
    seconds,
    invite,
    target,
    turn,
    action,
    amount,
    text,
    watch: b.watch === true,
    locked: b.locked === true,
    id: randomUUID(),
    at: Date.now(),
  };
  const creating = op === "create";
  if (creating ? !validateCreation(c) : typeof b.code !== "string" || !/^\d{6}$/.test(b.code))
    return fail("请检查昵称、房号和设置");
  let reader;
  try {
    const hook = creating ? null : await getHookByToken(tokenFor(b.code));
    const run = creating ? await openRoom(c) : getRun(hook.runId);
    // Keep the private stream server-side. Clients receive only their own projection.
    reader = run.getReadable({ startIndex: -1 }).getReader();
    let snapshot = await read(reader, 12000);
    if (!snapshot) return fail("连接超时，请重试", 503);
    if (snapshot.room.expires <= Date.now()) return fail("房间已结束", 410);
    if (!creating) {
      const now = Date.now();
      const current = membership(snapshot.room, key, now);
      if (!current && op !== "join") return gone();
      if (current === "pending" && !["sync", "leave", "join"].includes(op)) return fail("等待房主同意", 403);
      if (op === "sync" && !needsTick(snapshot.room, key, now)) {
        const { room } = snapshot;
        if (room.seq !== b.seq) return reply(view(room, key, now));
        const wait = Math.min(14500, room.expires - now, current === "member" && room.deadline ? room.deadline - now + 100 : 14500);
        const newer = await read(reader, wait);
        if (newer) snapshot = newer;
        // A timed-out read still owns the next chunk. Let a fresh poll send any
        // due tick rather than losing its acknowledgement to that pending read.
        const after = Date.now();
        if (!membership(snapshot.room, key, after)) return gone();
        // Older clients still expect JSON on an idle poll.
        if (b.minimal === true && snapshot.room.seq === b.seq)
          return new Response(null, { status: 204, headers: { "Cache-Control": "private, no-store" } });
        return reply(view(snapshot.room, key, after));
      }
      if (op === "sync") {
        c.op = "tick";
        c.at = Date.now();
      }
      await resumeHook(hook, c);
      const until = Date.now() + (op === "sync" ? 5500 : 12000);
      do {
        snapshot = await read(reader, Math.max(1, until - Date.now()));
        if (!snapshot) return fail("同步超时，请重试", 503);
      } while (snapshot.id !== c.id);
    }
    if (snapshot.error) return fail(snapshot.error, 409);
    if (op === "leave") return reply({ left: true });
    const next = view(snapshot.room, key, Date.now());
    return next ? reply(next) : fail("已离开房间", 410);
  } catch (e) {
    if (HookNotFoundError.is(e) || e.message === "ended") return fail("房间不存在或已结束", 410);
    console.error("River Club:", e.name, e.code);
    return fail("暂时无法同步，请稍后再试", 503);
  } finally {
    if (reader) void reader.cancel().catch(() => {});
  }
}

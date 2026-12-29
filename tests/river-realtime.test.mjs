import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import test from "node:test";
import { RiverTable } from "../realtime/worker.mjs";

function client() {
  return {
    readyState: 1,
    session: { seen: Date.now(), key: null, count: 0, since: Date.now() },
    serializeAttachment(value) {
      this.session = structuredClone(value);
    },
    deserializeAttachment() {
      return structuredClone(this.session);
    },
    send(raw) {
      this.last = JSON.parse(raw);
    },
    close() {
      this.readyState = 3;
    },
  };
}

async function setup() {
  const clients = [client(), client(), client()];
  const data = new Map();
  const ctx = {
    blockConcurrencyWhile(fn) {
      this.init = fn();
    },
    getWebSockets: () => clients,
    storage: {
      get: (key) => structuredClone(data.get(key)),
      put: (key, value) => data.set(key, structuredClone(value)),
      delete: (key) => data.delete(key),
      getAlarm: () => data.get("alarm"),
      setAlarm: (value) => data.set("alarm", value),
      deleteAlarm: () => data.delete("alarm"),
    },
  };
  const table = new RiverTable(ctx);
  await ctx.init;
  const key = randomUUID();
  const init = {
    code: "012345",
    name: "甲",
    key: createHash("sha256").update(key).digest("hex"),
    seats: 6,
    seconds: 15,
    blind: 20,
    depth: 100,
  };
  const create = () => new Request("https://room/create", { method: "POST", body: JSON.stringify(init) });
  assert.equal((await table.fetch(create())).status, 201);
  assert.equal((await table.fetch(create())).status, 409);
  await table.webSocketMessage(clients[0], JSON.stringify({ op: "restore", key, id: 1 }));
  return { ctx, table, clients, data };
}

test("realtime: a room wake preserves identity, private views and rejects repeated turns", async () => {
  const {
    ctx,
    table,
    clients: [a, b, c],
  } = await setup();
  await table.webSocketMessage(
    b,
    JSON.stringify({ op: "join", id: 1, key: randomUUID(), name: "乙", invite: a.last.state.invite }),
  );
  await table.webSocketMessage(
    c,
    JSON.stringify({ op: "join", id: 1, key: randomUUID(), name: "丙", watch: true }),
  );
  assert.equal(c.last.state.pending, true);
  assert.equal(c.last.state.members, undefined);
  await table.webSocketMessage(a, JSON.stringify({ op: "approve", id: 2, target: a.last.state.queue[0].id }));
  await table.webSocketMessage(a, JSON.stringify({ op: "deal", id: 3, turn: 0 }));
  for (const ws of [a, b, c]) {
    const r = ws.last.state;
    assert.ok(r.hand.players.every((p) => p.id === r.me || !p.cards));
    assert.doesNotMatch(JSON.stringify(r), /"deck"|"key"/);
  }
  const restored = new RiverTable(ctx);
  await ctx.init;
  const move = JSON.stringify({ op: "play", action: "call", turn: a.last.state.turn, id: 4 });
  await restored.webSocketMessage(a, move);
  assert.equal(a.last.id, 4);
  assert.equal(b.last.id, undefined);
  const hand = structuredClone(b.last.state.hand);
  await restored.webSocketMessage(a, move);
  assert.match(a.last.error, /轮次/);
  assert.deepEqual(b.last.state.hand, hand);
});

test("realtime: client disconnect completes the handshake without removing the seat", async () => {
  const {
    table,
    clients: [a],
    data,
  } = await setup();
  const me = a.last.state.me;
  await table.webSocketClose(a, 4000);
  assert.equal(a.readyState, 3);
  assert.equal(data.get("room").members[0].id, me);
  assert.equal(data.get("room").host, me);
  assert.ok(data.get("alarm") < data.get("room").expires);
});

test("realtime: an idle heartbeat needs no hand projection or durable update", async () => {
  const { table, clients: [host], data } = await setup();
  const saved = data.get("room");
  await table.webSocketMessage(host, JSON.stringify({ op: "ping" }));
  assert.deepEqual(host.last, { pong: true });
  assert.equal(data.get("room"), saved);
  assert.equal(table.room.seq, saved.seq);
});

test("realtime: alarms act without polling, preserve the host and free the final seat", async () => {
  const {
    table,
    clients: [a, b],
    data,
  } = await setup();
  await table.webSocketMessage(
    b,
    JSON.stringify({ op: "join", id: 1, key: randomUUID(), name: "乙", invite: a.last.state.invite }),
  );
  await table.webSocketMessage(a, JSON.stringify({ op: "deal", id: 2, turn: 0 }));
  table.room.deadline = Date.now() - 1;
  await table.alarm();
  assert.equal(a.last.state.hand.result.shown, false);
  assert.equal(a.last.state.host, a.last.state.me);
  assert.equal(b.last.state.hand.players[0].cards, null);
  await table.webSocketMessage(a, JSON.stringify({ op: "leave", id: 3 }));
  assert.equal(b.last.state.host, b.last.state.me);
  await table.webSocketMessage(b, JSON.stringify({ op: "leave", id: 2 }));
  assert.equal(data.size, 0);
  assert.equal(b.last.left, true);
});

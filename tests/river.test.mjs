import assert from "node:assert/strict";
import test from "node:test";
import { deal, act, options } from "../lib/river/holdem.mjs";
import { change, createRoom, membership, needsTick, requestLease, validateCreation, view } from "../lib/river/room.mjs";
import { settings } from "../lib/river/settings.mjs";

const seats = (stacks) => stacks.map((stack, seat) => ({ stack, seat, id: seat }));
const room = () =>
  createRoom({ name: "甲", code: "123456", seats: 6, blind: 20, depth: 100, seconds: 30, key: "secretA", at: 0 });
const join = (r, key = "secretB", name = "乙") => change(r, { op: "join", key, name, invite: r.invite, at: 10 });
const start = (r) => change(r, { op: "deal", key: "secretA", turn: r.turn, at: 20 });

test("lobby choices and room validation use the same numeric settings", () => {
  const c = { name: "甲", seats: 6, blind: 20, depth: 100, seconds: 30 };
  for (const [key, choices] of Object.entries(settings)) {
    for (const value of choices) assert.ok(validateCreation({ ...c, [key]: value }));
    for (const value of [0, null, String(choices[0]), -1]) assert.ok(!validateCreation({ ...c, [key]: value }));
  }
});

test("idle sync honors pending application and room expiry even without a new sequence", () => {
  const r = room();
  change(r, { op: "join", name: "乙", key: "guest", at: 0 });
  change(r, { op: "tick", key: "secretA", at: requestLease - 1 });
  assert.equal(membership(r, "guest", requestLease - 1), "pending");
  assert.equal(membership(r, "guest", requestLease), null);
  assert.equal(needsTick(r, "secretA", requestLease), true);
  assert.equal(view(r, "guest", requestLease), null);
  assert.deepEqual(view(r, "secretA", requestLease).queue, []);
  assert.equal(membership(r, "secretA", r.expires), null);
  assert.equal(view(r, "secretA", r.expires), null);
});

test("short stack wins main, middle stack wins side pot, excess returned", () => {
  const h = deal(seats([100, 300, 600]), 20);
  h.players.forEach((p, i) => {
    p.cards = [
      ["As", "Ac"],
      ["Ks", "Kc"],
      ["Js", "Jc"],
    ][i];
  });
  h.deck = ["2h", "3d", "7c", "8s", "9h", "4c", "5s", "6d"];
  assert.ok(act(h, "raise", 100));
  assert.ok(act(h, "raise", 300));
  assert.ok(act(h, "call"));
  assert.deepEqual(
    h.players.map((p) => p.prize),
    [300, 400, 0],
  );
  assert.deepEqual(
    h.players.map((p) => p.stack),
    [300, 400, 300],
  );
  assert.equal(h.result.total, 700);
});

test("unmatched bets returned, short raises do not reopen, heads up rotates", () => {
  const h = deal(seats([1000, 1000, 70]), 20);
  act(h, "raise", 60);
  act(h, "call");
  act(h, "raise", 70);
  assert.equal(options(h).raise, false);
  assert.equal(act(h, "raise", 150), false);
  const a = deal(seats([200, 200]), 20);
  assert.equal(a.actor, a.dealer);
  act(a, "raise", 200);
  act(a, "fold");
  assert.deepEqual(
    a.players.map((p) => p.stack),
    [220, 180],
  );
  assert.equal(a.result.total, 40);
  assert.equal(deal(a.players, 20, a).dealer, 1);
});

test("split pot on the board and no chip loss across table sizes", () => {
  for (let n = 2; n <= 9; n++) {
    const h = deal(seats(Array(n).fill(500)), 20);
    h.deck = ["As", "2d", "Ks", "2h", "Ts", "Js", "Qs", "2s"];
    for (const p of h.players) p.cards = ["3h", "4c"];
    while (!h.result) act(h, "call");
    assert.ok(h.players.every((p) => p.stack === 500));
    assert.equal(h.result.shown, true);
  }
});

test("approval, invite, host controls and player-specific card visibility", () => {
  const r = room();
  change(r, { op: "join", name: "乙", key: "secretB", at: 1 });
  assert.deepEqual(Object.keys(view(r, "secretB", 1)), ["pending", "code", "seq"]);
  assert.equal(view(r, "unknown", 2), null);
  change(r, { op: "approve", key: "secretA", target: r.queue[0].id, at: 2 });
  assert.ok(change(r, { op: "lock", key: "secretB", locked: true, at: 3 }));
  assert.equal(start(r), null);
  join(r, "secretC", "丙");
  for (const [i, key] of ["secretA", "secretB", "secretC"].entries()) {
    const v = view(r, key, 30);
    assert.equal(v.hand.players.length, 2);
    assert.equal(v.hand.players.filter((p) => p.cards).length, i === 2 ? 0 : 1);
    assert.ok(v.hand.players.every((p) => !p.cards || p.id === v.me));
    assert.doesNotMatch(JSON.stringify(v), /secretA|secretB|secretC|deck/);
  }
  const command = { op: "play", action: "call", key: "secretA", at: 40, turn: r.turn };
  assert.equal(change(r, command), null);
  assert.ok(change(r, command));
  assert.equal(change(r, { op: "tick", key: "secretB", at: 30100 }), null);
  assert.equal(r.hand.street, 1);
  assert.equal(r.members[1].out, true);
  change(r, { op: "tick", key: "secretC", at: 130000 });
  assert.equal(r.host, r.members[2].id);
});

test("table lock, transfer, removal, invite rotation, fold without showing cards", () => {
  const r = room();
  join(r);
  start(r);
  change(r, { op: "lock", key: "secretA", locked: true, at: 21 });
  assert.ok(join(r, "secretC", "丙"));
  assert.ok(change(r, { op: "kick", key: "secretA", target: r.members[1].id, at: 30 }));
  change(r, { op: "tick", key: "secretB", at: 31000 });
  assert.equal(view(r, "secretA", 31000).hand.players[1].cards, null);
  change(r, { op: "transfer", key: "secretA", target: r.members[1].id, at: 31001 });
  const old = r.invite;
  change(r, { op: "kick", key: "secretB", target: r.members[0].id, at: 31002 });
  assert.notEqual(r.invite, old);
  assert.equal(view(r, "secretA", 31002), null);
});

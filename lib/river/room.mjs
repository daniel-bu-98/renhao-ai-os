import { randomUUID } from "node:crypto";
import { act, deal, options } from "./holdem.mjs";
import { settings } from "./settings.mjs";

const inPlay = (r) => r.hand && !r.hand.result;
const actor = (r) => r.hand?.players[r.hand.actor]?.id;
const bySeat = (a, b) => a.seat - b.seat;
const available = (p) => p.seat !== null && !p.out && p.stack > 0;
const nameOf = (s) => (typeof s === "string" && /^[\p{L}\p{N}_. -]{1,10}$/u.test(s.trim()) ? s.trim() : "");
const avatarOf = (i) => ([0, 1, 2, 3].includes(i) ? i : 0);
const profile = (p) => ({ id: p.id, name: p.name, avatar: p.avatar });
const member = (r, key) => r.members.find((p) => p.key === key);
export const hostLease = 90000;
export const requestLease = 120000;
const activeRequest = (p, now) => now - p.at < requestLease;

export function validateCreation(c) {
  return !!nameOf(c.name) && Object.entries(settings).every(([key, values]) => values.includes(c[key]));
}

function person(c) {
  return {
    id: randomUUID(),
    name: nameOf(c.name),
    avatar: avatarOf(c.avatar),
    key: c.key,
    seat: null,
    out: false,
    stack: 0,
  };
}

function sit(r, p) {
  const taken = r.members.map((m) => m.seat);
  if (inPlay(r)) taken.push(...r.hand.players.map((m) => m.seat));
  const seat = Array.from({ length: r.seats }, (_, i) => i).find((i) => !taken.includes(i));
  if (seat === undefined) return "座位已满，当前可旁观";
  p.seat = seat;
  p.out = false;
  if (!p.stack) p.stack = r.buyIn;
}

export function createRoom(c) {
  if (!validateCreation(c)) throw new Error("无效的开房信息");
  const p = person(c);
  const r = {
    code: c.code,
    invite: randomUUID(),
    host: p.id,
    hostSeen: c.at,
    locked: false,
    members: [p],
    queue: [],
    hand: null,
    seq: 1,
    turn: 0,
    deadline: 0,
    messages: [],
    seats: c.seats,
    seconds: c.seconds,
    blind: c.blind,
    buyIn: c.depth * c.blind,
    expires: c.at + 8 * 3600000,
  };
  sit(r, p);
  return r;
}

function updateTurn(r, at) {
  // Departed players keep their committed chips in this hand, and fold when due.
  while (inPlay(r) && !r.members.some((p) => p.id === actor(r))) act(r.hand, "fold");
  r.turn++;
  r.deadline = inPlay(r) ? at + r.seconds * 1000 : 0;
  if (!inPlay(r))
    for (const p of r.hand.players) {
      const m = r.members.find((m) => m.id === p.id);
      if (m) m.stack = p.stack;
    }
}

function remove(r, p, at) {
  r.members = r.members.filter((m) => m !== p);
  if (r.host === p.id) {
    r.host = r.members[0]?.id ?? null;
    r.hostSeen = at;
  }
  if (actor(r) === p.id) updateTurn(r, at);
}

export function needsTick(r, key, now) {
  const p = member(r, key);
  return p && ((r.deadline && now >= r.deadline) || now - r.hostSeen > (r.host === p.id ? 40000 : hostLease)
    || (r.host === p.id && r.queue.some((q) => !activeRequest(q, now))));
}

// Check liveness without building and serializing a private table view for every heartbeat.
export function membership(r, key, now) {
  if (now >= r.expires) return null;
  if (member(r, key)) return "member";
  return r.queue.some((p) => p.key === key && activeRequest(p, now)) ? "pending" : null;
}

function apply(r, c) {
  const p = member(r, c.key);
  const pending = r.queue.find((m) => m.key === c.key);
  const at = c.at;
  if (c.op === "join") {
    if (p || pending) return;
    if (r.locked) return "房间已锁定";
    if (r.members.length >= 14) return "房间已满";
    const newcomer = person(c);
    if (!newcomer.name) return "昵称限 1 至 10 个中英文或数字";
    if (c.invite === r.invite) {
      if (r.members.some((m) => m.name === newcomer.name)) return "昵称已被使用";
      if (!c.watch) sit(r, newcomer);
      r.members.push(newcomer);
    } else {
      if (c.invite) return "邀请已失效，请索取新链接";
      if (r.queue.length >= 10) return "申请较多，请稍后再试";
      r.queue.push({ ...newcomer, watch: c.watch, at });
    }
    return;
  }
  if (pending && c.op === "leave") {
    r.queue = r.queue.filter((m) => m !== pending);
    return;
  }
  if (!p) return "已离开房间";
  if (r.host === p.id || at - r.hostSeen > hostLease) {
    r.host = p.id;
    r.hostSeen = at;
  }
  const host = r.host === p.id;
  const playing = inPlay(r);
  const dealt = playing && r.hand.players.some((q) => q.id === p.id);
  switch (c.op) {
    case "tick":
      return;
    case "leave":
      return remove(r, p, at);
    case "sit":
      if (p.seat === null) return sit(r, p);
      p.out = false;
      return;
    case "rest":
      if (p.seat === null) return "请先入座";
      p.out = true;
      return;
    case "watch":
      if (dealt) return "请在本手结束后离座";
      p.seat = null;
      return;
    case "rebuy":
      if (dealt || p.seat === null || p.stack !== 0) return "仅可在筹码用完后补充";
      p.stack = r.buyIn;
      p.out = false;
      return;
    case "chat": {
      if (typeof c.text !== "string" || !c.text.trim() || c.text.length > 60) return "消息限 60 个字符";
      if (p.sent && at - p.sent < 1000) return "发送太快了";
      p.sent = at;
      r.messages = [...r.messages.slice(-11), { name: p.name, text: c.text.trim(), at, id: c.id }];
      return;
    }
    case "play":
      if (!playing || c.turn !== r.turn || actor(r) !== p.id) return "轮次已变化";
      if (!act(r.hand, c.action, c.amount)) return "下注无效";
      return updateTurn(r, at);
  }
  if (!host) return "仅房主可以操作";
  switch (c.op) {
    case "deal": {
      if (playing || r.turn !== c.turn) return "牌局已更新";
      const ready = r.members.filter(available).sort(bySeat);
      if (ready.length < 2) return "至少需要两人入座并有筹码";
      r.hand = deal(ready, r.blind, r.hand);
      return updateTurn(r, at);
    }
    case "lock":
      r.locked = !!c.locked;
      if (r.locked) r.queue = [];
      return;
    case "approve":
    case "deny": {
      const guest = r.queue.find((m) => m.id === c.target);
      if (!guest) return "申请已失效";
      r.queue = r.queue.filter((m) => m !== guest);
      if (c.op === "deny") return;
      if (r.locked || r.members.length >= 14 || r.members.some((m) => m.name === guest.name))
        return "房间已满、锁定或昵称重复";
      if (!guest.watch) sit(r, guest);
      r.members.push(guest);
      return;
    }
    case "transfer":
    case "kick": {
      const other = r.members.find((m) => m.id === c.target && m !== p);
      if (!other) return "玩家已离开";
      if (c.op === "transfer") r.host = other.id;
      else {
        if (playing && r.hand.players.some((q) => q.id === other.id)) return "本手结束后才能移出在局玩家";
        remove(r, other, at);
        r.invite = randomUUID();
      }
      return;
    }
    default:
      return "未知操作";
  }
}

export function expire(r, now) {
  const pending = r.queue.length;
  if (pending) r.queue = r.queue.filter((p) => activeRequest(p, now));
  if (r.deadline && now >= r.deadline) {
    const timed = r.members.find((m) => m.id === actor(r));
    if (timed) timed.out = true;
    act(r.hand, options(r.hand).call ? "fold" : "call");
    updateTurn(r, now);
    return true;
  }
  return pending !== r.queue.length;
}

export function change(r, c) {
  expire(r, c.at);
  const error = apply(r, c);
  r.seq++;
  return error ?? null;
}

// Construct a public projection. Never serialize internal state directly to HTTP.
export function view(r, key, now) {
  if (now >= r.expires) return null;
  const me = member(r, key);
  if (!me)
    return membership(r, key, now) === "pending"
      ? { pending: true, code: r.code, seq: r.seq }
      : null;
  const h = r.hand;
  const owner = r.host === me.id;
  const members = r.members.map((p) => ({ ...profile(p), seat: p.seat, stack: p.stack, out: p.out }));
  return {
    code: r.code,
    seq: r.seq,
    me: me.id,
    host: r.host,
    locked: r.locked,
    invite: r.locked ? null : r.invite,
    seats: r.seats,
    blind: r.blind,
    buyIn: r.buyIn,
    seconds: r.seconds,
    turn: r.turn,
    remaining: Math.max(0, r.deadline - now),
    expires: r.expires,
    queue: owner ? r.queue.filter((p) => activeRequest(p, now)).map(profile) : [],
    members,
    ready: r.members.filter(available).length,
    messages: r.messages,
    hand: h && {
      number: h.number,
      street: h.street,
      actor: actor(r) ?? null,
      dealer: h.players[h.dealer].id,
      board: h.board,
      result: h.result,
      pot: h.result?.total ?? h.players.reduce((n, p) => n + p.paid, 0),
      options: actor(r) === me.id ? options(h) : null,
      players: h.players.map((p) => ({
        ...profile(p),
        seat: p.seat,
        stack: p.stack,
        action: p.action,
        folded: p.folded,
        prize: p.prize,
        bet: p.bet,
        cards: p.id === me.id || (h.result?.shown && !p.folded) ? p.cards : null,
      })),
    },
  };
}

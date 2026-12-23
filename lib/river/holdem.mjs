import { randomInt } from "node:crypto";
import solver from "pokersolver";

const labels = ["", "高牌", "一对", "两对", "三条", "顺子", "同花", "葫芦", "四条", "同花顺"];
const active = (p) => !p.folded && p.stack > 0;
const clockwise = (players, after) => [...players.slice(after + 1), ...players.slice(0, after + 1)];

function shuffle() {
  const deck = [..."23456789TJQKA"].flatMap((rank) => [..."shdc"].map((suit) => rank + suit));
  for (let i = 51; i > 0; i--) {
    const j = randomInt(i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function pay(p, amount) {
  const value = Math.min(amount, p.stack);
  p.stack -= value;
  p.bet += value;
  p.paid += value;
  return value;
}

export function deal(seated, blind, previous) {
  const deck = shuffle();
  const players = seated.map(({ id, seat, stack, name, avatar }) => ({
    id,
    seat,
    stack,
    name,
    avatar,
    cards: [deck.pop(), deck.pop()],
    bet: 0,
    paid: 0,
    folded: false,
    last: null,
    action: "",
    prize: 0,
  }));
  const count = players.length;
  const lastButton = previous?.players[previous.dealer].seat ?? -1;
  let dealer = Math.max(
    0,
    players.findIndex((p) => p.seat > lastButton),
  );
  if (previous && count === 2) {
    const lastBB = players.findIndex((p) => p.id === previous.players[previous.bb].id);
    if (lastBB >= 0) dealer = lastBB;
  }
  const sb = count === 2 ? dealer : (dealer + 1) % count;
  const bb = (sb + 1) % count;
  const hand = {
    players,
    deck,
    blind,
    dealer,
    bb,
    number: (previous?.number ?? 0) + 1,
    board: [],
    street: 0,
    price: blind,
    step: blind,
    result: null,
    actor: -1,
  };
  players[sb].action = "小盲 " + pay(players[sb], blind / 2);
  players[bb].action = "大盲 " + pay(players[bb], blind);
  advance(hand, bb);
  return hand;
}

export function options(h) {
  const p = h.players[h.actor];
  const max = p.bet + p.stack;
  const call = Math.min(h.price - p.bet, p.stack);
  // One or more short all-ins must add up to a full raise to reopen the action.
  const reopened = p.last === null || h.price - p.last >= h.step;
  const raise = reopened && max > h.price && h.players.some((q) => q !== p && active(q));
  return { call, max, min: Math.min(h.price + h.step, max), raise, price: h.price };
}

export function act(h, action, amount) {
  if (h.result) return false;
  const p = h.players[h.actor],
    o = options(h);
  if (action === "fold") {
    p.folded = true;
    p.action = "弃牌";
  } else if (action === "call") {
    pay(p, o.call);
    p.action = o.call ? (p.stack ? "跟注 " : "全押 ") + o.call : "过牌";
  } else if (action === "raise" && o.raise && Number.isInteger(amount) && amount >= o.min && amount <= o.max) {
    pay(p, amount - p.bet);
    p.action = (p.stack ? (h.price ? "加注到 " : "下注 ") : "全押到 ") + amount;
    h.step = Math.max(h.step, amount - h.price);
    h.price = amount;
  } else return false;
  p.last = p.bet;
  advance(h, h.actor);
  return true;
}

function advance(h, after) {
  const live = h.players.filter((p) => !p.folded);
  while (live.length > 1) {
    const count = live.filter(active).length;
    if (count < 2) h.price = Math.max(...live.map((p) => p.bet));
    const next = clockwise(h.players, after).find(
      (p) => active(p) && (p.bet < h.price || (count > 1 && p.last === null)),
    );
    if (next) {
      h.actor = h.players.indexOf(next);
      return;
    }
    if (h.street === 3) break;
    h.street++;
    h.deck.pop();
    h.board.push(...h.deck.splice(h.street === 1 ? -3 : -1));
    for (const p of h.players) {
      p.bet = 0;
      if (active(p)) Object.assign(p, { last: null, action: "" });
    }
    h.price = 0;
    h.step = h.blind;
    after = h.dealer;
  }
  settle(h, live);
}

function settle(h, live) {
  const shown = live.length > 1;
  const hands = new Map();
  if (shown)
    for (const p of live) {
      const solved = solver.Hand.solve([...p.cards, ...h.board]);
      hands.set(p, solved);
      p.action = solved.descr === "Royal Flush" ? "皇家同花顺" : labels[solved.rank];
    }
  // Distribute each side pot independently, odd chips clockwise from the button.
  const order = clockwise(h.players, h.dealer);
  const levels = [...new Set(order.map((p) => p.paid).filter(Boolean))].sort((a, b) => a - b);
  let lower = 0,
    total = 0;
  for (const level of levels) {
    const donors = order.filter((p) => p.paid >= level);
    const amount = (level - lower) * donors.length;
    lower = level;
    if (donors.length === 1) {
      donors[0].stack += amount;
      continue;
    }
    const eligible = donors.filter((p) => !p.folded);
    let winners = eligible.length ? eligible : live;
    if (winners.length > 1) {
      const best = solver.Hand.winners(winners.map((p) => hands.get(p)));
      winners = winners.filter((p) => best.includes(hands.get(p)));
    }
    total += amount;
    winners.forEach((p, i) => {
      const share = Math.floor(amount / winners.length) + Number(i < amount % winners.length);
      p.stack += share;
      p.prize += share;
    });
  }
  h.actor = -1;
  h.result = { shown, total };
  h.deck = [];
}

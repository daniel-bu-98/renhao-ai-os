import { useState, type CSSProperties } from "react";
import { ChevronUp, Minus, Plus, UserRoundPlus, X } from "lucide-react";
import type { Member, Player, Options, Room, Send } from "./useRoom";

export const fmt = (n: number) => n.toLocaleString("zh-CN");
export const positions = ["翻牌前", "翻牌", "转牌", "河牌"];
const suit: Record<string, string> = { h: "hearts", d: "diamonds", s: "spades", c: "clubs" };
const chip = (
  <svg className="coin" aria-hidden="true">
    <use href="#coin" />
  </svg>
);
export const crest = (
  <svg className="crest" aria-hidden="true">
    <use href="#mark" />
  </svg>
);

export function Portrait({ index }: { index: number }) {
  return <i className="portrait" style={{ "--pos": `${(index * 100) / 3}%` } as CSSProperties} />;
}

function Card({ card, back = false }: { card?: string; back?: boolean }) {
  if (!card)
    return (
      <i className={`card ${back ? "back" : "blank"}`} aria-label={back ? "暗牌" : "未发牌"}>
        {crest}
      </i>
    );
  return (
    <i className={"card reveal " + ("hd".includes(card[1]) ? "red" : "")} aria-label={card}>
      <b>{card[0] === "T" ? "10" : card[0]}</b>
      {["small", "pip"].map((size) => (
        <svg className={size} key={size} viewBox="0 0 50 50">
          <use href={"#" + suit[card[1]]} />
        </svg>
      ))}
    </i>
  );
}

const locations: Record<number, string[]> = {
  1: ["south"],
  2: ["south", "north"],
  3: ["south", "west", "east"],
  4: ["south", "west", "north", "east"],
  5: ["south", "w2", "n1", "n3", "e2"],
  6: ["south", "w2", "n1", "n2", "n3", "e2"],
  7: ["south", "w3", "w1", "n1", "n3", "e1", "e3"],
  8: ["south", "w3", "w1", "n1", "n2", "n3", "e1", "e3"],
  9: ["south", "w3", "w2", "w1", "n1", "n3", "e1", "e2", "e3"],
};

function Seat({ p, held, place, room }: { p: Member; held?: Player; place: string; room: Room }) {
  const h = room.hand;
  const active = h?.actor === p.id;
  const won = held?.prize;
  const label = held
    ? won
      ? `赢得 ${fmt(won)}`
      : held.folded
        ? "已弃牌"
        : active
          ? "行动中"
          : held.action
    : p.out
      ? "休息中"
      : !p.stack
        ? "待补筹码"
        : h && !h.result
          ? "下一手加入"
          : p.id === room.host
            ? "房主"
            : "已入座";
  return (
    <div className={`seat ${place} ${held?.folded ? "folded" : ""} ${active ? "active" : ""} ${won ? "won" : ""}`}>
      <div className="person">
        <Portrait index={p.avatar} />
        <div className="identity">
          <span className="name" title={p.name}>
            {p.name}
          </span>
          <span className="cash">
            {chip}
            {fmt(held && !h?.result ? held.stack : p.stack)}
          </span>
        </div>
        {h?.dealer === p.id && (
          <span title="庄位" className="dealer">
            D
          </span>
        )}
      </div>
      {held && (
        <div className="hand">
          {[0, 1].map((i) => (
            <Card key={i} card={held.cards?.[i]} back={!held.cards} />
          ))}
        </div>
      )}
      {label && (
        <div className="bet">
          {!!(won || (held?.bet && !held.folded && !h?.result)) && chip}
          {label}
        </div>
      )}
    </div>
  );
}

export function Table({ room, invite }: { room: Room; invite: () => void }) {
  const h = room.hand;
  const seats = room.members.filter((m) => m.seat !== null);
  if (h && !h.result)
    for (const p of h.players) {
      if (!seats.some((m) => m.id === p.id)) seats.push({ ...p, out: true });
    }
  seats.sort((a, b) => Number(a.seat) - Number(b.seat));
  const start = Math.max(
    0,
    seats.findIndex((m) => m.id === room.me),
  );
  const ordered = [...seats.slice(start), ...seats.slice(0, start)];
  const street = h ? (h.result ? (h.result.shown ? "摊牌" : "已结束") : positions[h.street]) : "";
  return (
    <main id="stage">
      <div id="scene" className={seats.length > 4 ? "crowded" : ""}>
        <div className="table">
          <div className="rim">
            <div className="cloth">
              <div className="inlay" />
            </div>
          </div>
        </div>
        <div id="center">
          {h ? (
            <>
              <div id="prize">
                <div className="stackArt" aria-hidden="true">
                  {[4, 7, 2].map((n) => (
                    <span key={n} className="pile">
                      {Array.from({ length: n }, (_, i) => (
                        <svg key={i} className="coin" style={{ bottom: i * 3.3 }}>
                          <use href="#coin" />
                        </svg>
                      ))}
                    </span>
                  ))}
                </div>
                {h.result ? "已分配" : "底池"}
                <b>{fmt(h.pot)}</b>
              </div>
              <div id="board" aria-label="公共牌">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Card key={`${i}-${h.board[i]}`} card={h.board[i]} />
                ))}
              </div>
              <div id="street">
                <i />
                <span>
                  第 {h.number} 手 · {street}
                </span>
                <i />
              </div>
            </>
          ) : (
            <div className="waiting">
              <div className="title">{crest}River Club</div>
              <p>
                {seats.length} / {room.seats} 人入座 · 盲注 {room.blind / 2} / {room.blind}
              </p>
              {!room.locked && (
                <button className="outline" onClick={invite}>
                  <UserRoundPlus size={18} />
                  邀请好友
                </button>
              )}
            </div>
          )}
        </div>
        <div id="players">
          {ordered.map((p, i) => (
            <Seat
              key={p.id}
              p={p}
              held={h?.players.find((q) => q.id === p.id)}
              place={locations[seats.length][i]}
              room={room}
            />
          ))}
        </div>
      </div>
    </main>
  );
}

export function Betting({ o, room, send, busy }: { o: Options; room: Room; send: Send; busy: boolean }) {
  const [show, setShow] = useState(false);
  const [amount, setAmount] = useState(o.min);
  const change = (v: number) => setAmount(Math.min(o.max, Math.max(o.min, Math.round(v))));
  const play = (action: string) => send("play", { action, amount });
  const pot = (room.hand?.pot ?? 0) + o.call;
  return (
    <>
      <div className="actions" id="options">
        <button id="fold" disabled={busy} onClick={() => play("fold")}>
          弃牌
        </button>
        <button id="call" disabled={busy} onClick={() => play("call")}>
          {o.call ? `跟注 ${fmt(o.call)}` : "过牌"}
        </button>
        <button
          id="raise"
          className="gold"
          disabled={!o.raise || busy}
          aria-expanded={show}
          onClick={() => setShow(!show)}
        >
          {o.price ? "加注" : "下注"}
          <ChevronUp size={16} />
        </button>
      </div>
      {show && (
        <section id="sizing" className="panel">
          <div className="row">
            <h2>{o.price ? "加注到" : "下注"}</h2>
            <output>{fmt(amount)}</output>
            <button className="tool" aria-label="取消加注" onClick={() => setShow(false)}>
              <X />
            </button>
          </div>
          <div className="row range">
            <button aria-label="减少筹码" onClick={() => change(amount - room.blind)}>
              <Minus />
            </button>
            <input
              type="range"
              aria-label="下注总额"
              min={o.min}
              max={o.max}
              value={amount}
              onChange={(e) => change(Number(e.target.value))}
            />
            <button aria-label="增加筹码" onClick={() => change(amount + room.blind)}>
              <Plus />
            </button>
          </div>
          <div className="presets">
            {["最小", "半池", "满池", "全押"].map((label, i) => (
              <button key={label} onClick={() => change([o.min, o.price + pot / 2, o.price + pot, o.max][i])}>
                {label}
              </button>
            ))}
          </div>
          <button id="confirm" className="gold big" disabled={busy} onClick={() => play("raise")}>
            确认{amount === o.max ? "全押" : o.price ? "加注" : "下注"} {fmt(amount)}
          </button>
        </section>
      )}
    </>
  );
}

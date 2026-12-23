"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Copy,
  Crown,
  DoorOpen,
  LockKeyhole,
  LockKeyholeOpen,
  LogOut,
  MessageCircleMore,
  SendHorizontal,
  Settings2,
  Smile,
  UsersRound,
  UserRoundPlus,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import Entry from "./Entry";
import { drawRiver } from "./river";
import { useRoom, type Room, type Send } from "./useRoom";
import { Betting, crest, fmt, Portrait, Table } from "./Table";
import Symbols from "./Symbols";

const headings = {
  invite: "邀请好友",
  settings: "牌桌与玩家",
  leave: "离开牌桌",
  chat: "牌桌聊天",
  react: "快捷互动",
};
type Panel = keyof typeof headings;
type Props = { room: Room; busy: boolean; send: Send; error: string; clear: () => void; offline: boolean };

function Countdown({ remaining }: { remaining: number }) {
  const [seconds, setSeconds] = useState(Math.ceil(remaining / 1000));
  useEffect(() => {
    const end = Date.now() + remaining;
    const timer = setInterval(() => setSeconds(Math.max(0, Math.ceil((end - Date.now()) / 1000))), 250);
    return () => clearInterval(timer);
  }, [remaining]);
  return <span className={seconds <= 6 ? "urgent" : ""}>{seconds} 秒</span>;
}

function Note({ text, clear }: { text: string; clear: () => void }) {
  useEffect(() => {
    const timer = setTimeout(clear, 3800);
    return () => clearTimeout(timer);
  }, [text, clear]);
  return (
    <button id="toast" role="alert" onClick={clear}>
      {text}
    </button>
  );
}

function Dialog({ room: r, send, busy, panel, close, error }: Props & { panel: Panel; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);
  const [text, setText] = useState("");
  const owner = r.me === r.host;
  const me = r.members.find((m) => m.id === r.me)!;
  const link = r.invite ? `${location.origin}/apps/poker#join=${r.code}.${r.invite}` : "";
  const playing = r.hand && !r.hand.result;
  const dealt = playing && r.hand?.players.some((p) => p.id === me.id);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  async function chat(message: string) {
    if (await send("chat", { text: message })) {
      setText("");
      if (panel === "react") close();
    }
  }
  return (
    <dialog
      ref={dialog}
      className="panel"
      aria-labelledby="heading"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="row">
        <h2 id="heading">{headings[panel]}</h2>
        <button className="tool" aria-label="关闭" title="关闭" onClick={close}>
          <X />
        </button>
      </div>
      <div id="pane">
        {panel === "invite" && (
          <>
            <div className="title">{crest}River Club</div>
            <div className="roomcode">
              {r.code.slice(0, 3)} {r.code.slice(3)}
            </div>
            <p className="note">{r.locked ? "房间已锁定" : "邀请链接直接入房 · 房号加入需房主同意"}</p>
            {link && (
              <>
                <label>
                  邀请链接
                  <input readOnly value={link} onFocus={(e) => e.target.select()} />
                </label>
                <button
                  className="gold big"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(link);
                      setCopied(true);
                    } catch {
                      dialog.current?.querySelector("input")?.select();
                    }
                  }}
                >
                  {copied ? <Check /> : <Copy size={18} />}
                  {copied ? "已复制" : "复制邀请链接"}
                </button>
              </>
            )}
          </>
        )}
        {panel === "settings" && (
          <>
            <div className="row">
              <b>房间 {r.code}</b>
              {owner && (
                <button className="outline" disabled={busy} onClick={() => send("lock", { locked: !r.locked })}>
                  {r.locked ? <LockKeyholeOpen size={16} /> : <LockKeyhole size={16} />}
                  {r.locked ? "解锁" : "锁房"}
                </button>
              )}
            </div>
            <div className="summary">
              盲注 {r.blind / 2} / {r.blind} · {r.buyIn} 筹码 · {r.seconds} 秒
            </div>
            {r.queue.map((m) => (
              <div className="list-player" key={m.id}>
                <Portrait index={m.avatar} />
                <span>{m.name} 申请加入</span>
                <b />
                <button className="outline" disabled={busy} onClick={() => send("approve", { target: m.id })}>
                  同意
                </button>
                <button disabled={busy} onClick={() => send("deny", { target: m.id })}>
                  拒绝
                </button>
              </div>
            ))}
            {r.members.map((m) => (
              <div className="list-player" key={m.id}>
                <Portrait index={m.avatar} />
                <div className="playerInfo">
                  {m.name}
                  {m.id === r.me ? " (我)" : ""}
                  <span>{m.seat === null ? "旁观" : m.out ? "下手休息" : `${m.seat + 1} 号位`}</span>
                </div>
                <b>{m.id === r.host && "房主"}</b>
                {owner && m.id !== r.me && (
                  <>
                    <button
                      className="tool"
                      title="转让房主"
                      aria-label={`转让房主给${m.name}`}
                      disabled={busy}
                      onClick={() => send("transfer", { target: m.id })}
                    >
                      <Crown size={19} />
                    </button>
                    <button
                      className="tool"
                      title="移出房间"
                      aria-label={`移出${m.name}`}
                      disabled={busy || !!(playing && r.hand?.players.some((p) => p.id === m.id))}
                      onClick={() => send("kick", { target: m.id })}
                    >
                      <DoorOpen size={19} />
                    </button>
                  </>
                )}
              </div>
            ))}
            <div className="choices choicesBottom">
              <button
                className="pick"
                disabled={busy}
                onClick={() => send(me.seat === null || me.out ? "sit" : "rest")}
              >
                {me.seat === null ? "入座" : me.out ? "返回牌桌" : "下手休息"}
              </button>
              {me.seat !== null && (
                <button className="pick" disabled={busy || !!dealt} onClick={() => send("watch")}>
                  离座旁观
                </button>
              )}
              {me.seat !== null && !me.stack && (
                <button className="pick" disabled={busy} onClick={() => send("rebuy")}>
                  补充筹码
                </button>
              )}
            </div>
            <p className="note">
              房间于 {new Date(r.expires).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })} 结束
              · 仅限虚拟筹码
            </p>
          </>
        )}
        {panel === "leave" && (
          <>
            <p>
              确定离开房间 {r.code}？{owner && r.members.length > 1 ? "房主将自动转交。" : ""}离开后不能恢复筹码。
            </p>
            <button className="gold big" disabled={busy} onClick={() => send("leave")}>
              确认离开
            </button>
          </>
        )}
        {panel === "react" && (
          <div className="choices">
            {["好牌！", "打得漂亮", "稍等一下", "再来一手", "👍", "👏", "😎", "🎉"].map((v) => (
              <button className="pick" key={v} disabled={busy} onClick={() => chat(v)}>
                {v}
              </button>
            ))}
          </div>
        )}
        {panel === "chat" && (
          <>
            <div className="messages">
              {!r.messages.length && <p>暂无消息</p>}
              {r.messages.map((m) => (
                <p key={m.id}>
                  <b>{m.name}</b>　{m.text}
                </p>
              ))}
            </div>
            <form
              className="row"
              onSubmit={(e) => {
                e.preventDefault();
                void chat(text);
              }}
            >
              <label className="chatInput">
                <input
                  aria-label="消息"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="说点什么…"
                  maxLength={60}
                />
              </label>
              <button className="tool" disabled={busy || !text.trim()} aria-label="发送" title="发送">
                <SendHorizontal />
              </button>
            </form>
          </>
        )}
        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}
      </div>
    </dialog>
  );
}

function Club(props: Props) {
  const { room: r, send, busy, error, clear, offline } = props;
  const [panel, setPanel] = useState<Panel | null>(null);
  const [sound, setSound] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const last = r.messages.at(-1);
  const lastId = last?.id;
  const [dismissed, setDismissed] = useState(last?.id);
  const me = r.members.find((m) => m.id === r.me)!;
  const owner = r.me === r.host;
  const h = r.hand,
    playing = h && !h.result;
  const actor = h?.players.find((p) => p.id === h.actor);
  const winners = h?.players.filter((p) => p.prize) ?? [];
  const myTurn = !!h?.options;
  const open = (p: Panel | null) => {
    clear();
    setPanel(p);
  };
  const button = (p: Panel, icon: React.ReactNode) => (
    <button className="tool" title={headings[p]} aria-label={headings[p]} onClick={() => open(p)}>
      {icon}
    </button>
  );
  const canDeal = owner && !playing && r.ready >= 2;
  const primary = canDeal ? (h ? "下一手" : "开始发牌") :
    me.seat === null
      ? "入座"
      : !me.stack
        ? "补充筹码"
        : me.out
          ? "返回牌桌"
          : owner && !playing && !r.locked
            ? "邀请好友"
            : "牌桌与玩家";
  const execute = () => {
    if (canDeal) return send("deal");
    if (me.seat === null || (me.out && me.stack)) return send("sit");
    if (!me.stack) return send("rebuy");
    if (owner && !playing && !r.locked) return open("invite");
    open("settings");
  };
  useEffect(() => {
    if (!lastId) return;
    const timer = setTimeout(() => setDismissed(lastId), 3200);
    return () => clearTimeout(timer);
  }, [lastId]);
  useEffect(() => {
    const ctx = audio.current;
    if (!ctx || !sound || !myTurn) return;
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.frequency.value = 660;
    gain.gain.setValueAtTime(0.07, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.17);
  }, [r.turn, sound, myTurn]);
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );
  const title = offline
    ? "重新连接中…"
    : h?.result
      ? winners.length === 1
        ? `${winners[0].name} 赢得 ${fmt(winners[0].prize)}`
        : "多人分池"
      : playing
        ? h?.options
          ? "轮到你了"
          : `${actor?.name} 行动中`
        : r.ready < 2
          ? "等待好友入座"
          : owner
            ? "可以开局了"
            : "等待房主发牌";
  return (
    <>
      <header>
        <div className="bar">
          <button id="brand" onClick={() => open("settings")}>
            {crest}River Club
          </button>
          <button id="room" aria-label="房间信息" onClick={() => open("settings")}>
            {r.locked ? <LockKeyhole size={15} /> : <LockKeyholeOpen size={15} />}
            {r.code.slice(0, 3)} {r.code.slice(3)}
            <ChevronRight size={15} />
          </button>
          <div className="space" />
          <span className="local">好友娱乐局</span>
          <button className="invite outline" title="邀请好友" aria-label="邀请好友" onClick={() => open("invite")}>
            <UserRoundPlus size={19} />
            <span>邀请好友</span>
          </button>
          <button
            className="tool"
            title={sound ? "关闭音效" : "打开音效"}
            aria-label={sound ? "关闭音效" : "打开音效"}
            onClick={() => {
              audio.current ??= new AudioContext();
              void audio.current.resume();
              setSound(!sound);
            }}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          {button("settings", <Settings2 />)}
          {button("leave", <LogOut />)}
        </div>
      </header>
      <Table room={r} invite={() => open("invite")} />
      {r.queue.length > 0 && (
        <button className="requests" onClick={() => open("settings")}>
          {r.queue.length} 人申请加入
          <ChevronRight size={15} />
        </button>
      )}
      {last && last.id !== dismissed && (
        <div id="talk" role="status">
          {last.name}：{last.text}
        </div>
      )}
      <footer>
        <div className="bar">
          <div className="social">
            {button("chat", <MessageCircleMore />)}
            {button("react", <Smile />)}
          </div>
          <div className="meta">
            <button title="玩家列表" onClick={() => open("settings")}>
              <UsersRound size={19} />
              {r.members.filter((p) => p.seat !== null).length}/{r.seats}
            </button>
            <span>
              盲注 {r.blind / 2} / {r.blind}
            </span>
          </div>
          <div id="act" aria-live="polite">
            <strong>{title}</strong>
            {playing ? (
              <Countdown key={r.turn} remaining={r.remaining} />
            ) : (
              <span>
                {h?.result?.shown
                  ? winners[0]?.action
                  : h
                    ? "其余玩家已弃牌"
                    : me.seat === null
                      ? "旁观中"
                      : me.out
                        ? "休息中"
                        : "私人房间"}
              </span>
            )}
          </div>
          {h?.options ? (
            <Betting key={r.turn} o={h.options} room={r} send={send} busy={busy || offline} />
          ) : (
            <button id="next" className="gold" onClick={execute} disabled={busy || offline}>
              {primary}
              <ArrowRight size={18} />
            </button>
          )}
        </div>
      </footer>
      {panel ? (
        <Dialog {...props} panel={panel} close={() => open(null)} />
      ) : (
        error && <Note text={error} clear={clear} />
      )}
    </>
  );
}

export default function Poker() {
  const state = useRoom();
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const draw = () => drawRiver(canvas);
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, []);
  const { room, restoring, offline, error, send, busy, reset, clear } = state;
  return (
    <div className="riverClub">
      <Symbols />
      <canvas ref={ref} id="river" aria-hidden="true" />
      {room && !room.pending ? (
        <Club {...state} room={room} />
      ) : (
        <>
          {restoring || room?.pending ? (
            <main className="entry">
              <div>
                <div className="title">{crest}River Club</div>
                <p>
                  {offline
                    ? "网络中断，正在重新连接…"
                    : restoring
                      ? "正在回到牌桌…"
                      : `房间 ${room?.code} · 等待房主同意`}
                </p>
                <button
                  className="outline big"
                  disabled={busy}
                  onClick={() => (restoring ? reset() : send("leave"))}
                >
                  取消
                </button>
              </div>
            </main>
          ) : (
            <Entry key={state.invite.code} {...state} />
          )}
          {error && <Note text={error} clear={clear} />}
        </>
      )}
    </div>
  );
}

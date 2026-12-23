import { ArrowLeft, ArrowRight, ChevronDown, LockKeyhole } from "lucide-react";
import { useState } from "react";
import type { Send } from "./useRoom";
import { Portrait } from "./Table";

type Props = {
  invite: { code: string; token: string };
  busy: boolean;
  send: Send;
  reset: () => void;
  clear: () => void;
};

export default function Entry({ invite, busy, send, reset, clear }: Props) {
  const [join, setJoin] = useState(!!invite.code);
  const [avatar, setAvatar] = useState(0);
  const [name, setName] = useState("");
  const [code, setCode] = useState(invite.code);
  const [blind, setBlind] = useState(20);
  const [depth, setDepth] = useState(100);
  return (
    <main className="entry">
      <a href="/apps" className="backlink">
        <ArrowLeft size={17} />
        产品中心
      </a>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const values = new FormData(event.currentTarget);
          void send(join ? "join" : "create", {
            name,
            avatar,
            code,
            invite: invite.token,
            watch: values.has("watch"),
            blind,
            depth,
            seats: Number(values.get("seats")),
            seconds: Number(values.get("seconds")),
          });
        }}
      >
        <div className="clubtitle">
          <svg className="crest">
            <use href="#mark" />
          </svg>
          <h1>River Club</h1>
        </div>
        <div className="badge">
          <LockKeyhole size={15} />
          {invite.token ? `好友邀请 · ${invite.code}` : "德州扑克 · 私人牌桌"}
        </div>
        {!invite.token && (
          <div role="group" className="modes" aria-label="房间方式">
            {["创建房间", "加入房间"].map((mode, i) => (
              <button
                type="button"
                key={mode}
                aria-pressed={join === !!i}
                onClick={() => {
                  setJoin(!!i);
                  clear();
                }}
              >
                {mode}
              </button>
            ))}
          </div>
        )}
        <div className="avatars">
          {[0, 1, 2, 3].map((i) => (
            <button
              type="button"
              key={i}
              aria-label={"头像 " + (i + 1)}
              aria-pressed={avatar === i}
              onClick={() => setAvatar(i)}
            >
              <Portrait index={i} />
            </button>
          ))}
        </div>
        <label>
          昵称
          <input
            required
            autoComplete="nickname"
            value={name}
            placeholder="牌桌上的名字"
            maxLength={10}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        {join ? (
          <>
            {!invite.token && (
              <label>
                房间号
                <input
                  required
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  placeholder="6 位数字"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                />
              </label>
            )}
            <label className="watch">
              <input type="checkbox" name="watch" />
              先旁观
            </label>
          </>
        ) : (
          <details>
            <summary>
              牌桌设置{" "}
              <span>
                {blind / 2} / {blind} · {blind * depth} 筹码
              </span>
              <ChevronDown size={16} />
            </summary>
            <div className="choices">
              <label>
                座位数
                <select name="seats" defaultValue="6">
                  {[2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <option key={n} value={n}>
                      {n} 人
                    </option>
                  ))}
                </select>
              </label>
              <label>
                行动时间
                <select name="seconds" defaultValue="30">
                  {[15, 30, 60].map((n) => (
                    <option key={n} value={n}>
                      {n} 秒
                    </option>
                  ))}
                </select>
              </label>
              <label>
                小盲 / 大盲
                <select value={blind} onChange={(e) => setBlind(Number(e.target.value))}>
                  {[10, 20, 50, 100].map((n) => (
                    <option key={n} value={n}>
                      {n / 2} / {n}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                起始筹码
                <select value={depth} onChange={(e) => setDepth(Number(e.target.value))}>
                  {[50, 100, 200].map((n) => (
                    <option key={n} value={n}>
                      {n * blind}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </details>
        )}
        <button className="gold big" disabled={busy || !name.trim() || (join && code.length !== 6)}>
          {busy ? "连接中…" : join ? (invite.token ? "进入牌桌" : "申请加入") : "创建私人牌桌"}
          <ArrowRight size={19} />
        </button>
        {invite.token && (
          <button type="button" className="link" onClick={reset}>
            返回开房
          </button>
        )}
        <p className="legal">仅供娱乐 · 虚拟筹码不可交易或兑换</p>
      </form>
    </main>
  );
}

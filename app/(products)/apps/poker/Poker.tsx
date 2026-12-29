"use client";

import { lazy, Suspense, useEffect, useRef } from "react";
import Entry from "./Entry";
import { drawRiver } from "./river";
import { useRoom } from "./useRoom";
import Symbols, { crest, Note } from "./Symbols";

const Club = lazy(() => import("./Club"));

export default function Poker() {
  const state = useRoom();
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const resize = new ResizeObserver(() => drawRiver(canvas));
    resize.observe(canvas);
    return () => resize.disconnect();
  }, []);
  const { room, restoring, offline, error, send, busy, reset, clear } = state;
  return (
    <div className="riverClub">
      <Symbols />
      <canvas ref={ref} id="river" aria-hidden="true" />
      {room && !room.pending ? (
        <Suspense fallback={<main className="entry" role="status">正在进入牌桌…</main>}>
          <Club {...state} room={room} />
        </Suspense>
      ) : (
        <>
          {restoring || room?.pending ? (
            <main className="entry">
              <div>
                <div className="title">{crest}River Club</div>
                <p>{offline ? "网络中断，正在重新连接…" : restoring ? "正在回到牌桌…" : `房间 ${room?.code} · 等待房主同意`}</p>
                <button className="outline big" disabled={busy} onClick={() => restoring ? reset() : send("leave")}>
                  取消
                </button>
              </div>
            </main>
          ) : <Entry key={state.invite.code} {...state} />}
          {error && <Note text={error} clear={clear} />}
        </>
      )}
    </div>
  );
}

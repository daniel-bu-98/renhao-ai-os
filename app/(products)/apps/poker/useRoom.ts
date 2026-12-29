import { useCallback, useEffect, useRef, useState } from "react";
import { read, write } from "@/lib/browser-storage";
import { allocate, connectTable, realtimeCode, realtimeEnabled } from "./realtime";

export type Person = { id: string; name: string; avatar: number };
export type Member = Person & { seat: number | null; stack: number; out: boolean };
export type Player = Person & {
  seat: number;
  stack: number;
  action: string;
  folded: boolean;
  prize: number;
  bet: number;
  cards: string[] | null;
};
export type Options = { price: number; min: number; max: number; call: number; raise: boolean };
export type Room = {
  me: string;
  host: string;
  members: Member[];
  queue: Person[];
  seq: number;
  code: string;
  invite: string | null;
  locked: boolean;
  seats: number;
  blind: number;
  buyIn: number;
  seconds: number;
  turn: number;
  remaining: number;
  expires: number;
  ready: number;
  messages: { id: string; name: string; text: string; at: number }[];
  hand: null | {
    number: number;
    street: number;
    actor: string | null;
    dealer: string;
    board: string[];
    result: { shown: boolean; total: number } | null;
    pot: number;
    options: Options | null;
    players: Player[];
  };
};
export type State = (Room & { pending?: false }) | { pending: true; code: string; seq: number };
type Session = { code: string; key: string; join?: Record<string, unknown> };
export type Send = (op: string, details?: Record<string, unknown>) => Promise<boolean>;
const base = "/apps/poker";
const storage = "river:session:";

function remember(code: string, key: string) {
  write("sessionStorage", storage + code, key);
  window.history.replaceState(null, "", `${base}${location.search}#room=${code}`);
}

export function useRoom() {
  const [room, setRoom] = useState<State | null>(null);
  const [invite, setInvite] = useState({ code: "", token: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const latest = useRef<State | null>(null);
  const submitting = useRef(false);
  const leaving = useRef(false);
  const table = useRef<ReturnType<typeof connectTable> | null>(null);
  const clear = useCallback(() => setError(""), []);

  const reset = useCallback(() => {
    table.current?.stop();
    table.current = null;
    if (latest.current) write("sessionStorage", storage + latest.current.code, null);
    latest.current = null;
    setRoom(null);
    setSession(null);
    setInvite({ code: "", token: "" });
    setOffline(false);
    window.history.replaceState(null, "", base + location.search);
  }, []);

  const request = useCallback(
    async (data: Record<string, unknown>, signal?: AbortSignal) => {
      const response = await fetch("/api/poker", {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
        signal,
      });
      if (response.status === 204 && data.op === "sync") {
        if (signal?.aborted) return false;
        setOffline(false);
        return true;
      }
      const result = await response.json();
      if (signal?.aborted) return false;
      if (response.status === 410 && data.op === "sync" && leaving.current) return true;
      if (response.status === 410) {
        if (!latest.current && data.op === "sync") write("sessionStorage", storage + data.code, null);
        reset();
      }
      if (!response.ok) {
        if (data.op === "sync" && response.status !== 410) throw new Error("retry");
        setError(result.error ?? "连接失败，请重试");
        return false;
      }
      if (result.left) reset();
      else if (!latest.current || result.seq > latest.current.seq) {
        latest.current = result;
        setRoom(result);
        if (data.op === "join" || data.op === "create") {
          const key = String(data.key);
          remember(result.code, key);
          setSession({ code: result.code, key });
        }
      }
      setOffline(false);
      return true;
    },
    [reset],
  );

  useEffect(() => {
    function restore() {
      const params = new URLSearchParams(location.hash.slice(1));
      const [code, token = ""] = (params.get("join") || params.get("room") || "").split(".");
      if (/^\d{6}$/.test(code)) {
        const key = read("sessionStorage", storage + code);
        if (key) setSession({ code, key });
        else setInvite({ code, token });
      }
    }
    const frame = requestAnimationFrame(restore);
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!session) return;
    if (realtimeCode(session.code)) {
      const { code, key } = session;
      try {
        const current = connectTable(code, key, session.join ?? { op: "restore" }, {
          update(state) {
            if (latest.current && state.seq <= latest.current.seq) return;
            if (!latest.current) remember(code, key);
            latest.current = state;
            setRoom(state);
          },
          close() {
            if (!latest.current) write("sessionStorage", storage + code, null);
            reset();
          },
          error: setError,
          offline: setOffline,
        });
        table.current = current;
        return () => {
          current.stop();
          table.current = null;
        };
      } catch {
        const timer = setTimeout(() => {
          reset();
          setError("实时牌桌暂不可用");
        }, 0);
        return () => clearTimeout(timer);
      }
    }
    let stopped = false;
    let retry = 0;
    let timer: ReturnType<typeof setTimeout>;
    let controller: AbortController;
    async function sync() {
      const current = new AbortController();
      controller = current;
      try {
        const ok = await request(
          { ...session, op: "sync", seq: latest.current?.seq, minimal: true },
          AbortSignal.any([current.signal, AbortSignal.timeout(29000)]),
        );
        if (!ok) return;
        retry = 0;
      } catch {
        if (stopped || current.signal.aborted) return;
        setOffline(true);
        retry = Math.min(8000, retry * 2 || 900);
      }
      if (!stopped) timer = setTimeout(sync, retry || 120);
    }
    function resume() {
      if (document.hidden) return;
      controller?.abort();
      clearTimeout(timer);
      void sync();
    }
    void sync();
    window.addEventListener("online", resume);
    document.addEventListener("visibilitychange", resume);
    return () => {
      stopped = true;
      clearTimeout(timer);
      controller?.abort();
      window.removeEventListener("online", resume);
      document.removeEventListener("visibilitychange", resume);
    };
  }, [session, request, reset]);

  const send: Send = async (op, details = {}) => {
    if (submitting.current) return false;
    leaving.current = op === "leave";
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      if (session && realtimeCode(session.code)) {
        if (!table.current || offline) return false;
        return await table.current.command({
          ...details,
          op,
          turn: room && !room.pending ? room.turn : undefined,
        });
      }
      if (op === "create" && realtimeEnabled()) {
        const key = crypto.randomUUID();
        const code = await allocate({ ...details, key });
        remember(code, key);
        setSession({ code, key });
        return true;
      }
      if (op === "join" && realtimeCode(String(details.code))) {
        setSession({ code: String(details.code), key: crypto.randomUUID(), join: { ...details, op } });
        return true;
      }
      return await request(
        {
          ...details,
          ...(session ?? { key: crypto.randomUUID() }),
          op,
          turn: room && !room.pending ? room.turn : undefined,
        },
        AbortSignal.timeout(29000),
      );
    } catch {
      setError("连接中断，请检查网络后重试");
      return false;
    } finally {
      leaving.current = false;
      setBusy(false);
      submitting.current = false;
    }
  };
  return {
    room,
    invite,
    busy,
    error,
    offline,
    send,
    reset,
    clear,
    restoring: session && !room,
  };
}

import type { State } from "./useRoom";

// Only use a configured server. Neither an invitation nor a query string can supply the host.
const endpoint =
  process.env.NEXT_PUBLIC_RIVER_SERVER ?? "https://river-club-realtime.renhao-portfolio.workers.dev";
export const realtimeCode = (code: string) => /^0\d{5}$/.test(code);
export const realtimeEnabled = () => {
  const mode = new URLSearchParams(location.search).get("river");
  const production = ["www.burenhao.website", "burenhao.website"].includes(location.hostname);
  const enabled = process.env.NEXT_PUBLIC_RIVER_DEFAULT === "v2";
  return (production || !!process.env.NEXT_PUBLIC_RIVER_SERVER) && (mode === "v2" || (enabled && mode !== "v1"));
};

type Payload = Record<string, unknown>;
type Reply = { id?: number; state?: State; ended?: boolean; error?: string; left?: boolean; pong?: boolean };
type Listener = {
  update: (state: State) => void;
  offline: (offline: boolean) => void;
  error: (error: string) => void;
  close: () => void;
};

export async function allocate(data: Payload) {
  const res = await fetch(`${endpoint}/create`, {
    method: "POST",
    body: JSON.stringify(data),
    credentials: "omit",
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  const reply = await res.json();
  if (!res.ok || !realtimeCode(reply.code)) throw new Error(reply.error || "无法创建房间");
  return String(reply.code);
}

export function connectTable(code: string, key: string, initial: Payload, listener: Listener) {
  if (!endpoint) throw new Error("实时牌桌尚未开放");
  const url = new URL(`/room/${code}`, endpoint);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  let socket: WebSocket | null = null;
  let stopped = false,
    ready = false,
    established = false,
    sequence = 0,
    delay = 300,
    lastReply = 0;
  let retry: ReturnType<typeof setTimeout>;
  let timeout: ReturnType<typeof setTimeout>;
  let heartbeat: ReturnType<typeof setInterval>;
  // Only one outstanding command. A lost acknowledgement must never replay a bet.
  let pending: { id: number; resolve: (value: boolean) => void } | undefined;

  function finish(ok: boolean) {
    clearTimeout(timeout);
    pending?.resolve(ok);
    pending = undefined;
  }

  function stop() {
    stopped = true;
    clearTimeout(retry);
    clearInterval(heartbeat);
    finish(false);
    socket?.close();
    window.removeEventListener("online", resume);
    document.removeEventListener("visibilitychange", resume);
  }

  function send(data: Payload) {
    const ws = socket;
    if (pending || ws?.readyState !== WebSocket.OPEN) return Promise.resolve(false);
    const id = ++sequence;
    return new Promise<boolean>((resolve) => {
      pending = { id, resolve };
      timeout = setTimeout(() => disconnect(ws), 10000);
      ws.send(JSON.stringify({ ...data, id }));
    });
  }

  function disconnect(ws: WebSocket) {
    if (stopped || socket !== ws) return;
    socket = null;
    ws.close();
    ready = false;
    clearInterval(heartbeat);
    finish(false);
    // On reload the stored seat is still valid even if the network isn't back yet.
    if (initial.op !== "restore" && !established && delay >= 2400) {
      stop();
      listener.close();
      listener.error("暂时连不上实时牌桌，请检查网络后重试");
      return;
    }
    listener.offline(true);
    retry = setTimeout(open, delay);
    delay = Math.min(8000, delay * 2);
  }

  function open() {
    if (stopped) return;
    clearTimeout(retry);
    const ws = new WebSocket(url);
    socket = ws;
    timeout = setTimeout(() => disconnect(ws), 9000);
    ws.onopen = () => {
      if (stopped || socket !== ws) return;
      clearTimeout(timeout);
      void send(established ? { op: "restore", key } : { ...initial, key });
      heartbeat = setInterval(() => {
        if (Date.now() - lastReply > 45000) disconnect(ws);
        else if (ws.readyState === WebSocket.OPEN) ws.send('{"op":"ping"}');
      }, 20000);
    };
    ws.onmessage = (event) => {
      if (stopped || socket !== ws) return;
      const result: Reply = JSON.parse(event.data);
      lastReply = Date.now();
      if (result.pong) return;
      if (result.id !== undefined && pending?.id === result.id) finish(!result.error);
      if (result.ended || result.left) {
        stop();
        listener.close();
      } else if (result.state) {
        ready = established = true;
        delay = 300;
        listener.update(result.state);
        listener.offline(false);
      }
      if (result.error) listener.error(result.error);
    };
    ws.onclose = () => disconnect(ws);
    ws.onerror = () => disconnect(ws);
  }

  function resume() {
    if (document.hidden || stopped) return;
    if (socket && Date.now() - lastReply > 30000) disconnect(socket);
    if (!socket) open();
    else if (ready && socket.readyState === WebSocket.OPEN) socket.send('{"op":"ping"}');
  }

  window.addEventListener("online", resume);
  document.addEventListener("visibilitychange", resume);
  open();
  return { stop, command: (data: Payload) => (ready ? send(data) : Promise.resolve(false)) };
}

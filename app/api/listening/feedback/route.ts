import { createHash } from "node:crypto";

const origins = new Set(["https://www.burenhao.website", "https://burenhao.website"]);
const endpoint = "https://yujian-feedback.renhao-portfolio.workers.dev/submit";
const fail = (status: number) => Response.json({ ok: false }, { status });

// This route only submits. Never forward client cookies, authorization or a caller-supplied path.
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || !origins.has(origin) || origin !== new URL(request.url).origin) return fail(403);
  if (request.headers.get("content-type") !== "application/json") return fail(415);
  const size = Number(request.headers.get("content-length"));
  if (!size || size > 4096) return fail(413);
  const body = await request.text();
  if (Buffer.byteLength(body) > 4096) return fail(413);
  const client = request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-real-ip") || "unknown";
  const listener = createHash("sha256").update(`${Math.floor(Date.now() / 60000)}:${client}`).digest("hex");
  try {
    const upstream = await fetch(endpoint, {
      method: "POST", body, redirect: "error", signal: AbortSignal.timeout(6000),
      headers: { origin, "Content-Type": "application/json", "X-Listener": listener },
    });
    if (!upstream.ok) return fail(upstream.status >= 400 ? upstream.status : 502);
    const { id } = await upstream.json();
    if (typeof id !== "string" || id !== JSON.parse(body).id) return fail(502);
    return Response.json({ id }, { status: upstream.status, headers: { "Cache-Control": "no-store" } });
  } catch {
    return fail(502);
  }
}

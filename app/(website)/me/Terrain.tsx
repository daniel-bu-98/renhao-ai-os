"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// Each row is a dotted profile of the same terrain, from the horizon forward.
function profile(x: number, depth: number) {
  const peak = (center: number, width: number) => Math.exp(-(((x - center) / width) ** 2));
  const ridges = 0.27 * peak(0.77 - depth * 0.21, 0.113)
    + 0.15 * peak(0.58 + depth * 0.07, 0.09)
    + 0.23 * peak(1.01 - depth * 0.085, 0.1);
  const ripple = Math.sin(25 * x + depth * 6) * 0.025 + Math.sin(11 * x - depth * 7) * 0.042
    + Math.sin(42 * x - depth * 6) * 0.013;
  return 0.46 + 0.72 * depth - ridges * (1 - 0.68 * depth) + ripple
    - 0.15 * peak(0.94, 0.23) * Math.sin(7 * depth - 2.3)
    + 0.42 * peak(0.17, 0.34);
}

function drawTerrain(ctx: CanvasRenderingContext2D, w: number, h: number, mobile: boolean) {
  const rows = mobile ? 84 : 115;
  for (let row = 0; row < rows; row++) {
    const depth = row / rows;
    const spacing = (mobile ? 2.8 : 3.6) + 3.1 * depth;
    const size = (mobile ? 1.08 : 1.32) + depth * 0.8;
    const bold = row % 8 === 0;
    ctx.fillStyle = depth < 0.13 ? "#6297e6" : "#1759d6";
    ctx.beginPath();
    for (let column = 0; column * spacing < w + spacing; column++) {
      const x = column * spacing;
      const rel = mobile ? 0.425 + x / w * 0.615 : x / w;
      const y = profile(rel, depth) * h;
      if (bold) ctx.lineTo(x, y);
      const strength = Math.max(0, Math.min(1, (rel - 0.33) * 3.8 + depth * 0.56));
      const slope = (profile(rel + 0.002, depth) - profile(rel - 0.002, depth)) * 145;
      ctx.globalAlpha = strength * (0.48 + 0.3 * Math.tanh(slope) + 0.14 * depth);
      ctx.fillRect(x, y, size, size);
    }
    if (bold) {
      ctx.globalAlpha = 0.14;
      ctx.strokeStyle = "#4084e6";
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

// The static canvas and the moving arrow use the same cubic path in CSS pixels.
function drawPath(ctx: CanvasRenderingContext2D, w: number, h: number, mobile: boolean) {
  const point = (x: number, y: number) => [(mobile ? (x - 0.425) / 0.615 : x) * w, y * h];
  const ideas = point(0.655, 0.795), create = point(0.581, 0.56), life = point(0.776, 0.241);
  const d = `M${point(0.37, 1.05)} C${point(0.465, 0.81)} ${point(0.58, 0.91)} ${ideas}
    C${point(0.765, 0.63)} ${point(0.469, 0.712)} ${create}
    C${point(0.636, 0.48)} ${point(0.789, 0.69)} ${point(0.848, 0.533)}
    C${point(0.9, 0.395)} ${point(0.685, 0.41)} ${life}`.replaceAll("\n", " ");
  const path = new Path2D(d);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = mobile ? 5 : 7;
  ctx.stroke(path);
  ctx.strokeStyle = "#ff582d";
  ctx.lineWidth = mobile ? 2 : 3;
  ctx.stroke(path);
  ctx.font = `600 ${mobile ? 10 : 12}px ui-monospace, Menlo, monospace`;
  ctx.textBaseline = "middle";
  for (const [label, [x, y]] of Object.entries({ IDEAS: ideas, CREATE: create, LIFE: life })) {
    const line = mobile ? 22 : 42;
    ctx.strokeStyle = "#243753";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - line);
    ctx.lineTo(x + 8, y - line);
    ctx.stroke();
    ctx.fillStyle = "#152b46";
    ctx.beginPath();
    ctx.arc(x, y, mobile ? 4.5 : 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#f8fbff";
    ctx.strokeText(label, x + 12, y - line);
    ctx.fillText(label, x + 12, y - line);
  }
  return d;
}

export default function Terrain() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const arrow = useRef<SVGSVGElement>(null);
  const [paused, setPaused] = useState<boolean | null>(null);
  useEffect(() => {
    const el = canvas.current!;
    const marker = arrow.current!;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const followSystem = () => setPaused(reduced.matches);
    followSystem();
    const resize = new ResizeObserver(() => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      const mobile = w <= 800;
      const scale = Math.min(devicePixelRatio, 2);
      el.width = Math.round(w * scale);
      el.height = Math.round(h * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      drawTerrain(ctx, w, h, mobile);
      marker.style.offsetPath = `path("${drawPath(ctx, w, h, mobile)}")`;
    });
    const observer = new IntersectionObserver(([entry]) => {
      marker.toggleAttribute("data-offscreen", !entry.isIntersecting);
    });
    resize.observe(el);
    observer.observe(el);
    reduced.addEventListener("change", followSystem);
    return () => {
      reduced.removeEventListener("change", followSystem);
      resize.disconnect();
      observer.disconnect();
    };
  }, []);
  const label = paused ? "播放轨迹动画" : "暂停轨迹动画";
  return (
    <>
      <div className="terrain" aria-hidden="true">
        <canvas ref={canvas} />
        <svg ref={arrow} data-paused={paused !== false} width="28" height="28" viewBox="-14 -14 28 28">
          <path d="M11 0 L-8 -7 L-5 0 L-8 7 Z" stroke="white" strokeWidth="4" strokeLinejoin="round" fill="#ff5224" paintOrder="stroke" />
        </svg>
      </div>
      <button className="motion icon-button" disabled={paused === null} onClick={() => setPaused(!paused)} title={label} aria-label={label}>
        {paused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
      </button>
    </>
  );
}

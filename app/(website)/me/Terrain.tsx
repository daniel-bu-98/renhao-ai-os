"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// Each row is a dotted profile of the same terrain, from the horizon forward.
function profile(x: number, depth: number) {
  const peak = (center: number, width: number) => Math.exp(-(((x - center) / width) ** 2));
  const ridges = .38 * peak(.1 + depth * .23, .14) + .46 * peak(.84 - depth * .24, .12)
    + .28 * peak(1.04 - depth * .08, .1);
  const ripple = .04 * Math.sin(24 * x + depth * 6) + .065 * Math.sin(13 * x - depth * 8)
    + .018 * Math.sin(47 * x + depth * 5);
  return .55 + .73 * depth - ridges * (1 - depth * .52) + ripple;
}

function drawTerrain(ctx: CanvasRenderingContext2D, w: number, h: number, mobile: boolean) {
  const rows = mobile ? 65 : 108;
  for (let row = 0; row < rows; row++) {
    const depth = row / rows;
    const spacing = (mobile ? 3.2 : 4) + 3.6 * depth;
    const size = (mobile ? 1.1 : 1.35) + depth * 1.15;
    const bold = row % 8 === 0;
    ctx.fillStyle = "#155ce5";
    ctx.beginPath();
    for (let column = 0; column * spacing < w + spacing; column++) {
      const x = column * spacing;
      const rel = x / w;
      const y = profile(rel, depth) * h;
      if (bold) ctx.lineTo(x, y);
      const slope = (profile(rel + 0.002, depth) - profile(rel - 0.002, depth)) * 145;
      ctx.globalAlpha = (.5 + .29 * Math.tanh(slope) + .18 * depth) * Math.min(1, .42 + depth * 3);
      ctx.fillRect(x, y, size, size);
    }
    if (bold) {
      ctx.globalAlpha = 0.1;
      ctx.strokeStyle = "#4084e6";
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

// The static canvas and the moving arrow use the same cubic path in CSS pixels.
function drawPath(ctx: CanvasRenderingContext2D, w: number, h: number, mobile: boolean) {
  const point = (x: number, y: number) => [x * w, y * h];
  const d = `M${point(-.03, .53)} C${point(.15, .38)} ${point(.22, .88)} ${point(.42, .81)}
    S${point(.56, .96)} ${point(.69, .66)}
    S${point(.78, .22)} ${point(1.03, .47)}`.replaceAll("\n", " ");
  const path = new Path2D(d);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = mobile ? 5 : 7;
  ctx.stroke(path);
  ctx.strokeStyle = "#ff582d";
  ctx.lineWidth = mobile ? 1.6 : 2.3;
  ctx.stroke(path);
  return d;
}

export default function Terrain({ english }: { english: boolean }) {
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
  const label = english ? (paused ? "Play animation" : "Pause animation") : (paused ? "播放轨迹动画" : "暂停轨迹动画");
  return (
    <>
      <div className="terrain" aria-hidden="true" data-paused={paused !== false}>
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

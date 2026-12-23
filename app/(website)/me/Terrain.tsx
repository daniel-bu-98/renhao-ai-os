"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Point = { x: number; y: number };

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
    ctx.beginPath();
    for (let column = 0; column * spacing < w + spacing; column++) {
      const x = column * spacing;
      const rel = mobile ? 0.425 + x / w * 0.615 : x / w;
      const y = profile(rel, depth) * h;
      if (bold) ctx.lineTo(x, y);
      const strength = Math.max(0, Math.min(1, (rel - 0.33) * 3.8 + depth * 0.56));
      const slope = (profile(rel + 0.002, depth) - profile(rel - 0.002, depth)) * 145;
      ctx.globalAlpha = strength * (0.48 + 0.3 * Math.tanh(slope) + 0.14 * depth);
      ctx.fillStyle = depth < 0.13 ? "#6297e6" : "#1759d6";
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

function route(w: number, h: number, mobile: boolean) {
  const point = (x: number, y: number) => ({ x: (mobile ? (x - 0.425) / 0.615 : x) * w, y: y * h });
  const path = [point(0.37, 1.05)];
  function curve(a: Point, b: Point, end: Point) {
    const start = path[path.length - 1];
    for (let i = 1; i <= 90; i++) {
      const t = i / 90, s = 1 - t;
      const value = (k: keyof Point) => s ** 3 * start[k] + 3 * s * s * t * a[k] + 3 * s * t * t * b[k] + t ** 3 * end[k];
      path.push({ x: value("x"), y: value("y") });
    }
  }
  curve(point(0.465, 0.81), point(0.58, 0.91), point(0.655, 0.795));
  curve(point(0.765, 0.63), point(0.469, 0.712), point(0.581, 0.56));
  curve(point(0.636, 0.48), point(0.789, 0.69), point(0.848, 0.533));
  curve(point(0.9, 0.395), point(0.685, 0.41), point(0.776, 0.241));
  return path;
}

function drawPath(ctx: CanvasRenderingContext2D, points: Point[], mobile: boolean) {
  ctx.beginPath();
  for (const { x, y } of points) ctx.lineTo(x, y);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = mobile ? 5 : 7;
  ctx.stroke();
  ctx.strokeStyle = "#ff582d";
  ctx.lineWidth = mobile ? 2 : 3;
  ctx.stroke();
  ctx.font = `600 ${mobile ? 10 : 12}px ui-monospace, Menlo, monospace`;
  ctx.textBaseline = "middle";
  for (const [i, label] of ["IDEAS", "CREATE", "LIFE"].entries()) {
    const { x, y } = points[[90, 180, 360][i]];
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
}

export default function Terrain() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const progress = useRef(0.63);
  const [paused, setPaused] = useState<boolean | null>(null);
  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const followSystem = () => setPaused(reduced.matches);
    if (paused === null) followSystem();
    const base = document.createElement("canvas");
    let points: Point[] = [];
    let frame = 0;
    let visible = false;
    let previous = 0;
    let last: Point | undefined;
    function render(time: number) {
      if (!ctx || !points.length) return;
      if (previous && visible && !paused) progress.current = (progress.current + Math.min(time - previous, 80) / 14500) % 1;
      previous = time;
      // Restore only the pixels covered by the previous position of the marker.
      if (last) {
        const scale = ctx.getTransform().a;
        const left = Math.floor(last.x - 16), top = Math.floor(last.y - 16);
        ctx.clearRect(left, top, 32, 32);
        ctx.drawImage(base, left * scale, top * scale, 32 * scale, 32 * scale, left, top, 32, 32);
      }
      const position = progress.current * (points.length - 1);
      const i = Math.floor(position);
      const dx = points[i + 1].x - points[i].x, dy = points[i + 1].y - points[i].y;
      const x = points[i].x + (position - i) * dx, y = points[i].y + (position - i) * dy;
      last = { x, y };
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(dy, dx));
      ctx.beginPath();
      ctx.moveTo(11, 0);
      ctx.lineTo(-8, -7);
      ctx.lineTo(-5, 0);
      ctx.lineTo(-8, 7);
      ctx.closePath();
      ctx.lineWidth = 4;
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#fff";
      ctx.stroke();
      ctx.fillStyle = "#ff5224";
      ctx.fill();
      ctx.restore();
    }
    function tick(time: number) {
      if (time - previous > 32) render(time);
      frame = requestAnimationFrame(tick);
    }
    const resize = new ResizeObserver(() => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      const mobile = w <= 800;
      const scale = Math.min(devicePixelRatio, 2);
      el.width = base.width = Math.round(w * scale);
      el.height = base.height = Math.round(h * scale);
      const fixed = base.getContext("2d")!;
      fixed.scale(scale, scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      points = route(w, h, mobile);
      drawTerrain(fixed, w, h, mobile);
      drawPath(fixed, points, mobile);
      last = undefined;
      ctx.drawImage(base, 0, 0, w, h);
      render(performance.now());
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible && paused === false) frame = requestAnimationFrame(tick);
    });
    resize.observe(el);
    observer.observe(el);
    reduced.addEventListener("change", followSystem);
    return () => {
      reduced.removeEventListener("change", followSystem);
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
    };
  }, [paused]);
  const label = paused ? "播放轨迹动画" : "暂停轨迹动画";
  return (
    <>
      <canvas className="terrain" ref={canvas} aria-hidden="true" />
      <button className="motion icon-button" disabled={paused === null} onClick={() => setPaused(!paused)} title={label} aria-label={label}>
        {paused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
      </button>
    </>
  );
}

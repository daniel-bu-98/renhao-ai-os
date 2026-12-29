"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createLandscape } from "./landscape";

export default function Terrain({ english }: { english: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState<boolean | null>(null);
  const playback = useRef<(pause: boolean) => void>(null);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const surface = el.closest("[data-dark]")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const followSystem = () => setPaused(reduced.matches);
    let draw: ReturnType<typeof createLandscape> | undefined;
    let seconds = 0, last = 0, frame = 0;
    let visible = false, stopped = true;

    function tick(now: number) {
      if (now - last >= 1000 / 30 - 1) {
        if (last) seconds += Math.min(now - last, 100) / 1000;
        last = now;
        draw?.(seconds);
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (!stopped && visible && !document.hidden) frame = requestAnimationFrame(tick);
    }
    playback.current = pause => { stopped = pause; sync(); };
    const resize = () => {
      if (!el.clientWidth || !el.clientHeight) return;
      draw = createLandscape(ctx, el.clientWidth, el.clientHeight, surface.getAttribute("data-dark") === "true");
      draw(seconds);
    };
    const size = new ResizeObserver(resize);
    const theme = new MutationObserver(resize);
    const viewport = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    size.observe(el);
    theme.observe(surface, { attributeFilter: ["data-dark"] });
    viewport.observe(el);
    followSystem();
    reduced.addEventListener("change", followSystem);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      playback.current = null;
      reduced.removeEventListener("change", followSystem);
      document.removeEventListener("visibilitychange", sync);
      size.disconnect();
      theme.disconnect();
      viewport.disconnect();
    };
  }, []);

  useEffect(() => { playback.current?.(paused !== false); }, [paused]);
  const label = english ? (paused ? "Play animation" : "Pause animation") : (paused ? "播放轨迹动画" : "暂停轨迹动画");
  return (
    <>
      <div className="terrain" aria-hidden="true" data-paused={paused !== false}>
        <canvas ref={canvas} />
      </div>
      <button className="motion icon-button" disabled={paused === null} onClick={() => setPaused(!paused)} title={label} aria-label={label}>
        {paused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
      </button>
    </>
  );
}

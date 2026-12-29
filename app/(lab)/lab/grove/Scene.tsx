"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { drawTree, makeTree, ramp } from "./tree";
import s from "./grove.module.css";

function resize(canvas: HTMLCanvasElement) {
  const ratio = Math.min(2.5, window.devicePixelRatio * 1.35, 3400 / canvas.clientWidth);
  canvas.width = Math.round(canvas.clientWidth * ratio);
  canvas.height = Math.round(canvas.clientHeight * ratio);
}

// A single folded leaf, repeated around a small open centre. The folds unfold once.
function unfold(ctx: CanvasRenderingContext2D, time: number, size: number, seed = false) {
  ctx.save();
  ctx.scale(size / 300, size / 300);
  ctx.rotate(-.18);
  for (let i = 0; i < 7; i++) {
    ctx.rotate(Math.PI * 2 / 7);
    ctx.save();
    const lift = seed && i === 0 ? 1 : ramp(0, 1480, time - i * 48);
    if (seed && i > 0) ctx.globalAlpha *= lift;
    ctx.translate(0, -20);
    ctx.scale(.48 + .52 * lift, .43 + .57 * lift);
    const silk = ctx.createLinearGradient(-20, -8, 25, -119);
    silk.addColorStop(0, "#134d99");
    silk.addColorStop(.48, "#1989ee");
    silk.addColorStop(.78, "#45c2ed");
    silk.addColorStop(1, "#8ce7d5");
    ctx.fillStyle = silk;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-18, -34, -56, -87, 16, -119);
    ctx.bezierCurveTo(7, -70, 38, -54, 0, 0);
    ctx.fill();
    const fold = ctx.createLinearGradient(-15, 0, 34, -94);
    fold.addColorStop(0, "#073b92");
    fold.addColorStop(.37, "#0368c6");
    fold.addColorStop(.78, "#0baaba");
    fold.addColorStop(1, "#3bceba");
    ctx.fillStyle = fold;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(30, -43, -14, -70, 16, -119);
    ctx.bezierCurveTo(21, -75, 61, -45, 0, 0);
    ctx.fill();
    ctx.lineWidth = .7;
    ctx.strokeStyle = "#ffffff70";
    for (let k = 0; k < 12; k++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(27 - k * 3.7, -43 + k * .6, -16 - k * 3.35, -70 - k * 1.25, 16, -119);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

export function Emblem() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    let frame = 0;
    const draw = () => {
      const elapsed = reduced.matches ? 1800 : performance.now() - start;
      ctx.clearRect(0, 0, el.width, el.height);
      ctx.save();
      ctx.translate(el.width / 2, el.height / 2);
      unfold(ctx, elapsed, el.width);
      ctx.restore();
      if (elapsed < 1800) frame = requestAnimationFrame(draw);
    };
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      resize(el);
      draw();
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  return <canvas width={600} height={600} ref={ref} aria-hidden="true" />;
}

const chapters = [
  { label: "定义", at: 0, title: "Define", text: "方向决定做什么，审美决定留下什么。", en: "Direction shapes the brief. Taste shapes what stays." },
  { label: "探索", at: .37, title: "Explore", text: "让 AI 把不同的想法做成原型。", en: "AI turns competing ideas into prototypes." },
  { label: "迭代", at: .69, title: "Iterate", text: "让真实使用中的反馈，决定下一次改动。", en: "Real use reveals what to change next." },
  { label: "进化", at: 1, title: "Evolve", text: "产品在更新，AI 创造产品的方法也在更新。", en: "AI learns to improve the process itself." },
];

// The leaf that leaves the crown becomes the first fold of the studio mark.
function drawCycle(ctx: CanvasRenderingContext2D, tree: ReturnType<typeof makeTree>, crown: HTMLCanvasElement, t: number) {
  const { width, height } = ctx.canvas;
  const fall = ramp(.72, .9, t);
  const bloom = ramp(.84, .98, t);
  if (t < .7) {
    drawTree(ctx, tree, t / .7);
  } else {
    ctx.clearRect(0, 0, width, height);
    if (fall < 1) {
      // Fade the full canopy as one layer instead of repainting thousands of leaves.
      if (crown.width !== width || crown.height !== height) {
        crown.width = width;
        crown.height = height;
        drawTree(crown.getContext("2d")!, tree, 1);
      }
      ctx.save();
      ctx.globalAlpha = 1 - ramp(.76, .9, t);
      ctx.drawImage(crown, 0, 0);
      ctx.restore();
    }
  }
  if (t <= .66) return;
  const size = Math.min(width, height);
  ctx.save();
  ctx.translate(width / 2 + size * (.29 * (1 - fall) + .1 * Math.sin(fall * Math.PI * 2)),
    height / 2 + size * (.05 * (1 - fall) + .17 * Math.sin(fall * Math.PI)));
  ctx.rotate(2.8 * (1 - fall));
  unfold(ctx, bloom * 1800, size * (.2 * ramp(.66, .75, t) + .5 * bloom), true);
  ctx.restore();
}

function travel(root: HTMLElement) {
  return root.offsetHeight - root.firstElementChild!.clientHeight;
}

export function GrowingTree({ english }: { english: boolean }) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [reduced, setReduced] = useState(false);
  const progress = useRef(0);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { setReduced(media.matches); setPlaying(false); };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const root = section.current!;
    const el = canvas.current!;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const tree = makeTree();
    const crown = document.createElement("canvas");
    crown.width = 0;
    let frame = 0, last = -1;
    const paint = () => {
      frame = 0;
      const top = root.getBoundingClientRect().top;
      const t = Math.min(1, Math.max(0, -top / travel(root)));
      progress.current = t;
      const phase = Math.min(chapters.length - 1, Math.floor(t * chapters.length));
      const position = reduced ? chapters[phase].at : t;
      const gap = Math.min(el.clientHeight * .28, 168);
      const offset = reduced ? 0 : gap * ramp(-innerHeight * .65, 0, -top) * (1 - ramp(0, .56, t));
      root.style.setProperty("--offset", `${offset}px`);
      setFinished(t >= .999);
      if (position === last) return;
      last = position;
      setActive(phase);
      drawCycle(ctx, tree, crown, position);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const observer = new ResizeObserver(() => {
      resize(el);
      last = -1;
      schedule();
    });
    observer.observe(el);
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
    };
  }, [reduced]);

  useEffect(() => {
    if (!playing) return;
    const root = section.current!;
    const start = performance.now();
    const from = progress.current >= .999 ? 0 : progress.current;
    let frame = 0;
    const advance = (now: number) => {
      const t = Math.min(1, from + (now - start) / (chapters.length * 4500));
      window.scrollTo({ top: root.offsetTop + t * travel(root), behavior: "instant" });
      if (t < 1) frame = requestAnimationFrame(advance);
      else setPlaying(false);
    };
    const stop = () => setPlaying(false);
    frame = requestAnimationFrame(advance);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    const stopOnScrollKey = (event: KeyboardEvent) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"].includes(event.key)) stop();
    };
    window.addEventListener("keydown", stopOnScrollKey);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("keydown", stopOnScrollKey);
    };
  }, [playing]);

  function jump(i: number) {
    setPlaying(false);
    const root = section.current!;
    window.scrollTo({ top: root.offsetTop + chapters[i].at * travel(root), behavior: reduced ? "instant" : "smooth" });
  }
  const action = english ? (playing ? "Pause growth" : finished ? "Replay" : "Play growth")
    : (playing ? "暂停生长" : finished ? "重新播放" : "播放生长过程");
  return (
    <section ref={section} className={s.growth} id="growth" aria-label={english ? "Creative process" : "创作过程"}>
      <div className={s.stage}>
        <div className={s.copy} aria-live="polite">
          {chapters.map(({ title, text, en }, i) => (
            <div key={title} aria-hidden={active !== i}>
              <h2 lang="en">{title}<span>.</span></h2>
              <p>{english ? en : text}</p>
            </div>
          ))}
        </div>
        <canvas ref={canvas} role="img" aria-label={english ? "A tree grows and a falling leaf unfolds into the studio mark" : "幼苗分枝成树，一片叶子飘落，展开成新的工作室标志"} />
        <div className={s.bar}>
          <nav aria-label={english ? "Growth stages" : "生长阶段"}>
            {chapters.map(({ title, label }, i) => (
              <button key={title} aria-label={english ? title : label} title={english ? title : label} aria-current={active === i ? "step" : undefined} onClick={() => jump(i)} />
            ))}
          </nav>
          {!reduced && <button title={action} aria-label={action} onClick={() => setPlaying(!playing)}>
            {playing ? <Pause size={16} /> : finished ? <RotateCcw size={17} /> : <Play size={16} />}
          </button>}
        </div>
      </div>
    </section>
  );
}

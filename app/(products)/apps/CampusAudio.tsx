"use client";

import { useRef, useState } from "react";
import { ChevronDown, Pause, Play, RotateCcw } from "lucide-react";
import styles from "./preview.module.css";

// Every other amplitude sample from Tune In's campus dialogue.
const wave = [0, 68, 78, 57, 62, 86, 81, 30, 76, 32, 47, 80, 20, 74, 80, 26, 77, 81, 59, 62, 61, 51, 82, 40, 52, 81, 26, 51, 55, 74, 74, 59, 89, 49, 59, 55, 86, 59, 76, 70, 70, 66, 62, 62, 41, 22, 7, 2];

export default function CampusAudio() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);
  const label = playing ? "暂停试听" : failed ? "重试播放" : progress === 1 ? "再听一次" : "试听英语对话";

  async function toggle() {
    const clip = audio.current!;
    if (!clip.paused) return clip.pause();
    if (clip.error) clip.load();
    setFailed(false);
    try { await clip.play(); }
    catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setFailed(true);
    }
  }

  return (
    <>
      <audio ref={audio} src="/apps/tune-in-campus.mp3" preload="none"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setProgress(1); }}
        onTimeUpdate={({ currentTarget: clip }) => setProgress(clip.currentTime / clip.duration || 0)} />
      <button className={styles.listen} onClick={toggle} aria-label={label} title={label}>
        <span>{playing ? <Pause fill="currentColor" /> : progress === 1 || failed ? <RotateCcw /> : <Play fill="currentColor" />}</span>
        <span className={styles.wave} aria-hidden="true">
          {wave.map((height, i) => <i key={i} style={{ height: `${Math.max(10, height)}%` }} data-played={i < progress * wave.length} />)}
        </span>
        <time dateTime="PT5.786S">0:06</time>
      </button>
      {failed && <p role="alert">音频暂时无法播放，请重试。</p>}
      <details>
        <summary>原文与译文 <ChevronDown size={16} /></summary>
        <p lang="en">Hey, sorry! Can I cut through campus to get to the metro, or do I have to go all the way around?</p>
        <p>不好意思！去地铁站能从校园里穿过去吗？还是得绕一大圈？</p>
      </details>
    </>
  );
}

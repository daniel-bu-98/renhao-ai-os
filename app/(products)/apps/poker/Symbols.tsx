import { useEffect, type CSSProperties } from "react";

export const crest = <svg className="crest" aria-hidden="true"><use href="#mark" /></svg>;

export function Portrait({ index }: { index: number }) {
  return <i className="portrait" style={{ "--pos": `${(index * 100) / 3}%` } as CSSProperties} />;
}

export function Note({ text, clear }: { text: string; clear: () => void }) {
  useEffect(() => {
    const timer = setTimeout(clear, 3800);
    return () => clearTimeout(timer);
  }, [text, clear]);
  return <button id="toast" role="alert" onClick={clear}>{text}</button>;
}

export default function Symbols() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        <symbol id="mark" viewBox="0 0 60 64">
          <path
            fill="currentColor"
            d="M30 1C24 12 2 22 2 36c0 14 14 20 24 11-1 5-4 10-10 14h28c-6-4-9-9-10-14 10 9 24 3 24-11C58 22 36 12 30 1Z"
          />
          <path fill="#10211f" d="M10 34c13-20 22 8 40-4-14 20-25-7-40 4Zm1 8c13-18 23 7 38-4-12 17-25-6-38 4Z" />
          <path fill="#10211f" d="M30 12c0 6 2 8 7 9-5 0-7 3-7 7 0-4-2-7-7-7 5-1 7-3 7-9Z" />
        </symbol>
        <symbol id="spades" viewBox="0 0 50 50">
          <path d="M25 1C19 10 3 16 3 29 3 40 16 44 23 36 22 42 20 45 15 48H35C30 45 28 42 27 36 34 44 47 40 47 29 47 16 31 10 25 1" />
        </symbol>
        <symbol id="hearts" viewBox="0 0 50 50">
          <path d="M25 47C19 38 2 29 2 16 2 2 18-2 25 11 32-2 48 2 48 16 48 29 31 38 25 47" />
        </symbol>
        <symbol id="diamonds" viewBox="0 0 50 50">
          <path d="M25 0 45 25 25 50 5 25Z" />
        </symbol>
        <symbol id="clubs" viewBox="0 0 50 50">
          <path d="M19 22C3 18-4 37 9 42 14 44 19 42 23 36L17 48H33L27 36C35 49 50 41 48 31 47 23 40 19 31 22 45 11 34 1 25 1S5 11 19 22" />
        </symbol>
        <symbol id="coin" viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="19" fill="currentColor" />
          <circle
            cx="20"
            cy="20"
            r="15.6"
            fill="none"
            stroke="#fff1d7"
            strokeWidth="6.2"
            strokeDasharray="5.2 7.05"
          />
          <circle cx="20" cy="20" r="11.6" fill="none" stroke="#160906" strokeOpacity=".44" strokeWidth="1.7" />
          <circle cx="20" cy="20" r="10.5" fill="none" stroke="#fff3dd" strokeWidth="1.2" />
          <path fill="#fff1d7" d="M20 13 25 20 20 27 15 20Z" />
        </symbol>
      </defs>
    </svg>
  );
}

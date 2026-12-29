"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Expand, X, ZoomIn, ZoomOut } from "lucide-react";
import type { Entry } from "@/content/work";

function Preview({ entry }: { entry: Extract<Entry, { category: "研究" }> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = useState(100);
  return (
    <>
      <button type="button" className="work-action" aria-haspopup="dialog" title="查看研究一页纸" aria-label={`查看研究：${entry.title}`}
        onClick={() => {
          setZoom(100);
          dialog.current?.showModal();
          dialog.current?.querySelector(".viewer-body")?.scrollTo(0, 0);
        }}>
        <Expand size={21} />
      </button>
      <dialog ref={dialog} className="preview" aria-label={entry.title} onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}>
        <div className="viewer">
          <div className="viewer-tools">
            <strong>{entry.title}</strong>
            <div>
              <button className="icon-button" disabled={zoom <= 75} title="缩小" aria-label="缩小" onClick={() => setZoom(zoom - 25)}><ZoomOut size={19} /></button>
              <output>{zoom}%</output>
              <button className="icon-button" disabled={zoom >= 400} title="放大" aria-label="放大" onClick={() => setZoom(zoom + 25)}><ZoomIn size={19} /></button>
              <a className="icon-button" href={entry.cover} target="_blank" rel="noreferrer" title="打开原图" aria-label="打开原图"><ArrowUpRight size={20} /></a>
              <button className="icon-button" onClick={() => dialog.current?.close()} title="关闭" aria-label="关闭"><X size={20} /></button>
            </div>
          </div>
          <div className="viewer-body">
            <Image src={entry.cover} alt={entry.title} width={1536} height={1024} unoptimized style={{ width: `${zoom}%` }} />
          </div>
        </div>
      </dialog>
    </>
  );
}

function WorkAction({ entry }: { entry: Entry }) {
  if (entry.category === "研究") return <Preview entry={entry} />;
  if (entry.href.startsWith("/")) {
    const verb = entry.category === "文章" ? "阅读" : "打开";
    return <Link className="work-action" aria-label={`${verb}${entry.title}`} href={entry.href} prefetch={false}><ArrowRight size={22} /></Link>;
  }
  return (
    <a className="work-action" aria-label={`打开${entry.title}（新窗口）`} href={entry.href} target="_blank" rel="noreferrer">
      <ArrowUpRight size={22} />
    </a>
  );
}

export function WorkGrid({ entries, catalog = false }: { entries: Entry[]; catalog?: boolean }) {
  const Title = catalog ? "h2" : "h3";
  return (
    <div className={catalog ? "work-grid catalog-grid" : "work-grid"}>
      {entries.map(entry => (
        <article className="work-item" key={entry.href ?? entry.cover}>
          <div className="cover" data-kind={entry.category}>
            <Image src={entry.cover} alt="" fill sizes="(max-width: 620px) 90vw, (max-width: 1254px) 44vw, 536px" />
          </div>
          <div className="work-meta">{entry.category}<span>{entry.topic}</span></div>
          <Title>{entry.title}</Title>
          <p>{entry.summary}</p>
          <WorkAction entry={entry} />
        </article>
      ))}
    </div>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Expand, X, ZoomIn, ZoomOut } from "lucide-react";
import type { Entry } from "@/content/work";

function Preview({ entry, english }: { entry: Extract<Entry, { category: "研究" }>; english: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = useState(100);
  const view = english ? "View research" : "查看研究一页纸";
  const smaller = english ? "Zoom out" : "缩小";
  const larger = english ? "Zoom in" : "放大";
  const original = english ? "Open original" : "打开原图";
  const close = english ? "Close" : "关闭";
  return (
    <>
      <button type="button" className="work-action" aria-haspopup="dialog" title={view} aria-label={`${view}: ${entry.title}`}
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
              <button className="icon-button" disabled={zoom <= 75} title={smaller} aria-label={smaller} onClick={() => setZoom(zoom - 25)}><ZoomOut size={19} /></button>
              <output>{zoom}%</output>
              <button className="icon-button" disabled={zoom >= 400} title={larger} aria-label={larger} onClick={() => setZoom(zoom + 25)}><ZoomIn size={19} /></button>
              <a className="icon-button" href={entry.cover} target="_blank" rel="noreferrer" title={original} aria-label={original}><ArrowUpRight size={20} /></a>
              <button className="icon-button" onClick={() => dialog.current?.close()} title={close} aria-label={close}><X size={20} /></button>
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

function WorkAction({ entry, english }: { entry: Entry; english: boolean }) {
  if (entry.category === "研究") return <Preview entry={entry} english={english} />;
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

export function WorkGrid({ entries, catalog = false, english = false }: { entries: Entry[]; catalog?: boolean; english?: boolean }) {
  const Title = catalog ? "h2" : "h3";
  return (
    <div className={catalog ? "work-grid catalog-grid" : "work-grid"}>
      {entries.map(entry => (
        <article className="work-item" key={entry.href ?? entry.cover}>
          <div className="cover" data-kind={entry.category}>
            <Image src={entry.cover} alt="" fill sizes="(max-width: 620px) 90vw, (max-width: 1254px) 44vw, 536px" />
          </div>
          <div className="work-meta">{english && entry.category === "研究" ? "Research" : entry.category}<span>{entry.topic}</span></div>
          <Title>{entry.title}</Title>
          <p>{entry.summary}</p>
          <WorkAction entry={entry} english={english} />
        </article>
      ))}
    </div>
  );
}

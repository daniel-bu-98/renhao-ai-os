"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { BookOpen, BriefcaseBusiness, Check, ChevronRight, CircleUserRound, EyeOff, FlaskConical, LayoutGrid, PanelLeft, X } from "lucide-react";
import type { NavLink, Section } from "@/config/navigation";
import { read, subscribe, write } from "@/lib/browser-storage";
import styles from "./surface.module.css";

const icons = { person: CircleUserRound, work: BriefcaseBusiness, apps: LayoutGrid, writing: BookOpen, lab: FlaskConical };
const key = "section-directory:v1";

// Only the personal page supplies a directory. Never put it in shared URLs or persistent settings.
const readDirectory = () => read("sessionStorage", key);

function parseDirectory(value: string | null): Section[] {
  if (!value) return [];
  try {
    const entries = JSON.parse(value);
    if (Array.isArray(entries) && entries.every(entry => entry && typeof entry.label === "string"
      && typeof entry.href === "string" && /^\/[a-z0-9-]+$/.test(entry.href)
      && typeof entry.icon === "string" && Object.hasOwn(icons, entry.icon))) {
      return entries;
    }
  } catch { /* Fall back to this section's public links. */ }
  return [];
}

export type DrawerProps = {
  section: Section;
  directory?: readonly Section[];
  shortcuts?: readonly NavLink[];
};

export default function ModuleDrawer({ section, directory, shortcuts = [] }: DrawerProps) {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const stored = useSyncExternalStore(subscribe, readDirectory, () => null);
  const modules = directory ?? parseDirectory(stored);
  const available = !!(modules.length || shortcuts.length);

  useEffect(() => {
    if (directory) write("sessionStorage", key, JSON.stringify(directory));
  }, [directory]);

  useEffect(() => {
    if (!available) return;
    function onKey(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k" || event.repeat || event.altKey) return;
      if (document.querySelector("dialog[open]") && !dialog.current?.open) return;
      event.preventDefault();
      if (dialog.current?.open) dialog.current.close();
      else trigger.current?.click();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [available]);

  if (!available) return null;
  const close = () => dialog.current?.close();
  return (
    <>
      <button ref={trigger} className={styles.trigger} aria-label="打开侧边栏" title="打开侧边栏"
        aria-haspopup="dialog" aria-controls="module-drawer" aria-keyshortcuts="Meta+k Control+k" aria-expanded={open}
        onClick={() => { dialog.current?.showModal(); setOpen(true); }}>
        <PanelLeft />
      </button>
      <dialog className={styles.drawer} id="module-drawer" ref={dialog} aria-label="侧边栏"
        onClose={() => setOpen(false)} onClick={event => { if (event.target === event.currentTarget) close(); }}>
        <div className={styles.panel}>
          <div className={styles.panelTitle}>
            <strong>{modules.length ? "我的空间" : "导航"}</strong>
            <button onClick={close} aria-label="关闭侧边栏" title="关闭侧边栏"><X /></button>
          </div>
          <nav aria-label="切换模块">
            {(modules.length ? modules : [section]).map(({ href, label, icon }) => {
              const Icon = icons[icon];
              const selected = section.href === href;
              return (
                <Link key={href} href={path === href ? "#top" : href} prefetch={false}
                  onClick={close} aria-current={selected ? (path === href ? "page" : "true") : undefined}>
                  <Icon size={20} />{label}{selected && <Check size={17} />}
                </Link>
              );
            })}
          </nav>
          {shortcuts.length > 0 && (
            <nav className={styles.shortcuts} aria-label="快捷访问">
              <h2>{shortcuts[0].href.startsWith("#") ? "本页目录" : "快捷访问"}</h2>
              {shortcuts.map(({ href, label }) => href.startsWith("#") ? (
                <a key={href} href={href} onClick={close}>{label}<ChevronRight size={16} /></a>
              ) : (
                <Link key={href} href={href} prefetch={false} onClick={close} aria-current={path === href ? "page" : undefined}>
                  {label}<ChevronRight size={16} />
                </Link>
              ))}
            </nav>
          )}
          {!directory && modules.length > 0 && (
            <button className={styles.forget} onClick={() => { close(); write("sessionStorage", key, null); }}>
              <EyeOff size={17} />隐藏跨页入口
            </button>
          )}
        </div>
      </dialog>
    </>
  );
}

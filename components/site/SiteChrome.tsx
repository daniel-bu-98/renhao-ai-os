"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Check, Copy, Menu, X } from "lucide-react";
import type { NavLink } from "@/config/navigation";

export function SiteHeader({ links }: { links: readonly NavLink[] }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }} onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        document.getElementById("menu-trigger")?.focus();
      }
    }}>
      <div className="wrap header-inner">
        <a className="brand" href="#top" aria-label="BU Renhao，回到顶部" onClick={() => setOpen(false)}>
          <span className="mark" aria-hidden="true"><i /></span>BU Renhao
        </a>
        <button className="menu-trigger icon-button" id="menu-trigger" aria-label={open ? "关闭导航" : "打开导航"}
          aria-controls="navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <nav id="navigation" className={open ? "navigation open" : "navigation"} aria-label="主导航">
          {links.map(({ href, label }) => href.startsWith("#") ? (
            <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
          ) : (
            <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>
          ))}
        </nav>
        <a className="contact-link" href="#contact" onClick={() => setOpen(false)}>联系我 <ArrowUpRight size={16} /></a>
      </div>
    </header>
  );
}

export function Wechat({ wechat }: { wechat: string }) {
  const [copy, setCopy] = useState("");
  async function copyWechat() {
    try {
      await navigator.clipboard.writeText(wechat);
      setCopy("已复制");
    } catch {
      setCopy("请手动复制");
    }
    window.setTimeout(() => setCopy(""), 2400);
  }
  return (
    <span className="wechat"><a href="weixin://">微信 · {wechat}</a>
      <button onClick={copyWechat} title="复制微信号" aria-label="复制微信号">
        {copy === "已复制" ? <Check size={16} /> : <Copy size={16} />}
      </button>
      <span role="status">{copy}</span>
    </span>
  );
}

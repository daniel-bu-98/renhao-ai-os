"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUp, ArrowUpRight, Check, Copy, Menu, X } from "lucide-react";
import type { NavLink } from "@/config/navigation";

export function SiteHeader({ links }: { links: NavLink[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const current = links.find(({ href, related }) =>
    href === path || path.startsWith(`${href}/`) || related?.includes(path)
  );
  const home = path === "/" ? "#top" : "/";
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
        <Link className="brand" href={home} aria-label="BU Renhao，返回首页" onClick={() => setOpen(false)}>
          <span className="mark" aria-hidden="true"><i /></span>BU Renhao
        </Link>
        <button className="menu-trigger icon-button" id="menu-trigger" aria-label={open ? "关闭导航" : "打开导航"}
          aria-controls="navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <nav id="navigation" className={open ? "navigation open" : "navigation"} aria-label="主导航">
          {links.map(({ href, label }) => (
            <Link key={href} href={href === "/" ? home : href} aria-current={current?.href === href ? "page" : undefined} onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
        </nav>
        <Link className="contact-link" href="/#contact" onClick={() => setOpen(false)}>联系我 <ArrowUpRight size={16} /></Link>
      </div>
    </header>
  );
}

function Contact() {
  const [copy, setCopy] = useState("");
  const wechat = "Joey_98_";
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
    <div className="contact-row" id="contact">
      <div>
        <h2>联系我</h2>
        <a className="address" href="mailto:burenhao@gmail.com">burenhao@gmail.com <ArrowUpRight /></a>
      </div>
      <div className="networks">
        <a href="https://github.com/daniel-bu-98" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={16} /></a>
        <a href="https://www.feishu.cn/invitation/page/add_contact/?token=290hf233-b8d8-4275-97e8-d810b4084f0d&unique_id=aEyt6_MsojUxZK0GcxT_og==" target="_blank" rel="noreferrer">飞书 <ArrowUpRight size={16} /></a>
        <span className="wechat"><a href="weixin://">微信 · {wechat}</a>
          <button onClick={copyWechat} title="复制微信号" aria-label="复制微信号">
            {copy === "已复制" ? <Check size={16} /> : <Copy size={16} />}
          </button>
          <span role="status">{copy}</span>
        </span>
      </div>
    </div>
  );
}

export function SiteFooter() {
  const home = usePathname() === "/";
  return (
    <footer className="site-footer">
      <div className="wrap">
        {home && <Contact />}
        <div className="colophon">
          <span>© BU Renhao</span>
          <a href="#top">回到顶部 <ArrowUp size={16} /></a>
        </div>
      </div>
    </footer>
  );
}

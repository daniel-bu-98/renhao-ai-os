"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { useEnglish } from "./language";

export function ContactDetails() {
  const english = useEnglish();
  const wechat = "Joey_98_";
  const copyLabel = english ? "Copy WeChat ID" : "复制微信号";
  const [copy, setCopy] = useState<"done" | "manual" | null>(null);
  async function copyWechat() {
    try {
      await navigator.clipboard.writeText(wechat);
      setCopy("done");
    } catch {
      setCopy("manual");
    }
    window.setTimeout(() => setCopy(null), 2400);
  }
  return (
    <main className="wrap contact-page">
      <h1>{english ? "Contact" : "联系"}<span>.</span></h1>
      <a className="address" href="mailto:burenhao@gmail.com">burenhao@gmail.com <ArrowUpRight /></a>
      <div className="networks">
        <a href="https://github.com/daniel-bu-98" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={16} /></a>
        <a href="https://www.feishu.cn/invitation/page/add_contact/?token=290hf233-b8d8-4275-97e8-d810b4084f0d&unique_id=aEyt6_MsojUxZK0GcxT_og==" target="_blank" rel="noreferrer">{english ? "Feishu" : "飞书"} <ArrowUpRight size={16} /></a>
        <span className="wechat"><a href="weixin://">{english ? "WeChat" : "微信"} · {wechat}</a>
          <button onClick={copyWechat} title={copyLabel} aria-label={copyLabel}>
            {copy === "done" ? <Check size={16} /> : <Copy size={16} />}
          </button>
          <span role="status">{copy === "done" && (english ? "Copied" : "已复制")}{copy === "manual" && (english ? "Copy manually" : "请手动复制")}</span>
        </span>
      </div>
    </main>
  );
}

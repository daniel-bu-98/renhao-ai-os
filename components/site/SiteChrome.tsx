"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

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

import { ArrowUp, ChevronDown } from "lucide-react";
import Surface from "@/components/site/Surface";
import { lab } from "@/config/navigation";
import { siteMetadata } from "@/config/site";
import { Emblem, GrowingTree } from "./grove/Scene";
import s from "./grove/grove.module.css";

export const metadata = siteMetadata("/lab", "自进化工作室｜Self-Evolving Product Studio",
  "一场关于递归自我改进（RSI）的产品实验。我把握方向与审美，让 AI 自主探索、验证和迭代产品。", { unlisted: true });

export default function LabPage() {
  return (
    <Surface section={lab} brand={lab.label} actions={<span className={s.byline}>BU Renhao</span>}
      shortcuts={[
        { href: "#growth", label: "工作室理念" },
        { href: "#rsi", label: "递归自我改进" },
      ]}>
      <main className={s.page}>
        <section className={s.identity} aria-labelledby="studio-title">
          <div className={s.title}>
            <Emblem />
            <h1 id="studio-title" lang="en">Self-Evolving <span>Product Studio.</span></h1>
            <p>我把握方向与审美，<span>让 AI 自主迭代产品。</span></p>
          </div>
          <a className={s.down} href="#growth" title="工作室理念" aria-label="工作室理念"><ChevronDown /></a>
        </section>
        <GrowingTree />
        <section className={s.ending} id="rsi" aria-labelledby="rsi-title">
          <p lang="en">RSI · Recursive Self-Improvement</p>
          <h2 id="rsi-title">让每一次创造，<span>改变下一次创造的方式。</span></h2>
        </section>
        <footer>
          <span>Self-Evolving Product Studio</span>
          <a href="#top" title="回到顶部" aria-label="回到顶部"><ArrowUp size={19} /></a>
        </footer>
      </main>
    </Surface>
  );
}

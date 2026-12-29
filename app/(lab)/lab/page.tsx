import { ArrowUp, ChevronDown } from "lucide-react";
import Surface from "@/components/site/Surface";
import { lab } from "@/config/navigation";
import { siteMetadata } from "@/config/site";
import { Emblem, GrowingTree } from "./grove/Scene";
import s from "./grove/grove.module.css";

export const metadata = siteMetadata("/lab", "自进化工作室｜Self-Evolving Product Studio",
  "让每一次创造，改变下一次创造的方式。从学习工具开始，和 AI 一起做产品。", { unlisted: true });

export default function LabPage() {
  return (
    <Surface section={lab} brand={lab.label} actions={<span className={s.byline}>BU Renhao</span>}
      shortcuts={[{ href: "#growth", label: "工作室理念" }]}>
      <main className={s.page}>
        <section className={s.identity} aria-labelledby="studio-title">
          <div className={s.title}>
            <Emblem />
            <h1 id="studio-title">Self-Evolving <span>Product Studio.</span></h1>
            <p>让每一次创造，改变下一次创造的方式。</p>
          </div>
          <a className={s.down} href="#growth" title="工作室理念" aria-label="工作室理念"><ChevronDown /></a>
        </section>
        <GrowingTree />
        <footer>
          <span>Self-Evolving Product Studio</span>
          <a href="#top" title="回到顶部" aria-label="回到顶部"><ArrowUp size={19} /></a>
        </footer>
      </main>
    </Surface>
  );
}

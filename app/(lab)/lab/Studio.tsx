"use client";

import { ArrowUp, ChevronDown } from "lucide-react";
import Surface from "@/components/site/Surface";
import { useEnglish } from "@/components/site/language";
import type { Section } from "@/config/navigation";
import { Emblem, GrowingTree } from "./grove/Scene";
import s from "./grove/grove.module.css";

export default function Studio({ section }: { section: Section }) {
  const english = useEnglish();
  const brand = english ? "Studio" : section.label;
  const growth = english ? "Creative process" : "创作过程";
  const back = english ? "Back to top" : "回到顶部";
  return (
    <Surface section={{ ...section, label: brand }} bilingual brand={brand} actions={<span className={s.byline}>Renhao Bu</span>}
      shortcuts={[
        { href: "#growth", label: growth },
        { href: "#rsi", label: english ? "Recursive Self-Improvement" : "递归自我改进" },
      ]}>
      <main className={s.page}>
        <section className={s.identity} aria-labelledby="studio-title">
          <div className={s.title}>
            <Emblem />
            <h1 id="studio-title">{english ? "Can creation " : "创造本身，"}<span>{english ? "itself evolve?" : "能否进化？"}</span></h1>
            <p>{english ? "Intelligence explores. " : "智能探索，"}<span>{english ? "Taste decides." : "审美取舍。"}</span></p>
          </div>
          <a className={s.down} href="#growth" title={growth} aria-label={growth}><ChevronDown /></a>
        </section>
        <GrowingTree english={english} />
        <section className={s.ending} id="rsi" aria-labelledby="rsi-title">
          <p lang="en">RSI · Recursive Self-Improvement</p>
          <h2 id="rsi-title">{english ? "What we make " : "让每一次创造，"}<span>{english ? "changes how we create." : "改变下一次创造的方式。"}</span></h2>
        </section>
        <footer>
          <span>Self-Evolving Product Studio</span>
          <a href="#top" title={back} aria-label={back}><ArrowUp size={19} /></a>
        </footer>
      </main>
    </Surface>
  );
}

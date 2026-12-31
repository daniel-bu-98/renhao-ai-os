"use client";

import { ArrowUpRight, PanelsTopLeft, Shapes } from "lucide-react";
import Surface from "@/components/site/Surface";
import { useEnglish } from "@/components/site/language";
import type { Section } from "@/config/navigation";
import { demos } from "@/content/demos";
import "@/components/site/site.css";
import styles from "./others.module.css";

export default function DemoIndex({ section }: { section: Section }) {
  const en = useEnglish();
  const current = { ...section, label: en ? "Others" : section.label };
  return (
    <Surface section={current} bilingual brand={<><Shapes size={24} />{current.label}</>}>
      <div className="site-shell">
        <main className="wrap catalog">
          <h1>{en ? "Demos" : "临时演示"}</h1>
          {demos.length === 0 ? (
            <div className="empty-state">
              <div className={styles.stack} aria-hidden="true"><PanelsTopLeft size={60} strokeWidth={1.25} /></div>
              <p>{en ? "No public demos yet." : "暂无公开演示。"}</p>
            </div>
          ) : (
            <ul className={styles.list}>
              {demos.map(({ href, title, english }) => (
                <li key={href}>
                  <a href={href}>
                    <span>{en && english ? english : title}</span>
                    <ArrowUpRight aria-hidden="true" size={20} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </main>
      </div>
    </Surface>
  );
}

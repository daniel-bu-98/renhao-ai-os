import { readFileSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import MarkdownIt from "markdown-it";
import { dataEngine } from "@/content/work";
import { siteMetadata } from "@/config/site";
import type { NavLink } from "@/config/navigation";
import { Publication } from "@/components/site/SiteFrame";

export const metadata = siteMetadata(dataEngine.href, `${dataEngine.title}｜Writing`, dataEngine.summary, { image: dataEngine.cover });

export default function DataOperation() {
  const source = readFileSync(join(process.cwd(), "content/articles/ai-data-engine.md"), "utf8");
  const md = new MarkdownIt({ html: false });
  const tokens = md.parse(source, {});
  const sections: (NavLink & { start: number })[] = [];
  tokens.forEach((token, index) => {
    if (token.type === "heading_open" && token.tag === "h2" && token.level === 0) {
      const id = `chapter-${sections.length + 1}`;
      token.attrSet("id", id);
      sections.push({ href: `#${id}`, label: tokens[index + 1].content, start: index });
    }
  });
  md.renderer.rules.table_open = () => '<div class="table-scroll"><table>';
  md.renderer.rules.table_close = () => '</table></div>';
  // Keep the full text in the HTML, but give the browser chapter-sized layout boundaries.
  const render = (part: typeof tokens) => md.renderer.render(part, md.options, {});
  const article = render(tokens.slice(0, sections[0]?.start)) + sections.map(({ start }, index) => {
    const chapter = tokens.slice(start, sections[index + 1]?.start);
    const paragraphs = chapter.filter(t => t.type === "paragraph_open").length;
    return `<section style="--paragraphs:${paragraphs}">${render(chapter)}</section>`;
  }).join("");
  return (
    <Publication section="blog" chapters={sections}>
      <main className="wrap reading">
        <header>
          <Link href="/blog" prefetch={false} className="text-link"><ArrowLeft size={16} /> 全部创作</Link>
          <h1>{dataEngine.title}</h1>
          <p>BU Renhao <span> / </span> {dataEngine.topic}</p>
        </header>
        <div className="reading-grid">
          <nav aria-label="文章目录" className="chapter-links">
            {sections.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
            <a href="https://github.com/daniel-bu-98/AI-Data-Engine/blob/main/3.Data%20Operation.md" target="_blank" rel="noreferrer">原文 <ArrowUpRight size={15} /></a>
          </nav>
          <article className="prose" dangerouslySetInnerHTML={{ __html: article }} />
        </div>
        <Link href="/blog" prefetch={false} className="text-link"><ArrowLeft size={16} /> 返回创作目录</Link>
      </main>
    </Publication>
  );
}

import { readFileSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import MarkdownIt from "markdown-it";
import { dataEngine } from "@/content/work";
import { siteMetadata } from "@/config/site";
import { Publication } from "@/components/site/SiteFrame";

export const metadata = siteMetadata(dataEngine.href, `${dataEngine.title}｜Writing`, dataEngine.summary, { image: dataEngine.cover });

export default function DataOperation() {
  const source = readFileSync(join(process.cwd(), "content/articles/ai-data-engine.md"), "utf8");
  const md = new MarkdownIt({ html: false });
  const tokens = md.parse(source, {});
  const sections: { id: string; title: string }[] = [];
  tokens.forEach((token, index) => {
    if (token.type === "heading_open" && token.tag === "h2") {
      const id = `chapter-${sections.length + 1}`;
      token.attrSet("id", id);
      sections.push({ id, title: tokens[index + 1].content });
    }
  });
  md.renderer.rules.table_open = () => '<div class="table-scroll"><table>';
  md.renderer.rules.table_close = () => '</table></div>';
  return (
    <Publication section="blog">
      <main className="wrap reading">
        <header>
          <Link href="/blog" className="text-link"><ArrowLeft size={16} /> 全部创作</Link>
          <h1>{dataEngine.title}</h1>
          <p>BU Renhao <span> / </span> {dataEngine.topic}</p>
        </header>
        <div className="reading-grid">
          <nav aria-label="文章目录" className="chapter-links">
            {sections.map(section => <a key={section.id} href={`#${section.id}`}>{section.title}</a>)}
            <a href="https://github.com/daniel-bu-98/AI-Data-Engine/blob/main/3.Data%20Operation.md" target="_blank" rel="noreferrer">原文 <ArrowUpRight size={15} /></a>
          </nav>
          <article className="prose" dangerouslySetInnerHTML={{ __html: md.renderer.render(tokens, md.options, {}) }} />
        </div>
        <Link href="/blog" className="text-link"><ArrowLeft size={16} /> 返回创作目录</Link>
      </main>
    </Publication>
  );
}

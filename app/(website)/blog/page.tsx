import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WorkGrid } from "@/components/site/Work";
import { siteMetadata } from "@/config/site";
import { articles, research } from "@/content/work";

export const metadata = siteMetadata("/blog", "创作｜BU Renhao", "关于 AI 数据运营、地图与自动驾驶的文章和研究一页纸。");

export default function WritingPage() {
  return (
    <main className="wrap catalog">
      <h1>创作</h1>
      {articles.map(article => (
        <Link key={article.href} href={article.href} className="story">
          <div className="cover" data-kind="文章">
            <Image src={article.cover} alt="" fill sizes="(max-width: 800px) 100vw, 45vw" />
          </div>
          <div>
            <div className="work-meta">文章<span>{article.topic}</span></div>
            <h2>{article.title}</h2>
            <p>{article.summary}</p>
            <span className="text-link">阅读全文 <ArrowRight size={18} /></span>
          </div>
        </Link>
      ))}
      {research.length > 0 && (
        <section className="collection" id="research" aria-labelledby="research-title">
          <div className="collection-heading"><h2 id="research-title">研究一页纸</h2></div>
          <WorkGrid entries={research} />
        </section>
      )}
    </main>
  );
}

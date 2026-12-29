import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Publication } from "@/components/site/SiteFrame";
import { siteMetadata } from "@/config/site";
import { articles } from "@/content/work";

export const metadata = siteMetadata("/blog", "个人创作｜Writing", "技术文章与实践笔记。", { image: articles[0]?.cover });

export default function WritingPage() {
  return (
    <Publication section="blog">
      <main className="wrap catalog">
        <h1>个人创作</h1>
        {articles.map(article => (
          <Link key={article.href} href={article.href} prefetch={false} className="story">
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
      </main>
    </Publication>
  );
}

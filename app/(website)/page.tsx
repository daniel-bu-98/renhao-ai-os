import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { siteMetadata } from "@/config/site";
import { sections } from "@/config/navigation";
import { featured } from "@/content/work";
import { WorkGrid } from "@/components/site/Work";
import Terrain from "./Terrain";

export const metadata = siteMetadata(
  "/", "BU Renhao｜个人空间", "卜仁豪的个人空间。分享从地图到自动驾驶的经历、AI 数据实践、文章与工具。",
);

export default function Home() {
  return (
    <main>
      <section className="hero" aria-labelledby="name">
        <Terrain />
        <div className="wrap intro">
          <div className="hello">
            <Image src="/profile/bu-renhao.jpg" width={52} height={52} alt="" priority />
            你好，我是
          </div>
          <h1 id="name">BU Renhao<span>.</span></h1>
          <p>从地图到自动驾驶，我用数据让车看懂道路。</p>
          <p>这里记录我的思考、研究和做过的工具。</p>
          <div className="hero-actions">
            <a className="primary-link" href="#work">浏览精选 <ArrowDown size={18} /></a>
            <Link className="text-link" href="/career">关于我 <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>
      <section className="collection wrap" id="work" aria-labelledby="featured-title">
        <div className="collection-heading">
          <h2 id="featured-title">精选内容</h2>
          <div className="section-nav">
            {sections.map(item => (
              <Link key={item.href} href={item.href}>{item.label} <ArrowRight size={16} /></Link>
            ))}
          </div>
        </div>
        <WorkGrid entries={featured} />
      </section>
    </main>
  );
}

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, BookOpen, BriefcaseBusiness, Camera, FlaskConical, LayoutGrid } from "lucide-react";
import PersonalFrame from "@/components/site/PersonalFrame";
import { siteMetadata } from "@/config/site";
import { spaces } from "@/config/navigation";
import Terrain from "./Terrain";

export const metadata = siteMetadata(
  "/me", "卜仁豪 BU Renhao｜个人空间", "我的产品、创作与生活。",
  { icon: "/personal.svg", image: "/profile/bu-renhao.jpg", unlisted: true },
);

const icons = { "/career": BriefcaseBusiness, "/apps": LayoutGrid, "/blog": BookOpen, "/lab": FlaskConical };

export default function PersonalPage() {
  return (
    <PersonalFrame section="me">
      <main>
        <section className="hero" aria-labelledby="name">
          <Terrain />
          <div className="wrap intro">
            <div className="hello">
              <Image src="/profile/bu-renhao.jpg" width={52} height={52} alt="" priority />
              你好，我是卜仁豪。
            </div>
            <h1 id="name">BU Renhao<span>.</span></h1>
            <p>我对技术保持好奇，也喜欢把想法做成产品。</p>
            <p>这里记录我的思考、创作与生活。</p>
            <div className="hero-actions">
              <a className="primary-link" href="#spaces">探索我的空间 <ArrowDown size={18} /></a>
            </div>
          </div>
        </section>
        <nav className="wrap spaces" id="spaces" aria-label="我的空间">
          {spaces.map(({ href, label, english }) => {
            const Icon = icons[href];
            return (
              <Link key={href} href={href} prefetch={false}>
                <Icon size={24} /><strong>{label}</strong><span>{english}</span><ArrowUpRight size={18} />
              </Link>
            );
          })}
          <div><Camera size={24} /><strong>生活与兴趣</strong><span>筹备中</span></div>
        </nav>
      </main>
    </PersonalFrame>
  );
}

import Image from "next/image";
import PersonalFrame from "@/components/site/PersonalFrame";
import { WorkGrid } from "@/components/site/Work";
import { siteMetadata } from "@/config/site";
import { competencies, education, recognitions, workExperience } from "@/content/history";
import { research } from "@/content/work";

export const metadata = siteMetadata(
  "/career", "卜仁豪｜自动驾驶数据闭环与端到端模型迭代",
  "卜仁豪的职业经历：从地图数据生产、全球化交付到一段式端到端与纯视觉自动驾驶模型的训练迭代。",
  { icon: "/personal.svg", image: "/opengraph-image.png", unlisted: true },
);

export default function CareerPage() {
  return (
    <PersonalFrame section="career">
      <main className="wrap career" id="career">
        <header className="bio" id="about">
          <Image src="/profile/bu-renhao.jpg" alt="卜仁豪" width={132} height={132} priority />
          <div>
            <h1>卜仁豪 <span>BU Renhao</span></h1>
            <strong>自动驾驶数据闭环与端到端模型迭代</strong>
            <p>我从地图数据生产起步，做过百万级训练样本交付，也带过跨国数据项目。现在，我在元戎启行负责一段式端到端与纯视觉模型的训练迭代，把路测中发现的问题转化为下一轮训练的数据策略。</p>
          </div>
        </header>
        <section id="competencies" className="career-section">
          <h2>核心能力</h2>
          <div className="skills">
            {competencies.map(({ title, description, icon: Icon }) => (
              <div key={title}><Icon aria-hidden size={24} /><h3>{title}</h3><p>{description}</p></div>
            ))}
          </div>
        </section>
        <section id="experience" className="career-section">
          <h2>精选工作经历</h2>
          {workExperience.map(item => (
            <article key={item.company} className="experience">
              <time>{item.time}</time>
              <div>
                <h3>{item.company}</h3>
                <p>{item.role}</p>
                <ul>{item.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ul>
              </div>
            </article>
          ))}
        </section>
        <section className="career-section" id="projects">
          <h2>代表研究</h2>
          <WorkGrid entries={research} />
        </section>
        <section id="education" className="career-section">
          <h2>教育背景</h2>
          <div className="pair">
            {education.map(item => (
              <div key={item.name}><time>{item.time}</time><h3>{item.name}</h3><p>{item.role}</p></div>
            ))}
          </div>
        </section>
        <section id="recognition" className="career-section">
          <h2>奖项与认可</h2>
          <div className="pair awards">
            {recognitions.map(item => (
              <div className="award" key={item.name}>
                <div><h3>{item.name}</h3><p>{item.organization}</p></div><time>{item.year}</time>
              </div>
            ))}
          </div>
        </section>
      </main>
    </PersonalFrame>
  );
}

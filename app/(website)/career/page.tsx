import Image from "next/image";
import { certificates, competencies, education, journey, recognitions, workExperience } from "@/content/history";
import { careerWork } from "@/content/work";
import { siteMetadata } from "@/config/site";
import { FilteredWork } from "@/components/site/Work";

export const metadata = siteMetadata(
  "/career", "关于我 · 职业经历｜BU Renhao",
  "BU Renhao 的 AI 数据与自动驾驶职业经历，涵盖核心能力、职业时间线、工作经历、教育背景、项目与研究及奖项认证。",
);

export default function CareerPage() {
  return (
    <main className="wrap career">
      <header className="bio" id="about">
        <Image src="/profile/bu-renhao.jpg" alt="BU Renhao" width={132} height={132} priority />
        <div>
          <h1>职业经历</h1>
          <p>我是 BU Renhao，现任元戎启行端到端数据经理。从导航地图到自动驾驶，我的工作围绕数据生产、交付和运营平台建设展开。</p>
        </div>
      </header>
      <nav className="section-links" aria-label="职业页目录">
        <a href="#career">职业路径</a><a href="#experience">工作经历</a><a href="#competencies">核心能力</a>
        <a href="#education">教育背景</a><a href="#projects">项目与研究</a><a href="#recognition">奖项与认证</a>
      </nav>
      <section id="career" className="career-section">
        <h2>职业路径</h2>
        <ol className="journey">
          {journey.map(item => (
            <li key={item.name}><time>{item.time}</time><h3>{item.name}</h3><p>{item.role}</p></li>
          ))}
        </ol>
      </section>
      <section id="experience" className="career-section">
        <h2>工作经历</h2>
        {workExperience.map(item => (
          <article key={item.company} className="experience">
            <time>{item.time}</time>
            <div>
              <h3>{item.company}</h3>
              <p>{item.role}</p>
              {item.bullets.length > 0 && <ul>{item.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ul>}
            </div>
          </article>
        ))}
      </section>
      <section id="competencies" className="career-section">
        <h2>核心能力</h2>
        <div className="skills">
          {competencies.map(item => <div key={item.icon}><h3>{item.title}</h3><p>{item.description}</p></div>)}
        </div>
      </section>
      <section id="education" className="career-section">
        <h2>教育背景</h2>
        <div className="pair">
          {education.map(item => <div key={item.name}><time>{item.time}</time><h3>{item.name}</h3><p>{item.role}</p></div>)}
        </div>
      </section>
      <section className="collection" id="projects" aria-labelledby="projects-title">
        <FilteredWork entries={careerWork} />
      </section>
      <section className="career-section" id="recognition">
        <h2>奖项与认证</h2>
        <div className="pair">
          {[{ title: "奖项与认可", items: recognitions }, { title: "专业认证", items: certificates }].map(group => (
            <section key={group.title}>
              <h3>{group.title}</h3>
              {group.items.map(item => <div className="award" key={item.name}><div><strong>{item.name}</strong><p>{item.organization}</p></div><time>{item.year}</time></div>)}
            </section>
          ))}
        </div>
      </section>
    </main>
  );
}

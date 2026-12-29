"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronDown, Mail } from "lucide-react";
import { useEnglish } from "@/components/site/language";
import { SiteFrame } from "@/components/site/SiteFrame";
import Surface from "@/components/site/Surface";
import { WorkGrid } from "@/components/site/Work";
import styles from "@/components/site/surface.module.css";
import { career, careerSections } from "@/config/navigation";
import { careerHistory } from "@/content/history";
import { dataEngine, research, researchEn } from "@/content/work";

export default function Resume() {
  const en = useEnglish();
  const { experience, projects, education, awards } = careerHistory(en);
  const sections = careerSections.map(({ href, label, english }) => ({ href, label: en ? english : label }));
  const contact = en ? "Contact" : "联系";
  const actions = (
    <>
      <nav className={styles.chapters} aria-label={en ? "On this page" : "职业页目录"}>
        {sections.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
      </nav>
      <a className={styles.contact} href="#contact" title={contact} aria-label={contact}><Mail size={18} /><span>{contact}</span></a>
    </>
  );
  const workContact = (
    <div className="contact-row" id="contact">
      <div>
        <h2>{en ? "Get in touch" : "职业联系"}</h2>
        <a className="address" href="mailto:burenhao@gmail.com">burenhao@gmail.com<ArrowUpRight /></a>
      </div>
    </div>
  );
  const section = { ...career, label: en ? "Work" : career.label };
  const brand = <><Image src="/personal.svg" alt="" width={26} height={26} />{section.label}</>;
  return (
    <Surface section={section} bilingual shortcuts={sections} actions={actions} brand={brand}>
      <SiteFrame name="Renhao Bu" contact={workContact} backLabel={en ? "Back to top" : "回到顶部"}>
        <main className="wrap career" id="career">
          <header className="bio" id="about">
            <div id="competencies">
              <h1>{en ? "Renhao Bu" : "卜仁豪"} <span>{en ? "卜仁豪" : "Renhao Bu"}</span></h1>
              <strong>{en ? "Data & model iteration for autonomous driving" : "自动驾驶数据闭环与端到端模型迭代"}</strong>
              <p>{en
                ? "At DeepRoute.ai, I turn problems observed on the road into training data strategies and test what changes behind the wheel. Previously, I worked on mapping, perception data and global data delivery at Tencent, Li Auto and Bosch."
                : "在元戎启行，我从路测中识别驾驶问题，制定训练数据策略，再回到实车上验证效果。此前在腾讯地图、理想汽车和博世，先后负责地图生产、感知训练数据和跨国项目交付。"}</p>
            </div>
            <Image src="/profile/bu-renhao.jpg" alt="" width={160} height={160} priority />
          </header>
          <section id="experience" className="career-section">
            <h2>{en ? "Experience" : "工作经历"}</h2>
            {experience.map(item => (
              <article key={item.time} className="experience">
                <time>{item.time}</time>
                <div>
                  <h3>{item.company}</h3>
                  <p>{item.role}</p>
                  <ul>{item.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ul>
                </div>
              </article>
            ))}
          </section>
          <section id="cases" className="career-section">
            <h2>{en ? "Selected projects" : "代表项目"}</h2>
            {projects.map(({ id, title, summary, details }) => (
              <details className="project" key={id}>
                <summary><span><strong>{title}</strong>{summary}</span><ChevronDown size={22} /></summary>
                {details.map(([label, text]) => <p key={label}><b>{label}</b>{text}</p>)}
              </details>
            ))}
          </section>
          <section className="career-section" id="projects">
            <h2>{en ? "Research" : "研究与写作"}</h2>
            <WorkGrid entries={en ? researchEn : research} english={en} />
            <Link href={dataEngine.href} prefetch={false} className="text-link essay">
              {en ? "AI Data Engine: Data Operations (Chinese)" : dataEngine.title}<ArrowRight size={18} />
            </Link>
          </section>
          <section id="education" className="career-section">
            <h2>{en ? "Education" : "教育背景"}</h2>
            <div className="pair">
              {education.map(item => (
                <div key={item.time}><time>{item.time}</time><h3>{item.name}</h3><p>{item.role}</p></div>
              ))}
            </div>
          </section>
          <section id="recognition" className="career-section">
            <h2>{en ? "Awards" : "奖项与认可"}</h2>
            <div className="pair awards">
              {awards.map(item => (
                <div className="award" key={item.name}>
                  <div><h3>{item.name}</h3><p>{item.organization}</p></div><time>{item.year}</time>
                </div>
              ))}
            </div>
          </section>
        </main>
      </SiteFrame>
    </Surface>
  );
}

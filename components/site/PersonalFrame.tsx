import Image from "next/image";
import { ArrowUpRight, Mail } from "lucide-react";
import { career as careerPage, careerSections, personal, spaces } from "@/config/navigation";
import { Wechat } from "./SiteChrome";
import { SiteFrame } from "./SiteFrame";
import Surface from "./Surface";
import styles from "./surface.module.css";

export default function PersonalFrame({ section, children }: { section: "me" | "career"; children: React.ReactNode }) {
  const career = section === "career";
  const actions = (
    <>
      {career && (
        <nav className={styles.chapters} aria-label="职业页目录">
          {careerSections.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
        </nav>
      )}
      <a className={styles.contact} href="#contact" title="联系我" aria-label="联系我"><Mail size={18} /><span>联系我</span></a>
    </>
  );
  const contact = (
    <div className="contact-row" id="contact">
      <div>
        <h2>{career ? "职业联系" : "联系我"}</h2>
        <a className="address" href="mailto:burenhao@gmail.com">burenhao@gmail.com<ArrowUpRight /></a>
      </div>
      {!career && (
        <div className="networks">
          <a href="https://github.com/daniel-bu-98" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={16} /></a>
          <a href="https://www.feishu.cn/invitation/page/add_contact/?token=290hf233-b8d8-4275-97e8-d810b4084f0d&unique_id=aEyt6_MsojUxZK0GcxT_og==" target="_blank" rel="noreferrer">飞书 <ArrowUpRight size={16} /></a>
          <Wechat wechat="Joey_98_" />
        </div>
      )}
    </div>
  );
  return (
    <Surface section={career ? careerPage : personal} directory={career ? undefined : [personal, ...spaces]}
      shortcuts={career ? careerSections : undefined} actions={actions}
      brand={<><Image src="/personal.svg" alt="" width={26} height={26} /> BU Renhao</>}>
      <SiteFrame name="BU Renhao" contact={contact}>{children}</SiteFrame>
    </Surface>
  );
}

import { ArrowUpRight } from "lucide-react";
import { careerSections, spaces } from "@/config/navigation";
import { SiteHeader, Wechat } from "./SiteChrome";
import { SiteFrame } from "./SiteFrame";

export default function PersonalFrame({ section, children }: { section: "me" | "career"; children: React.ReactNode }) {
  const career = section === "career";
  const header = <SiteHeader key={section} links={career ? careerSections : spaces} />;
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
  return <SiteFrame name="BU Renhao" header={header} contact={contact}>{children}</SiteFrame>;
}

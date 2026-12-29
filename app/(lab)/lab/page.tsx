import { FlaskConical } from "lucide-react";
import { Publication } from "@/components/site/SiteFrame";
import { siteMetadata } from "@/config/site";
import { WorkGrid } from "@/components/site/Work";
import { experiments } from "@/content/work";

export const metadata = siteMetadata("/lab", "实验室｜Lab", "实验与原型。", { unlisted: true });

export default function LabPage() {
  return (
    <Publication section="lab">
      <main className="wrap catalog">
        <h1>实验室</h1>
        {experiments.length ? <WorkGrid entries={experiments} catalog /> : (
          <p className="empty-state"><FlaskConical size={44} strokeWidth={1.4} />暂无公开实验。</p>
        )}
      </main>
    </Publication>
  );
}

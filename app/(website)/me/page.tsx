import PersonalFrame from "@/components/site/PersonalFrame";
import { siteMetadata } from "@/config/site";
import Introduction from "./Introduction";

export const metadata = siteMetadata(
  "/me", "Renhao Bu｜卜仁豪", "卜仁豪的个人空间。产品、实验室、职业、临时演示与联系。",
  { icon: "/personal.svg", unlisted: true },
);

export default function PersonalPage() {
  return (
    <PersonalFrame section="me">
      <Introduction />
    </PersonalFrame>
  );
}

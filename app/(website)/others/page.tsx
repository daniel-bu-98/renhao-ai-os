import { other } from "@/config/navigation";
import { siteMetadata } from "@/config/site";
import DemoIndex from "./DemoIndex";

export const metadata = siteMetadata(
  other.href, "Others｜临时演示", "临时演示网页与交互原型。", { unlisted: true },
);

export default function OthersPage() {
  return <DemoIndex section={other} />;
}

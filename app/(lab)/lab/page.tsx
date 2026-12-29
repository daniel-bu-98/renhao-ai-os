import { lab } from "@/config/navigation";
import { siteMetadata } from "@/config/site";
import Studio from "./Studio";

export const metadata = siteMetadata("/lab", "Studio｜实验室",
  "创造本身，能否进化？一场关于 AI、审美与递归自我改进的产品实验。", { unlisted: true });

export default function LabPage() {
  return <Studio section={lab} />;
}

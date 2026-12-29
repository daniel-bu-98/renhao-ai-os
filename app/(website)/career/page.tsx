import { siteMetadata } from "@/config/site";
import Resume from "./Resume";

export const metadata = siteMetadata(
  "/career", "Work · 卜仁豪｜自动驾驶数据闭环与端到端模型迭代",
  "卜仁豪的职业经历与项目：从地图数据生产和全球化交付，到端到端自动驾驶模型的训练与实车验证。",
  { icon: "/personal.svg", image: "/opengraph-image.png", unlisted: true },
);

export default function CareerPage() {
  return <Resume />;
}

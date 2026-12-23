import Catalog from "@/components/site/Catalog";
import { siteMetadata } from "@/config/site";
import { experiments } from "@/content/work";

export const metadata = siteMetadata("/lab", "实验室｜BU Renhao", "AI 数据运营平台演示与日常工作中的 AI 工具。");

export default function LabPage() {
  return <Catalog title="实验室" entries={experiments} />;
}

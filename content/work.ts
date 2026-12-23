type WorkInfo = {
  title: string;
  summary: string;
  topic: string;
  cover: `/${string}`;
};

export type Product = WorkInfo & { category: "产品"; href: `/apps/${string}` | `https://${string}` };
type Project = Omit<WorkInfo, "cover"> & { category: "项目"; cover: WorkInfo["cover"] | null; href: string };
export type Entry = Product | Project
  | (WorkInfo & { category: "文章"; href: string })
  | (WorkInfo & { category: "研究"; href?: never });

export const dataEngine = {
  category: "文章",
  title: "AI Data Engine：数据运营",
  topic: "Data Operation",
  summary: "一批数据交付之后，下一批还能稳定交付吗？从交付、质量、成本和资源四个角度拆解数据运营。",
  cover: "/renhao-ai-data-hero.png",
  href: "/ai-data-engine",
} satisfies Entry;

const platform = {
  category: "项目",
  title: "AI 数据运营平台",
  topic: "Operation Platform",
  summary: "把需求、交付、成本和供应商协作放到同一套平台里。从需求分析到上线，开发投入约 2 人月。",
  cover: "/operation-platform.webp",
  href: "https://ai-data-operation-platform-demo.vercel.app",
} satisfies Entry;

const spatialPrior = {
  category: "研究",
  title: "用空间先验挖掘驾驶场景",
  topic: "GIS / Data Mining",
  summary: "从路网结构和空间关系入手，缩小自动驾驶长尾场景的搜索范围。",
  cover: "/research/scenario-mining-spatial-prior-knowledge.png",
} satisfies Entry;

const mapData = {
  category: "研究",
  title: "导航地图数据如何生产",
  topic: "Map Data",
  summary: "从导航电子地图的生产经验出发，梳理生产策略、核心技术与关键指标。",
  cover: "/research/navigation-data-production.png",
} satisfies Entry;

const trafficLight = {
  category: "研究",
  title: "新加坡街道的交通灯检测",
  topic: "Computer Vision",
  summary: "在 YOLOv5m 的推理环节引入路网先验知识，交通灯检测准确率提高了 3%。",
  cover: "/research/singapore-traffic-light-detection.png",
} satisfies Entry;

const skillsLibrary = {
  category: "项目",
  title: "AI 数据运营技能库",
  topic: "AI Workflow",
  summary: "将项目管理、数据运营和知识管理中的常用流程整理成可复用的提示词、助手和工作流。",
  cover: null,
  href: "https://chatgpt.com/g/g-6a4b21c4ac048191abd04e3319b33045-rule-format-configuration-copilot",
} satisfies Entry;

// Publishing an entry in a section does not feature it or add it to the resume.
export const products: Product[] = [];
export const experiments: Project[] = [platform, skillsLibrary];
export const articles = [dataEngine];
export const research = [spatialPrior, mapData, trafficLight];
export const featured = [dataEngine, platform, spatialPrior];
export const careerWork = [dataEngine, platform, spatialPrior, mapData, trafficLight, skillsLibrary];

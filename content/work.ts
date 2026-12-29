type WorkInfo = {
  title: string;
  summary: string;
  topic: string;
  cover: `/${string}`;
};

type Project = WorkInfo & { category: "项目"; href: string };
export type Entry = Project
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

export const articles = [dataEngine];
export const experiments: Project[] = [];

export const research: Extract<Entry, { category: "研究" }>[] = [
  {
    category: "研究",
    title: "用空间先验规划自动驾驶场景采集",
    topic: "德国、瑞典 · 2025–2026",
    summary: "结合路网拓扑与历史图像，预测高价值场景的分布，再据此规划采集路线。在德国和瑞典的部分区域进行了小规模实验。",
    cover: "/research/scenario-mining-spatial-prior-knowledge.png",
  },
  {
    category: "研究",
    title: "用路网信息减少交通灯误检",
    topic: "新加坡 · 2023–2024",
    summary: "以路口和人行横道的位置过滤 YOLOv5m 的检测结果。实验中，精确率从 73.0% 升至 75.5%，召回率从 73.3% 升至 74.8%，F1 从 73.1% 升至 75.1%。",
    cover: "/research/singapore-traffic-light-detection.png",
  },
];

export const researchEn: typeof research = [
  {
    ...research[0],
    title: "Planning data collection with spatial priors",
    topic: "Germany & Sweden · 2025–2026",
    summary: "I combined road topology with historical imagery to predict where valuable driving scenarios might occur, then tested route planning on a small scale in Germany and Sweden.",
  },
  {
    ...research[1],
    title: "Reducing false traffic light detections with road maps",
    topic: "Singapore · 2023–2024",
    summary: "Filtering YOLOv5m detections by proximity to junctions and crosswalks raised precision from 73.0% to 75.5%, recall from 73.3% to 74.8% and F1 from 73.1% to 75.1% in the experiment.",
  },
];

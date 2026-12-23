import { Database, Globe2, ScanSearch, Workflow } from "lucide-react";

export const competencies = [
  { icon: Workflow, title: "端到端模型迭代", description: "制定训练数据策略，推进模型训练、版本评估与实车验证。" },
  { icon: ScanSearch, title: "自动驾驶数据闭环", description: "从路测问题中提炼场景，挖掘长尾样本，验证数据调整的效果。" },
  { icon: Database, title: "规模化 AI 数据工程", description: "设计标注规范和质量标准，组织百万级训练样本的生产与交付。" },
  { icon: Globe2, title: "全球化项目与运营管理", description: "统筹跨国团队和供应商，建立支持海外量产项目的数据交付流程。" },
];

export const workExperience = [
  {
    company: "元戎启行",
    role: "端到端数据经理",
    time: "2026.09–至今",
    bullets: [
      "负责一段式端到端与纯视觉自动驾驶模型的数据闭环和训练迭代，围绕模型在具体驾驶场景中的表现制定数据策略。",
      "从路测和模型评估中提炼关键问题，定义目标场景，组织长尾数据挖掘、样本清洗与训练集构建。",
      "推进模型训练，对比不同版本的评估结果，结合实车表现调整下一轮数据选取和训练方案。",
    ],
  },
  {
    company: "博世",
    role: "数据标注高级项目经理 / Platform Owner",
    time: "2025–2026.08",
    bullets: [
      "统筹欧洲自动驾驶量产项目的 AI 数据交付，协调中国、德国、印度团队与 6 家供应商，覆盖 500+ 名标注人员、12 条生产线，累计交付 80 万+ Units。",
      "主导国内 Parking Static 数据交付体系建设，打通采集、建图、生产和质检流程，6 个月完成 30+ 个需求，交付 40 万+ Units。",
    ],
  },
  {
    company: "理想汽车",
    role: "数据标注项目经理",
    time: "2022–2023",
    bullets: [
      "负责 FSD Map 及 BEV 静态感知训练数据生产，累计交付 100 万+ Clips 城区数据，支撑感知模型迭代及无图 NOA 量产。",
      "推动标注规范迭代 5 个版本，优化生产工具与流程，人工效率提升约 30%。",
    ],
  },
  {
    company: "腾讯地图",
    role: "数据运营工程师",
    time: "2020–2022",
    bullets: [
      "从零搭建 Indoor Parking 地图生产流程，3 个月内完成 100+ 个停车场的数据交付，支撑 BMW 停车场地图功能量产上线。",
      "负责导航地图路网和点要素的数据运营，优化生产方案与作业流程。",
    ],
  },
];

export const education = [
  { time: "2023–2024", name: "新加坡国立大学", role: "应用地理信息系统" },
  { time: "2016–2020", name: "中国地质大学（武汉）", role: "地球信息科学与技术" },
];

export const recognitions = [
  { name: "业务创新奖", organization: "博世创新与软件开发中心", year: "2026" },
  { name: "交付质量奖", organization: "博世智能驾驶与控制事业部", year: "2026" },
  { name: "客户认可奖", organization: "博世创新与软件开发中心", year: "2025" },
  { name: "Good+ Contributor", organization: "腾讯地图", year: "2022" },
];

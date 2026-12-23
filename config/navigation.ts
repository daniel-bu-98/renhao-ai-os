export type NavLink = { href: string; label: string };

export const spaces = [
  { href: "/career", label: "职业生涯", english: "Career" },
  { href: "/apps", label: "产品中心", english: "Products" },
  { href: "/blog", label: "个人创作", english: "Writing" },
  { href: "/lab", label: "实验室", english: "Lab" },
] as const;

export const careerSections = [
  { href: "#competencies", label: "核心能力" },
  { href: "#experience", label: "精选经历" },
  { href: "#projects", label: "代表研究" },
  { href: "#education", label: "教育背景" },
  { href: "#recognition", label: "奖项" },
];

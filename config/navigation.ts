export type NavLink = { href: string; label: string };
export type Section = NavLink & { icon: "person" | "work" | "apps" | "writing" | "lab" };

export const personal = { href: "/me", label: "个人主页", icon: "person" } as const;
export const career = { href: "/career", label: "职业生涯", icon: "work" } as const;
export const shelf = { href: "/apps", label: "产品中心", icon: "apps" } as const;
export const writing = { href: "/blog", label: "个人创作", icon: "writing" } as const;
export const lab = { href: "/lab", label: "自进化工作室", icon: "lab" } as const;

export const spaces = [
  { ...career, english: "Career" },
  { ...shelf, english: "Products" },
  { ...writing, english: "Writing" },
  { ...lab, english: "Studio" },
] as const;

export const careerSections = [
  { href: "#competencies", label: "核心能力" },
  { href: "#experience", label: "精选经历" },
  { href: "#projects", label: "代表研究" },
  { href: "#education", label: "教育背景" },
  { href: "#recognition", label: "奖项" },
];

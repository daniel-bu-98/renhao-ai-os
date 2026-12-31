import { productEntry } from "@/content/products";

export type NavLink = { href: string; label: string };
export type Section = NavLink & { icon: "person" | "work" | "apps" | "writing" | "lab" | "contact" | "other" };
export type DirectoryEntry = Section & { english: string };

export const personal = { href: "/me", label: "个人主页", icon: "person" } as const;
export const career = { href: "/career", label: "职业", icon: "work" } as const;
export const shelf = { href: "/apps", label: "产品", icon: "apps" } as const;
export const writing = { href: "/blog", label: "个人创作", icon: "writing" } as const;
export const lab = { href: "/lab", label: "实验室", icon: "lab" } as const;
export const other = { href: "/others", label: "其他", icon: "other" } as const;

export const contact = { href: "/contact", label: "联系", icon: "contact" } as const;

// Short labels belong to the personal directory, not the standalone pages.
export const directory = [
  { ...personal, label: "首页", english: "Home" },
  { ...shelf, href: productEntry, english: "Products" },
  { ...lab, english: "Studio" },
  { ...career, english: "Work" },
  { ...other, english: "Others" },
  { ...contact, english: "Contact" },
] satisfies DirectoryEntry[];

export const careerSections = [
  { href: "#experience", label: "工作经历", english: "Experience" },
  { href: "#cases", label: "代表项目", english: "Projects" },
  { href: "#projects", label: "研究", english: "Research" },
  { href: "#education", label: "教育", english: "Education" },
  { href: "#recognition", label: "奖项", english: "Awards" },
];

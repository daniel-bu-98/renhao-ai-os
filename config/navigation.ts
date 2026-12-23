import { articles, experiments, products, research } from "@/content/work";

export type NavLink = { href: string; label: string; related?: string[] };

export const sections: NavLink[] = [
  ...(articles.length || research.length ? [{ href: "/blog", label: "创作", related: articles.map(entry => entry.href) }] : []),
  ...(products.length ? [{ href: "/apps", label: "产品" }] : []),
  ...(experiments.length ? [{ href: "/lab", label: "实验室" }] : []),
];

export const navigation: NavLink[] = [
  { href: "/", label: "首页" },
  ...sections,
  { href: "/career", label: "关于我" },
];

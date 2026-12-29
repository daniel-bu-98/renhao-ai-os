export type Product = {
  title: string;
  subtitle: string;
  category: string;
  cover: `/apps/${string}`;
  href: `/apps/${string}` | `https://${string}` | null;
  hidden?: boolean;
};

export const tuneIn: Product = {
  title: "Tune In",
  subtitle: "沉浸式英语听说",
  category: "学习",
  cover: "/apps/tune-in-campus.webp",
  href: null,
};

// An entry only becomes interactive once a working destination is published.
const catalog: Product[] = [
  tuneIn,
  {
    title: "德州扑克",
    subtitle: "Texas Hold’em",
    category: "游戏",
    cover: "/apps/poker.webp",
    href: "/apps/poker",
    hidden: true,
  },
];

export const products = catalog.filter(product => !product.hidden);

export type Product = {
  title: string;
  subtitle: string;
  category: string;
  cover: `/apps/${string}`;
  href: `/apps/${string}` | `https://${string}` | null;
  hidden?: boolean;
};

export const listening: Product = {
  title: "遇见",
  subtitle: "沉浸式英语听说",
  category: "学习",
  cover: "/apps/listening/art/share.jpg",
  href: "/apps/listening",
};

// An entry only becomes interactive once a working destination is published.
const catalog: Product[] = [
  listening,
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

const onlyProduct = products.length === 1 ? products[0].href : null;
export const productEntry = onlyProduct?.startsWith("/apps/") ? onlyProduct : "/apps";

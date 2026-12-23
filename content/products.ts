export type Product = {
  title: string;
  subtitle: string;
  category: string;
  cover: `/apps/${string}`;
  href: `/apps/${string}` | `https://${string}` | null;
};

// An entry only becomes interactive once a working destination is published.
export const products: Product[] = [
  {
    title: "英语听力",
    subtitle: "English Listening",
    category: "学习",
    cover: "/apps/listening.webp",
    href: null,
  },
  {
    title: "德州扑克",
    subtitle: "Texas Hold’em",
    category: "游戏",
    cover: "/apps/poker.webp",
    href: "/apps/poker",
  },
];

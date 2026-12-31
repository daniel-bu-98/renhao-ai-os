type Demo = {
  href: `/others/${string}` | `/s/${string}`;
  title: string;
  english?: string;
};

// Only list demos intended for public discovery. Direct links work independently.
export const demos: readonly Demo[] = [
  {
    href: "/others/new-year-2027/index.html",
    title: "一起到零点 · 2027 跨年晚会",
    english: "Together at Midnight · New Year 2027",
  },
];

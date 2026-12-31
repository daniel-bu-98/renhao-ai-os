type Demo = {
  href: `/others/${string}` | `/s/${string}`;
  title: string;
  english?: string;
};

// Only list demos intended for public discovery. Direct links work independently.
export const demos: readonly Demo[] = [
  {
    href: "/others/new-year-2027/index.html",
    title: "明年见 · 2027 跨年晚会",
    english: "See You in 2027 · New Year's Eve",
  },
];

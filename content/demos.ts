type Demo = {
  href: `/others/${string}` | `/s/${string}`;
  title: string;
  english?: string;
};

// Only list demos intended for public discovery. Direct links work independently.
export const demos: readonly Demo[] = [];

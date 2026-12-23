import type { Metadata } from "next";

export const siteUrl = new URL(process.env.SITE_URL || "https://www.burenhao.website");

type Publication = { icon?: string; image?: string; unlisted?: boolean };

export function siteMetadata(path: string, title: string, description: string, options: Publication = {}): Metadata {
  return {
    title,
    description,
    icons: { icon: options.icon ?? "/apps.svg" },
    robots: options.unlisted ? { index: false, follow: false } : undefined,
    alternates: { canonical: path },
    openGraph: {
      url: path,
      title,
      description,
      locale: "zh_CN",
      images: options.image ? [{ url: new URL(options.image, siteUrl), alt: title }] : undefined,
    },
  };
}

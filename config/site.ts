import type { Metadata } from "next";

export const siteUrl = new URL(process.env.SITE_URL || "https://www.burenhao.website");

export function siteMetadata(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      url: path,
      title,
      description,
      siteName: "BU Renhao",
      locale: "zh_CN",
      images: [{
        url: new URL("/opengraph-image.png", siteUrl),
        alt: "BU Renhao｜从地图到自动驾驶，沿着 GIS、AI 数据和端到端的路径探索。",
      }],
    },
  };
}

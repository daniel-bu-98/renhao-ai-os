import type { NextConfig } from "next";
import { withWorkflow } from "workflow/next";
import { productEntry } from "./content/products";

const nextConfig: NextConfig = {
  devIndicators: false,
  async rewrites() {
    return [{ source: "/apps/listening", destination: "/apps/listening/index.html" }];
  },
  async redirects() {
    const sources = ["/", "/others/travel/:path*"];
    if (productEntry !== "/apps") sources.push("/apps");
    return sources.map(source => ({ source, destination: productEntry, permanent: false }));
  },
};

export default withWorkflow(nextConfig);

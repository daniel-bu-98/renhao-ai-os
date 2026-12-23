import type { NextConfig } from "next";
import { withWorkflow } from "workflow/next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    return ["/", "/others/:path*"].map(source => ({ source, destination: "/apps", permanent: false }));
  },
};

export default withWorkflow(nextConfig);

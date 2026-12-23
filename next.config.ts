import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    return [{ source: "/others/:path*", destination: "/#work", permanent: false }];
  },
};

export default nextConfig;

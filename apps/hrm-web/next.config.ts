import type { NextConfig } from "next";

const HRM_API_URL = process.env.HRM_API_URL ?? "http://localhost:3009";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  async rewrites() {
    return [{ source: "/rest/:path*", destination: `${HRM_API_URL}/rest/:path*` }];
  },
};

export default nextConfig;

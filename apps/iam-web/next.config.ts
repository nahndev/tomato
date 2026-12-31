import type { NextConfig } from "next";

const IAM_API_URL = process.env.IAM_API_URL ?? "http://localhost:3007";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  experimental: {
    agentUpgrade: "security",
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // No other site may frame the login and account pages.
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  async rewrites() {
    return ["/rest/:path*", "/oauth/:path*", "/.well-known/:path*"].map((source) => ({
      source,
      destination: `${IAM_API_URL}${source}`,
    }));
  },
};

export default nextConfig;

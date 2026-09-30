import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@slotly/db", "@slotly/core", "@slotly/validators"],
  devIndicators: false,
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;

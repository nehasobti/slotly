import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@slotly/db", "@slotly/core", "@slotly/validators"],
  devIndicators: false,
};

export default nextConfig;

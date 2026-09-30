import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@slotly/db", "@slotly/core", "@slotly/validators"],
};

export default nextConfig;

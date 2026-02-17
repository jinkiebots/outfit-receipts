import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/outfit-receipts",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;

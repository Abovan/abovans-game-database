import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Builds a small self-contained server in .next/standalone for the Docker image.
  output: "standalone",
  poweredByHeader: false,
};

export default nextConfig;

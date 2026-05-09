import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Vercel-optimized configuration */
  reactStrictMode: true,
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  /* Server external packages — native Node.js modules that need to be bundled */
  serverExternalPackages: ["@napi-rs/canvas", "sharp"],
  /* Headers for security */
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;

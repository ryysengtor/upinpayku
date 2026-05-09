import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  /* Server external packages — native Node.js modules that need special handling.
     sharp is optional (used by Next.js image optimization).
     @napi-rs/canvas is optional (used only for Telegram invoice images).
     Both are in optionalDependencies and may not be installed on all platforms. */
  serverExternalPackages: ["sharp", "@napi-rs/canvas"],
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

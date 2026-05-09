import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Use webpack (not Turbopack) for Termux compatibility
  // Turbopack can cause issues on Android/Termux
  images: {
    formats: ["image/avif", "image/webp"],
  },
  /* Server external packages — native Node.js modules that need special handling.
     mongoose is the database driver (MongoDB Atlas).
     sharp is optional (used by Next.js image optimization).
     @napi-rs/canvas is optional (used only for Telegram invoice images). */
  serverExternalPackages: ["mongoose", "sharp", "@napi-rs/canvas"],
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

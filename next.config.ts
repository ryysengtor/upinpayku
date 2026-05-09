import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Use webpack (not Turbopack) for Termux compatibility
  images: {
    formats: ["image/avif", "image/webp"],
  },

  // ============================================
  // MongoDB / Mongoose Critical Fixes
  // Reference: https://mongoosejs.com/docs/nextjs.html
  // ============================================
  experimental: {
    // Fix: TypeError: Cannot read properties of undefined (reading 'prototype')
    // Caused by MongoDB's bson parser using top-level await + dynamic import in ESM mode
    // Note: Next.js warns about this, but it's required for mongoose compatibility
    esmExternals: "loose",
  },

  // Enable top-level await support for Webpack
  // Required by MongoDB's bson parser
  webpack: (config) => {
    config.experiments = {
      ...config.experiments,
      topLevelAwait: true,
    };
    return config;
  },

  // Server external packages — native Node.js modules that should not be bundled
  // mongoose: database driver for MongoDB Atlas
  // sharp: optional (Next.js image optimization)
  // @napi-rs/canvas: optional (Telegram invoice images)
  serverExternalPackages: ["mongoose", "sharp", "@napi-rs/canvas"],

  // Security headers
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

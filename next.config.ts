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
    esmExternals: "loose",
  },

  // Webpack config — fixes for MongoDB + Termux compatibility
  webpack: (config, { dev }) => {
    // Required by MongoDB's bson parser
    config.experiments = {
      ...config.experiments,
      topLevelAwait: true,
    };

    // ============================================
    // Termux Fix: Disable webpack filesystem caching
    // Fixes: "Caching failed for pack: Error: Unable to snapshot resolve dependencies"
    // Termux filesystem doesn't support the snapshot mechanism webpack uses
    // ============================================
    if (dev) {
      config.cache = false;

      // Termux Fix: Watchpack EACCES permission denied
      // Prevents watching root directories like /, /data, /data/data
      config.watchOptions = {
        ...config.watchOptions,
        ignored: [
          "**/node_modules",
          "**/.git",
          "**/data/data",
          "**/data",
        ],
        // Use polling on Termux (where inotify is not available)
        poll: 1000,
      };
    }

    return config;
  },

  // Server external packages — native Node.js modules that should not be bundled
  // mongoose: database driver for MongoDB Atlas
  // sharp: optional (Next.js image optimization)
  // @napi-rs/canvas: optional (Telegram invoice images)
  // lightningcss: native CSS processor (needs external for Termux)
  serverExternalPackages: ["mongoose", "sharp", "@napi-rs/canvas", "lightningcss"],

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

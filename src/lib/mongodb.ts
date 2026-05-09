// ============================================
// UpinPay - MongoDB Atlas Connection (Mongoose)
// Optimized for Next.js 16 + Vercel Serverless
// ============================================

import mongoose from "mongoose";

// Extend globalThis for connection caching
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

// Cache connection on global to prevent multiple connections in dev mode
let cached: MongooseCache = global.mongooseCache || { conn: null, promise: null };

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

async function connectDB(): Promise<typeof mongoose> {
  // If already connected, return cached connection
  if (cached.conn) {
    return cached.conn;
  }

  // Check MONGODB_URI only when actually connecting (NOT at import/build time)
  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) {
    throw new Error(
      "⚠️ MONGODB_URI is not defined in environment variables. " +
      "Please add it in Vercel Dashboard > Settings > Environment Variables, " +
      "or in your .env.local file for local development."
    );
  }

  // If no connection promise, create one
  if (!cached.promise) {
    const opts: mongoose.ConnectOptions = {
      bufferCommands: false, // Don't buffer commands when disconnected
      maxPoolSize: 10, // Connection pool size
      minPoolSize: 2,
      serverSelectionTimeoutMS: 10000, // 10s timeout
      socketTimeoutMS: 45000,
      connectTimeoutMS: 10000,
    };

    cached.promise = mongoose
      .connect(MONGODB_URI, opts)
      .then((mongooseInstance) => {
        console.log("✅ MongoDB Atlas Connected:", mongooseInstance.connection.host);
        return mongooseInstance;
      })
      .catch((error) => {
        console.error("❌ MongoDB Connection Failed:", error.message);
        cached.promise = null; // Reset so we can retry
        throw error;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null; // Reset on failure
    throw error;
  }

  return cached.conn;
}

export default connectDB;
export { mongoose };

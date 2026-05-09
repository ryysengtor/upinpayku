import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const health = {
    status: "checking",
    database: "unknown",
    timestamp: new Date().toISOString(),
    errors: [] as string[],
  };

  // Test database connection
  try {
    await db.$queryRaw`SELECT 1 as test`;
    health.database = "connected";
    health.status = "ok";
    console.log("✅ Database health check: CONNECTED");
  } catch (dbError) {
    health.database = "disconnected";
    health.status = "error";
    const errorMsg = dbError instanceof Error ? dbError.message : "Unknown database error";
    health.errors.push(`Database: ${errorMsg}`);
    console.error("❌ Database health check FAILED:", errorMsg);
  }

  const statusCode = health.status === "ok" ? 200 : 503;
  return NextResponse.json(health, { status: statusCode });
}

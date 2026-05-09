import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const CASHIFY_BASE_URL = process.env.CASHIFY_BASE_URL || "https://cashify.my.id";
const CASHIFY_LICENSE_KEY = process.env.CASHIFY_LICENSE_KEY || "";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { transactionId } = body;

    if (!transactionId) {
      return NextResponse.json(
        { error: "Transaction ID is required" },
        { status: 400 }
      );
    }

    if (!CASHIFY_LICENSE_KEY) {
      return NextResponse.json(
        { error: "Server configuration error: Missing license key" },
        { status: 500 }
      );
    }

    // Check status from Cashify API
    const response = await fetch(
      `${CASHIFY_BASE_URL}/api/generate/check-status`,
      {
        method: "POST",
        headers: {
          "x-license-key": CASHIFY_LICENSE_KEY,
          "content-type": "application/json",
        },
        body: JSON.stringify({ transactionId }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to check status", details: data },
        { status: response.status }
      );
    }

    // Update transaction status in database
    const apiStatus = data.data?.status;
    if (apiStatus) {
      try {
        const updateData: Record<string, unknown> = {
          status: apiStatus,
          updatedAt: new Date(),
        };

        // If paid, record the paid time
        if (apiStatus === "paid" || apiStatus === "success") {
          updateData.paidAt = new Date();
        }

        await db.transaction.updateMany({
          where: { transactionId },
          data: updateData,
        });
        console.log("✅ Transaction status updated in database:", transactionId, "->", apiStatus);
      } catch (dbError) {
        console.error("❌ Failed to update transaction in database:", dbError);
        // Don't fail the request — Cashify API data is still valid
      }
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Check status error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

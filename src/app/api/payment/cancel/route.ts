import { NextRequest, NextResponse } from "next/server";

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

    const response = await fetch(
      `${CASHIFY_BASE_URL}/api/generate/cancel-status`,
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
        { error: "Failed to cancel payment", details: data },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Cancel payment error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

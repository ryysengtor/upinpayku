import { NextRequest, NextResponse } from "next/server";

const CASHIFY_BASE_URL = process.env.CASHIFY_BASE_URL || "https://cashify.my.id";
const CASHIFY_LICENSE_KEY = process.env.CASHIFY_LICENSE_KEY || "";
const CASHIFY_QR_ID = process.env.CASHIFY_QR_ID || "";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amount, useUniqueCode = true, packageIds = ["com.orderkuota.app"], expiredInMinutes = 15 } = body;

    if (!CASHIFY_LICENSE_KEY) {
      return NextResponse.json(
        { error: "Server configuration error: Missing license key" },
        { status: 500 }
      );
    }

    // Always use V1 endpoint
    const endpoint = `${CASHIFY_BASE_URL}/api/generate/qris`;
    const requestBody = {
      id: CASHIFY_QR_ID,
      amount,
      useUniqueCode,
      packageIds,
      expiredInMinutes,
    };

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "x-license-key": CASHIFY_LICENSE_KEY,
        "content-type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to generate payment", details: data },
        { status: response.status }
      );
    }

    // Cashify API doesn't return expiredAt, so we calculate it
    const expMinutes = data.data?.expiredInMinutes || expiredInMinutes || 15;
    const expiredAt = new Date(Date.now() + expMinutes * 60 * 1000).toISOString();

    if (data.data) {
      data.data.expiredAt = expiredAt;
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Generate payment error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

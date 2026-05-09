import { NextRequest, NextResponse } from "next/server";

const CASHIFY_BASE_URL = process.env.CASHIFY_BASE_URL || "https://cashify.my.id";
const CASHIFY_LICENSE_KEY = process.env.CASHIFY_LICENSE_KEY || "";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { version = "v2", ...payload } = body;

    if (!CASHIFY_LICENSE_KEY) {
      return NextResponse.json(
        { error: "Server configuration error: Missing license key" },
        { status: 500 }
      );
    }

    let endpoint: string;
    let requestBody: Record<string, unknown>;

    if (version === "v1") {
      endpoint = `${CASHIFY_BASE_URL}/api/generate/qris`;
      requestBody = {
        id: payload.qr_id || process.env.CASHIFY_QR_ID,
        amount: payload.amount,
        useUniqueCode: payload.useUniqueCode ?? true,
        packageIds: payload.packageIds || ["com.orderkuota.app"],
        expiredInMinutes: payload.expiredInMinutes || 15,
      };
    } else {
      endpoint = `${CASHIFY_BASE_URL}/api/generate/v2/qris`;
      requestBody = {
        qr_id: payload.qr_id || process.env.CASHIFY_QR_ID,
        amount: payload.amount,
        useUniqueCode: payload.useUniqueCode ?? true,
        packageIds: payload.packageIds || ["com.orderkuota.app"],
        expiredInMinutes: payload.expiredInMinutes || 15,
        qrType: payload.qrType || "dynamic",
        paymentMethod: payload.paymentMethod || "qris",
        useQris: payload.useQris ?? true,
      };
    }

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
    const expiredInMinutes = data.data?.expiredInMinutes || payload.expiredInMinutes || 15;
    const expiredAt = new Date(Date.now() + expiredInMinutes * 60 * 1000).toISOString();

    // Add expiredAt to the response data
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

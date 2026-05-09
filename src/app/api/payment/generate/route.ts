import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const CASHIFY_BASE_URL = process.env.CASHIFY_BASE_URL || "https://cashify.my.id";
const CASHIFY_LICENSE_KEY = process.env.CASHIFY_LICENSE_KEY || "";
const CASHIFY_QR_ID = process.env.CASHIFY_QR_ID || "";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      amount,
      useUniqueCode = true,
      packageIds = ["com.orderkuota.app"],
      expiredInMinutes = 15,
      customerName,
      customerPhone,
    } = body;

    if (!CASHIFY_LICENSE_KEY) {
      return NextResponse.json(
        { error: "Server configuration error: Missing license key" },
        { status: 500 }
      );
    }

    if (!amount || amount < 1) {
      return NextResponse.json(
        { error: "Amount is required and must be greater than 0" },
        { status: 400 }
      );
    }

    // Call Cashify API to generate QRIS payment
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

    // Calculate expiration time
    const expMinutes = data.data?.expiredInMinutes || expiredInMinutes || 15;
    const expiredAt = new Date(Date.now() + expMinutes * 60 * 1000);

    if (data.data) {
      data.data.expiredAt = expiredAt.toISOString();
    }

    // Save transaction to Supabase database
    let dbSaved = false;
    try {
      await db.transaction.create({
        data: {
          transactionId: data.data?.transactionId || `TXN-${Date.now()}`,
          customerName: customerName || "Anonim",
          customerPhone: customerPhone || "",
          amount: data.data?.originalAmount || amount,
          totalAmount: data.data?.totalAmount || amount,
          uniqueNominal: data.data?.uniqueNominal || 0,
          adminFee: data.data?.adminFee || 0,
          qrString: data.data?.qr_string || "",
          status: "pending",
          paymentMethod: "QRIS V1",
          expiredAt: expiredAt,
        },
      });
      dbSaved = true;
      console.log("✅ Transaction saved to database:", data.data?.transactionId);
    } catch (dbError) {
      console.error("❌ Failed to save transaction to database:", dbError);
      // Still return the payment data — payment was already generated via Cashify
      // The front-end can still work with Cashify data directly
    }

    // Include database save status in response so front-end knows
    if (data.data) {
      data.data.dbSaved = dbSaved;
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

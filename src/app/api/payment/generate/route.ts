import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Transaction from "@/models/Transaction";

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
      console.error("❌ Cashify API error:", JSON.stringify(data));
      return NextResponse.json(
        { error: "Failed to generate payment", details: data },
        { status: response.status }
      );
    }

    // Debug: Log the full Cashify response to see the actual structure
    console.log("📦 Cashify API response keys:", Object.keys(data));
    if (data.data) {
      console.log("📦 Cashify data.data keys:", Object.keys(data.data));
    }

    // Extract transaction ID — try all possible field names from Cashify
    const transactionId =
      data.data?.transactionId ||
      data.data?.transaction_id ||
      data.data?.trxId ||
      data.data?.trx_id ||
      data.data?.orderId ||
      data.data?.order_id ||
      data.data?.id ||
      data.transactionId ||
      data.transaction_id ||
      data.trxId ||
      null;

    // If no transactionId found in response, generate one
    const finalTransactionId = transactionId || `UPN${Date.now()}`;

    console.log("🔑 Transaction ID resolved:", finalTransactionId, "(from Cashify:", transactionId ? "YES" : "GENERATED", ")");

    // Calculate expiration time
    const expMinutes = data.data?.expiredInMinutes || data.data?.expired_in_minutes || expiredInMinutes || 15;
    const expiredAt = new Date(Date.now() + expMinutes * 60 * 1000);

    if (data.data) {
      data.data.expiredAt = expiredAt.toISOString();
      // Ensure transactionId is always in the response for the frontend
      if (!data.data.transactionId) {
        data.data.transactionId = finalTransactionId;
      }
    }

    // Extract QR string — try all possible field names
    const qrString =
      data.data?.qr_string ||
      data.data?.qrString ||
      data.data?.qr ||
      data.data?.qrStringUrl ||
      "";

    // Extract amounts
    const originalAmount = data.data?.originalAmount || data.data?.original_amount || amount;
    const totalAmount = data.data?.totalAmount || data.data?.total_amount || amount;
    const uniqueNominal = data.data?.uniqueNominal || data.data?.unique_nominal || 0;
    const adminFee = data.data?.adminFee || data.data?.admin_fee || 0;

    // Save transaction to MongoDB Atlas
    let dbSaved = false;
    try {
      await connectDB();
      const savedDoc = await Transaction.create({
        transactionId: finalTransactionId,
        customerName: customerName || "Anonim",
        customerPhone: customerPhone || "",
        amount: originalAmount,
        totalAmount: totalAmount,
        uniqueNominal: uniqueNominal,
        adminFee: adminFee,
        qrString: qrString,
        status: "pending",
        paymentMethod: "QRIS V1",
        expiredAt: expiredAt,
      });
      dbSaved = true;
      console.log("✅ Transaction saved to MongoDB:", savedDoc.transactionId);
    } catch (dbError) {
      console.error("❌ Failed to save transaction to MongoDB:", dbError);
      // Still return payment data — payment was already generated via Cashify
    }

    // Include database save status in response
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

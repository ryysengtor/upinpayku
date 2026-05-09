import { NextRequest, NextResponse } from "next/server";

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";
const TELEGRAM_ADMIN_ID = process.env.TELEGRAM_ADMIN_ID || "";

interface TelegramNotifyPayload {
  transactionId: string;
  amount: number;
  status: "pending" | "paid" | "success" | "expired" | "cancel";
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  paymentMethod?: string;
  productName?: string;
}

function getStatusEmoji(status: string): string {
  switch (status) {
    case "pending":
      return "⏳";
    case "paid":
    case "success":
      return "✅";
    case "expired":
      return "⌛";
    case "cancel":
      return "❌";
    default:
      return "📋";
  }
}

function getStatusLabel(status: string): string {
  switch (status) {
    case "pending":
      return "PENDING";
    case "paid":
    case "success":
      return "BERHASIL";
    case "expired":
      return "EXPIRED";
    case "cancel":
      return "DIBATALKAN";
    default:
      return status.toUpperCase();
  }
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

export async function POST(request: NextRequest) {
  try {
    const body: TelegramNotifyPayload = await request.json();
    const {
      transactionId,
      amount,
      status,
      customerName,
      customerPhone,
      customerEmail,
      paymentMethod,
      productName,
    } = body;

    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_ADMIN_ID) {
      return NextResponse.json(
        { error: "Telegram configuration missing" },
        { status: 500 }
      );
    }

    const emoji = getStatusEmoji(status);
    const statusLabel = getStatusLabel(status);

    const message = `
${emoji} *UpinPay - Transaksi ${statusLabel}*

📦 *Produk:* ${productName || "Pembayaran Digital"}
💰 *Nominal:* ${formatCurrency(amount)}
🆔 *Transaction ID:* \`${transactionId}\`
💳 *Metode:* ${paymentMethod || "QRIS"}
${customerName ? `👤 *Nama:* ${customerName}` : ""}
${customerPhone ? `📱 *No. HP:* ${customerPhone}` : ""}
${customerEmail ? `📧 *Email:* ${customerEmail}` : ""}
📋 *Status:* ${statusLabel}

_${new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}_
`.trim();

    const telegramUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;

    const response = await fetch(telegramUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: TELEGRAM_ADMIN_ID,
        text: message,
        parse_mode: "Markdown",
      }),
    });

    const data = await response.json();

    if (!data.ok) {
      console.error("Telegram API error:", data);
      return NextResponse.json(
        { error: "Failed to send Telegram notification", details: data },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, message: "Notification sent" });
  } catch (error) {
    console.error("Telegram notify error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

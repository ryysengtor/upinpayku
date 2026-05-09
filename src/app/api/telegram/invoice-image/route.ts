import { NextRequest, NextResponse } from "next/server";
import { createCanvas } from "canvas";

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";
const TELEGRAM_ADMIN_ID = process.env.TELEGRAM_ADMIN_ID || "";

interface InvoiceImagePayload {
  transactionId: string;
  amount: number;
  status: "pending" | "success" | "expired";
  customerName: string;
  customerPhone: string;
  paymentMethod: string;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

function getStatusColor(status: string): string {
  switch (status) {
    case "pending":
      return "#F59E0B"; // amber
    case "success":
      return "#10B981"; // green
    case "expired":
      return "#EF4444"; // red
    default:
      return "#6B7280"; // gray
  }
}

function getStatusEmoji(status: string): string {
  switch (status) {
    case "pending":
      return "\u23F3";
    case "success":
      return "\u2705";
    case "expired":
      return "\u231B";
    default:
      return "\uD83D\uDCCB";
  }
}

function getStatusLabel(status: string): string {
  switch (status) {
    case "pending":
      return "PENDING";
    case "success":
      return "BERHASIL";
    case "expired":
      return "EXPIRED";
    default:
      return status.toUpperCase();
  }
}

function generateInvoiceImage(payload: InvoiceImagePayload): Buffer {
  const width = 600;
  const height = 800;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  // Background
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, width, height);

  // Header - Yellow branding bar
  ctx.fillStyle = "#FFD93D";
  ctx.fillRect(0, 0, width, 100);

  // Header text
  ctx.fillStyle = "#111111";
  ctx.font = "bold 32px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("UpinPay", width / 2, 45);

  ctx.font = "14px sans-serif";
  ctx.fillStyle = "#333333";
  ctx.fillText("Payment Gateway", width / 2, 68);

  // Small shield icon indicator
  ctx.font = "16px sans-serif";
  ctx.fillText("\uD83D\uDEE1\uFE0F Secure Payment", width / 2, 90);

  // Invoice title section
  const titleY = 140;
  ctx.fillStyle = "#111111";
  ctx.font = "bold 24px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Invoice Details", width / 2, titleY);

  // Status badge
  const statusColor = getStatusColor(payload.status);
  const statusLabel = getStatusLabel(payload.status);
  const statusEmoji = getStatusEmoji(payload.status);
  const badgeText = `${statusEmoji} ${statusLabel}`;
  ctx.font = "bold 16px sans-serif";
  const badgeWidth = ctx.measureText(badgeText).width + 30;
  const badgeX = width / 2 - badgeWidth / 2;
  const badgeY = titleY + 14;

  // Badge background with rounded corners
  ctx.fillStyle = statusColor;
  ctx.beginPath();
  const br = 8;
  ctx.moveTo(badgeX + br, badgeY);
  ctx.lineTo(badgeX + badgeWidth - br, badgeY);
  ctx.quadraticCurveTo(badgeX + badgeWidth, badgeY, badgeX + badgeWidth, badgeY + br);
  ctx.lineTo(badgeX + badgeWidth, badgeY + 28 - br);
  ctx.quadraticCurveTo(badgeX + badgeWidth, badgeY + 28, badgeX + badgeWidth - br, badgeY + 28);
  ctx.lineTo(badgeX + br, badgeY + 28);
  ctx.quadraticCurveTo(badgeX, badgeY + 28, badgeX, badgeY + 28 - br);
  ctx.lineTo(badgeX, badgeY + br);
  ctx.quadraticCurveTo(badgeX, badgeY, badgeX + br, badgeY);
  ctx.closePath();
  ctx.fill();

  // Badge text
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 14px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(badgeText, width / 2, badgeY + 19);

  // Divider line
  const dividerY = badgeY + 50;
  ctx.strokeStyle = "#E5E7EB";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, dividerY);
  ctx.lineTo(width - 40, dividerY);
  ctx.stroke();

  // Detail rows
  const startX = 50;
  const valueX = width - 50;
  let currentY = dividerY + 40;
  const rowGap = 52;

  // Helper function to draw a detail row
  function drawRow(label: string, value: string, isLarge = false) {
    // Label
    ctx.fillStyle = "#6B7280";
    ctx.font = "14px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(label, startX, currentY);

    // Value
    ctx.fillStyle = "#111111";
    if (isLarge) {
      ctx.font = "bold 28px sans-serif";
    } else {
      ctx.font = "bold 16px sans-serif";
    }
    ctx.textAlign = "right";
    ctx.fillText(value, valueX, currentY + (isLarge ? 8 : 0));

    // Subtle divider
    if (!isLarge) {
      ctx.strokeStyle = "#F3F4F6";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(startX, currentY + 16);
      ctx.lineTo(width - startX, currentY + 16);
      ctx.stroke();
    }

    currentY += isLarge ? rowGap + 16 : rowGap;
  }

  // Customer Name
  drawRow("\uD83D\uDC64 Nama", payload.customerName || "-");

  // WhatsApp
  drawRow("\uD83D\uDCF1 WhatsApp", payload.customerPhone || "-");

  // Nominal - Large amount
  drawRow("\uD83D\uDCB0 Nominal", formatCurrency(payload.amount), true);

  // Transaction ID
  drawRow("\uD83C\uDD94 Invoice", payload.transactionId);

  // Payment method
  drawRow("\uD83D\uDCB3 Metode", payload.paymentMethod || "QRIS");

  // Date/time
  const dateTime = new Date().toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  drawRow("\u23F0 Waktu", dateTime);

  // Footer section
  ctx.fillStyle = "#FFD93D";
  ctx.fillRect(0, height - 60, width, 60);

  // Footer divider line
  ctx.fillStyle = "#EAB308";
  ctx.fillRect(0, height - 62, width, 2);

  // Footer text
  ctx.fillStyle = "#111111";
  ctx.font = "bold 16px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Powered by UpinPay \uD83D\uDEE1\uFE0F", width / 2, height - 30);

  ctx.font = "11px sans-serif";
  ctx.fillStyle = "#333333";
  ctx.fillText("Aman & Terpercaya", width / 2, height - 12);

  return canvas.toBuffer("image/png");
}

function formatTelegramText(payload: InvoiceImagePayload): string {
  const emoji = getStatusEmoji(payload.status);
  const statusLabel = getStatusLabel(payload.status);
  const dateTime = new Date().toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return `\u2554\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2557
   \uD83C\uDFEA UpinPay - Payment Gateway
\u255A\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u255D

\uD83D\uDCCB Invoice Details
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501

\uD83D\uDC64 Nama: ${payload.customerName || "-"}
\uD83D\uDCF1 WhatsApp: ${payload.customerPhone || "-"}
\uD83D\uDCB0 Nominal: ${formatCurrency(payload.amount)}
\uD83C\uDD94 Invoice: ${payload.transactionId}
\uD83D\uDCB3 Metode: ${payload.paymentMethod || "QRIS"}
\uD83D\uDCCB Status: ${emoji} ${statusLabel}

\u23F0 ${dateTime}
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
Powered by UpinPay \uD83D\uDEE1\uFE0F`;
}

export async function POST(request: NextRequest) {
  try {
    const body: InvoiceImagePayload = await request.json();
    const { transactionId, amount, status, customerName, customerPhone, paymentMethod } = body;

    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_ADMIN_ID) {
      return NextResponse.json(
        { error: "Telegram configuration missing" },
        { status: 500 }
      );
    }

    if (!transactionId || !amount || !status) {
      return NextResponse.json(
        { error: "Missing required fields: transactionId, amount, status" },
        { status: 400 }
      );
    }

    // Generate invoice image
    const imageBuffer = generateInvoiceImage({
      transactionId,
      amount,
      status,
      customerName: customerName || "-",
      customerPhone: customerPhone || "-",
      paymentMethod: paymentMethod || "QRIS",
    });

    // Send photo to Telegram using sendPhoto with multipart/form-data
    const formData = new FormData();
    formData.append("chat_id", TELEGRAM_ADMIN_ID);
    formData.append("photo", new Blob([imageBuffer], { type: "image/png" }), "invoice.png");
    formData.append("caption", formatTelegramText({
      transactionId,
      amount,
      status,
      customerName: customerName || "-",
      customerPhone: customerPhone || "-",
      paymentMethod: paymentMethod || "QRIS",
    }));
    formData.append("parse_mode", "HTML");

    const telegramPhotoUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendPhoto`;
    const photoResponse = await fetch(telegramPhotoUrl, {
      method: "POST",
      body: formData,
    });

    const photoData = await photoResponse.json();

    if (!photoData.ok) {
      console.error("Telegram sendPhoto API error:", photoData);
      // Fallback: send text-only message
      const telegramTextUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
      const textResponse = await fetch(telegramTextUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          chat_id: TELEGRAM_ADMIN_ID,
          text: formatTelegramText({
            transactionId,
            amount,
            status,
            customerName: customerName || "-",
            customerPhone: customerPhone || "-",
            paymentMethod: paymentMethod || "QRIS",
          }),
          parse_mode: "HTML",
        }),
      });
      const textData = await textResponse.json();

      if (!textData.ok) {
        console.error("Telegram sendMessage API error:", textData);
        return NextResponse.json(
          { error: "Failed to send Telegram notification", photoError: photoData, textError: textData },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        message: "Notification sent (text only, image failed)",
        imageSent: false,
        textSent: true,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Invoice image sent to Telegram",
      imageSent: true,
      textSent: true,
    });
  } catch (error) {
    console.error("Invoice image generation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

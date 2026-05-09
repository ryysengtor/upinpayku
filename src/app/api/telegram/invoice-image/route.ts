import { NextRequest, NextResponse } from "next/server";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import fs from "fs";
import path from "path";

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
      return "#F59E0B";
    case "success":
      return "#10B981";
    case "expired":
      return "#EF4444";
    default:
      return "#6B7280";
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

async function generateInvoiceImage(payload: InvoiceImagePayload): Promise<Buffer> {
  const width = 600;
  const height = 900;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  // Background
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, width, height);

  // Try to load and draw the real Upin Ipin image
  let hasCharacterImage = false;
  try {
    const imagePath = path.join(process.cwd(), "public", "upinipin-real.jpeg");
    if (fs.existsSync(imagePath)) {
      const characterImg = await loadImage(imagePath);
      hasCharacterImage = true;

      // Draw character image as semi-transparent background in header
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, width, 160);
      ctx.clip();
      const imgAspect = characterImg.width / characterImg.height;
      let drawWidth = width;
      let drawHeight = width / imgAspect;
      if (drawHeight < 160) { drawHeight = 160; drawWidth = 160 * imgAspect; }
      const dx = (width - drawWidth) / 2;
      const dy = (160 - drawHeight) / 2;
      ctx.globalAlpha = 0.3;
      ctx.drawImage(characterImg, dx, dy, drawWidth, drawHeight);
      ctx.globalAlpha = 1.0;
      ctx.restore();

      // Yellow overlay
      ctx.fillStyle = "rgba(255, 217, 61, 0.85)";
      ctx.fillRect(0, 0, width, 160);

      // Character thumbnails
      ctx.save();
      ctx.beginPath(); ctx.arc(80, 130, 45, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(characterImg, 0, 0, characterImg.width * 0.4, characterImg.height, 35, 85, 90, 90);
      ctx.restore();

      ctx.save();
      ctx.beginPath(); ctx.arc(520, 130, 45, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(characterImg, characterImg.width * 0.6, 0, characterImg.width * 0.4, characterImg.height, 475, 85, 90, 90);
      ctx.restore();

      // Borders for character thumbnails
      ctx.strokeStyle = "#111111"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(80, 130, 45, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(520, 130, 45, 0, Math.PI * 2); ctx.stroke();
    }
  } catch {}

  if (!hasCharacterImage) {
    ctx.fillStyle = "#FFD93D";
    ctx.fillRect(0, 0, width, 160);
  }

  // Header border
  ctx.strokeStyle = "#111111"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 160); ctx.lineTo(width, 160); ctx.stroke();

  // Header text
  ctx.fillStyle = "#111111";
  ctx.font = "bold 36px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("UpinPay", width / 2, 55);
  ctx.font = "16px sans-serif"; ctx.fillStyle = "#333333";
  ctx.fillText("Payment Gateway", width / 2, 80);
  ctx.font = "14px sans-serif"; ctx.fillStyle = "#111111";
  ctx.fillText("\uD83D\uDEE1\uFE0F Secure Payment", width / 2, 105);

  if (hasCharacterImage) {
    ctx.font = "bold 12px sans-serif"; ctx.fillStyle = "#111111";
    ctx.fillText("\uD83D\uDC46 Scan Yuk!            Bayar Sini! \uD83D\uDC46", width / 2, 140);
  }

  // Invoice title
  const titleY = 200;
  ctx.fillStyle = "#111111"; ctx.font = "bold 26px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("Invoice Details", width / 2, titleY);

  // Status badge
  const statusColor = getStatusColor(payload.status);
  const statusLabel = getStatusLabel(payload.status);
  const statusEmoji = getStatusEmoji(payload.status);
  const badgeText = `${statusEmoji} ${statusLabel}`;
  ctx.font = "bold 18px sans-serif";
  const badgeWidth = ctx.measureText(badgeText).width + 36;
  const badgeX = width / 2 - badgeWidth / 2;
  const badgeY = titleY + 14;

  ctx.fillStyle = statusColor;
  ctx.beginPath();
  const br = 10;
  ctx.moveTo(badgeX + br, badgeY);
  ctx.lineTo(badgeX + badgeWidth - br, badgeY);
  ctx.quadraticCurveTo(badgeX + badgeWidth, badgeY, badgeX + badgeWidth, badgeY + br);
  ctx.lineTo(badgeX + badgeWidth, badgeY + 34 - br);
  ctx.quadraticCurveTo(badgeX + badgeWidth, badgeY + 34, badgeX + badgeWidth - br, badgeY + 34);
  ctx.lineTo(badgeX + br, badgeY + 34);
  ctx.quadraticCurveTo(badgeX, badgeY + 34, badgeX, badgeY + 34 - br);
  ctx.lineTo(badgeX, badgeY + br);
  ctx.quadraticCurveTo(badgeX, badgeY, badgeX + br, badgeY);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#111111"; ctx.lineWidth = 2; ctx.stroke();

  ctx.fillStyle = "#FFFFFF"; ctx.font = "bold 16px sans-serif"; ctx.textAlign = "center";
  ctx.fillText(badgeText, width / 2, badgeY + 23);

  // Divider
  const dividerY = badgeY + 56;
  ctx.strokeStyle = "#E5E7EB"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(40, dividerY); ctx.lineTo(width - 40, dividerY); ctx.stroke();

  // Detail rows
  const startX = 50; const valueX = width - 50;
  let currentY = dividerY + 40; const rowGap = 54;

  function drawRow(label: string, value: string, isLarge = false) {
    if (isLarge) {
      ctx.fillStyle = "#FFF6E9";
      ctx.beginPath();
      const rowBr = 8;
      ctx.moveTo(startX - 10 + rowBr, currentY - 20);
      ctx.lineTo(valueX + 10 - rowBr, currentY - 20);
      ctx.quadraticCurveTo(valueX + 10, currentY - 20, valueX + 10, currentY - 20 + rowBr);
      ctx.lineTo(valueX + 10, currentY + 20 - rowBr);
      ctx.quadraticCurveTo(valueX + 10, currentY + 20, valueX + 10 - rowBr, currentY + 20);
      ctx.lineTo(startX - 10 + rowBr, currentY + 20);
      ctx.quadraticCurveTo(startX - 10, currentY + 20, startX - 10, currentY + 20 - rowBr);
      ctx.lineTo(startX - 10, currentY - 20 + rowBr);
      ctx.quadraticCurveTo(startX - 10, currentY - 20, startX - 10 + rowBr, currentY - 20);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#FFD93D"; ctx.lineWidth = 2; ctx.stroke();
    }

    ctx.fillStyle = "#6B7280"; ctx.font = "14px sans-serif"; ctx.textAlign = "left";
    ctx.fillText(label, startX, currentY);
    ctx.fillStyle = "#111111";
    ctx.font = isLarge ? "bold 30px sans-serif" : "bold 16px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(value, valueX, currentY + (isLarge ? 8 : 0));

    if (!isLarge) {
      ctx.strokeStyle = "#F3F4F6"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(startX, currentY + 16); ctx.lineTo(width - startX, currentY + 16); ctx.stroke();
    }
    currentY += isLarge ? rowGap + 16 : rowGap;
  }

  drawRow("\uD83D\uDC64 Nama", payload.customerName || "-");
  drawRow("\uD83D\uDCF1 WhatsApp", payload.customerPhone || "-");
  drawRow("\uD83D\uDCB0 Nominal", formatCurrency(payload.amount), true);
  drawRow("\uD83C\uDD94 Invoice", payload.transactionId);
  drawRow("\uD83D\uDCB3 Metode", payload.paymentMethod || "QRIS");

  const dateTime = new Date().toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta", year: "numeric", month: "long", day: "numeric",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
  drawRow("\u23F0 Waktu", dateTime);

  // Footer with character watermarks
  try {
    const imagePath = path.join(process.cwd(), "public", "upinipin-real.jpeg");
    if (fs.existsSync(imagePath)) {
      const characterImg = await loadImage(imagePath);
      ctx.save(); ctx.globalAlpha = 0.15;
      ctx.drawImage(characterImg, 0, height - 80, 120, 80);
      ctx.drawImage(characterImg, width - 120, height - 80, 120, 80);
      ctx.globalAlpha = 1.0; ctx.restore();
    }
  } catch {}

  ctx.fillStyle = "#FFD93D"; ctx.fillRect(0, height - 70, width, 70);
  ctx.fillStyle = "#111111"; ctx.fillRect(0, height - 72, width, 2);
  ctx.fillStyle = "#111111"; ctx.font = "bold 18px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("Powered by UpinPay \uD83D\uDEE1\uFE0F", width / 2, height - 38);
  ctx.font = "12px sans-serif"; ctx.fillStyle = "#333333";
  ctx.fillText("Aman & Terpercaya \u2022 QRIS Payment Gateway", width / 2, height - 16);

  return canvas.toBuffer("image/png");
}

function formatTelegramText(payload: InvoiceImagePayload): string {
  const emoji = getStatusEmoji(payload.status);
  const statusLabel = getStatusLabel(payload.status);
  const dateTime = new Date().toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta", year: "numeric", month: "long", day: "numeric",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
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
Powered by UpinPay \uD83D\uDEE1\uFE0F \u2022 Aman & Terpercaya`;
}

export async function POST(request: NextRequest) {
  try {
    const body: InvoiceImagePayload = await request.json();
    const { transactionId, amount, status, customerName, customerPhone, paymentMethod } = body;

    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_ADMIN_ID) {
      return NextResponse.json({ error: "Telegram configuration missing" }, { status: 500 });
    }

    if (!transactionId || !amount || !status) {
      return NextResponse.json({ error: "Missing required fields: transactionId, amount, status" }, { status: 400 });
    }

    const imageBuffer = await generateInvoiceImage({
      transactionId, amount, status,
      customerName: customerName || "-",
      customerPhone: customerPhone || "-",
      paymentMethod: paymentMethod || "QRIS",
    });

    const formData = new FormData();
    formData.append("chat_id", TELEGRAM_ADMIN_ID);
    formData.append("photo", new Blob([imageBuffer], { type: "image/png" }), "invoice.png");
    formData.append("caption", formatTelegramText({
      transactionId, amount, status,
      customerName: customerName || "-",
      customerPhone: customerPhone || "-",
      paymentMethod: paymentMethod || "QRIS",
    }));
    formData.append("parse_mode", "HTML");

    const telegramPhotoUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendPhoto`;
    const photoResponse = await fetch(telegramPhotoUrl, { method: "POST", body: formData });
    const photoData = await photoResponse.json();

    if (!photoData.ok) {
      console.error("Telegram sendPhoto API error:", photoData);
      const telegramTextUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
      const textResponse = await fetch(telegramTextUrl, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({
          chat_id: TELEGRAM_ADMIN_ID,
          text: formatTelegramText({
            transactionId, amount, status,
            customerName: customerName || "-", customerPhone: customerPhone || "-",
            paymentMethod: paymentMethod || "QRIS",
          }),
          parse_mode: "HTML",
        }),
      });
      const textData = await textResponse.json();
      if (!textData.ok) {
        return NextResponse.json({ error: "Failed to send Telegram notification", photoError: photoData, textError: textData }, { status: 500 });
      }
      return NextResponse.json({ success: true, message: "Notification sent (text only, image failed)", imageSent: false, textSent: true });
    }

    return NextResponse.json({ success: true, message: "Invoice image sent to Telegram", imageSent: true, textSent: true });
  } catch (error) {
    console.error("Invoice image generation error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

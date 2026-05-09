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

async function generateInvoiceImage(payload: {
  transactionId: string;
  amount: number;
  status: string;
  customerName: string;
  customerPhone: string;
  paymentMethod: string;
}): Promise<Buffer | null> {
  try {
    // Dynamic import — @napi-rs/canvas is optional and may not be available on all platforms (e.g. Termux)
    const { createCanvas, loadImage } = await import("@napi-rs/canvas");
    const fs = await import("fs");
    const path = await import("path");

    function getStatusColor(status: string): string {
      switch (status) {
        case "pending":
          return "#F59E0B";
        case "success":
        case "paid":
          return "#10B981";
        case "expired":
          return "#EF4444";
        default:
          return "#6B7280";
      }
    }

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

        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, width, 160);
        ctx.clip();
        const imgAspect = characterImg.width / characterImg.height;
        let drawWidth = width;
        let drawHeight = width / imgAspect;
        if (drawHeight < 160) {
          drawHeight = 160;
          drawWidth = 160 * imgAspect;
        }
        const dx = (width - drawWidth) / 2;
        const dy = (160 - drawHeight) / 2;
        ctx.globalAlpha = 0.3;
        ctx.drawImage(characterImg, dx, dy, drawWidth, drawHeight);
        ctx.globalAlpha = 1.0;
        ctx.restore();

        ctx.fillStyle = "rgba(255, 217, 61, 0.85)";
        ctx.fillRect(0, 0, width, 160);

        ctx.save();
        ctx.beginPath();
        ctx.arc(80, 130, 45, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(characterImg, 0, 0, characterImg.width * 0.4, characterImg.height, 35, 85, 90, 90);
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.arc(520, 130, 45, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(characterImg, characterImg.width * 0.6, 0, characterImg.width * 0.4, characterImg.height, 475, 85, 90, 90);
        ctx.restore();

        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(80, 130, 45, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(520, 130, 45, 0, Math.PI * 2);
        ctx.stroke();
      }
    } catch {}

    if (!hasCharacterImage) {
      ctx.fillStyle = "#FFD93D";
      ctx.fillRect(0, 0, width, 160);
    }

    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 160);
    ctx.lineTo(width, 160);
    ctx.stroke();

    ctx.fillStyle = "#111111";
    ctx.font = "bold 36px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("UpinPay", width / 2, 55);

    ctx.font = "16px sans-serif";
    ctx.fillStyle = "#333333";
    ctx.fillText("Payment Gateway", width / 2, 80);

    ctx.font = "14px sans-serif";
    ctx.fillStyle = "#111111";
    ctx.fillText("🛡️ Secure Payment", width / 2, 105);

    if (hasCharacterImage) {
      ctx.font = "bold 12px sans-serif";
      ctx.fillStyle = "#111111";
      ctx.fillText("👆 Scan Yuk!            Bayar Sini! 👆", width / 2, 140);
    }

    const titleY = 200;
    ctx.fillStyle = "#111111";
    ctx.font = "bold 26px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Invoice Details", width / 2, titleY);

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
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(badgeText, width / 2, badgeY + 23);

    const dividerY = badgeY + 56;
    ctx.strokeStyle = "#E5E7EB";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(40, dividerY);
    ctx.lineTo(width - 40, dividerY);
    ctx.stroke();

    const startX = 50;
    const valueX = width - 50;
    let currentY = dividerY + 40;
    const rowGap = 54;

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
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#FFD93D";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.fillStyle = "#6B7280";
      ctx.font = "14px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(label, startX, currentY);

      ctx.fillStyle = "#111111";
      if (isLarge) {
        ctx.font = "bold 30px sans-serif";
      } else {
        ctx.font = "bold 16px sans-serif";
      }
      ctx.textAlign = "right";
      ctx.fillText(value, valueX, currentY + (isLarge ? 8 : 0));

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

    drawRow("👤 Nama", payload.customerName || "-");
    drawRow("📱 WhatsApp", payload.customerPhone || "-");
    drawRow("💰 Nominal", formatCurrency(payload.amount), true);
    drawRow("🔑 Invoice", payload.transactionId);
    drawRow("💳 Metode", payload.paymentMethod || "QRIS");

    const dateTime = new Date().toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    drawRow("⏰ Waktu", dateTime);

    // Footer
    try {
      const imagePath = path.join(process.cwd(), "public", "upinipin-real.jpeg");
      if (fs.existsSync(imagePath)) {
        const characterImg = await loadImage(imagePath);
        ctx.save();
        ctx.globalAlpha = 0.15;
        ctx.drawImage(characterImg, 0, height - 80, 120, 80);
        ctx.drawImage(characterImg, width - 120, height - 80, 120, 80);
        ctx.globalAlpha = 1.0;
        ctx.restore();
      }
    } catch {}

    ctx.fillStyle = "#FFD93D";
    ctx.fillRect(0, height - 70, width, 70);
    ctx.fillStyle = "#111111";
    ctx.fillRect(0, height - 72, width, 2);
    ctx.fillStyle = "#111111";
    ctx.font = "bold 18px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Powered by UpinPay 🛡️", width / 2, height - 38);
    ctx.font = "12px sans-serif";
    ctx.fillStyle = "#333333";
    ctx.fillText("Aman & Terpercaya • QRIS Payment Gateway", width / 2, height - 16);

    return canvas.toBuffer("image/png");
  } catch (error) {
    console.error("Invoice image generation failed (optional dependency @napi-rs/canvas may not be available):", error);
    return null;
  }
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
      paymentMethod,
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

🏠 _Payment Gateway Terpercaya_
━━━━━━━━━━━━━━━━━━━━

💰 *Nominal:* ${formatCurrency(amount)}
🔑 *Transaction ID:* \`${transactionId}\`
💳 *Metode:* ${paymentMethod || "QRIS V1"}
${customerName ? `👤 *Nama:* ${customerName}` : ""}
${customerPhone ? `📱 *WhatsApp:* ${customerPhone}` : ""}
📋 *Status:* ${emoji} ${statusLabel}

⏰ _${new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}_

━━━━━━━━━━━━━━━━━━━━
🛡️ Powered by UpinPay • Aman & Terpercaya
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

    // Try to send invoice image (optional — graceful fallback if @napi-rs/canvas is not available)
    let imageSent = false;
    if (status === "pending" || status === "success" || status === "expired") {
      try {
        const imageBuffer = await generateInvoiceImage({
          transactionId,
          amount,
          status,
          customerName: customerName || "-",
          customerPhone: customerPhone || "-",
          paymentMethod: paymentMethod || "QRIS",
        });

        if (imageBuffer) {
          const formData = new FormData();
          formData.append("chat_id", TELEGRAM_ADMIN_ID);
          formData.append("photo", new Blob([imageBuffer], { type: "image/png" }), "invoice.png");
          formData.append("caption", message);
          formData.append("parse_mode", "HTML");

          const telegramPhotoUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendPhoto`;
          const photoResponse = await fetch(telegramPhotoUrl, { method: "POST", body: formData });
          const photoData = await photoResponse.json();

          if (photoData.ok) {
            imageSent = true;
          } else {
            console.error("Telegram sendPhoto error:", photoData);
          }
        }
      } catch (imageError) {
        console.error("Invoice image send failed (non-fatal):", imageError);
      }
    }

    return NextResponse.json({
      success: true,
      message: "Notification sent",
      imageSent,
    });
  } catch (error) {
    console.error("Telegram notify error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

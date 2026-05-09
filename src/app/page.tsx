"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { QRCodeCanvas } from "qrcode.react";
import { useUpinPayStore } from "@/lib/store";
import {
  Shield,
  Copy,
  Check,
  Download,
  RefreshCw,
  Clock,
  QrCode,
  CreditCard,
  MessageCircle,
  Users,
  ChevronDown,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Zap,
  Banknote,
  Loader2,
  Phone,
  User,
  Timer,
} from "lucide-react";

/* ============================================================
   CONSTANTS
   ============================================================ */

const QUICK_AMOUNTS = [1000, 2000, 5000, 10000, 20000, 50000, 100000, 250000];

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/* ============================================================
   CONFETTI COMPONENT
   ============================================================ */

function Confetti() {
  const colors = ["#FFD93D", "#4CAF50", "#3B82F6", "#FF6B6B", "#A855F7", "#F97316", "#06B6D4"];
  const shapes = ["circle", "square", "triangle"];
  const pieces = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    color: colors[Math.floor(Math.random() * colors.length)],
    delay: `${Math.random() * 2}s`,
    duration: `${2 + Math.random() * 3}s`,
    size: 6 + Math.random() * 10,
    shape: shapes[Math.floor(Math.random() * shapes.length)],
  }));

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {pieces.map((piece) => (
        <div
          key={piece.id}
          className="confetti-piece"
          style={{
            left: piece.left,
            width: `${piece.size}px`,
            height: `${piece.size}px`,
            backgroundColor: piece.color,
            animationDelay: piece.delay,
            animationDuration: piece.duration,
            borderRadius: piece.shape === "circle" ? "50%" : piece.shape === "triangle" ? "0" : "2px",
            clipPath: piece.shape === "triangle" ? "polygon(50% 0%, 0% 100%, 100% 100%)" : undefined,
          }}
        />
      ))}
    </div>
  );
}

/* ============================================================
   COUNTDOWN TIMER COMPONENT
   ============================================================ */

function CountdownTimer({ expiredAt }: { expiredAt: string }) {
  const [timeLeft, setTimeLeft] = useState({ minutes: 0, seconds: 0, total: 0 });
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const calculateTime = () => {
      const now = new Date().getTime();
      const expired = new Date(expiredAt).getTime();
      const diff = expired - now;

      if (diff <= 0) {
        setIsExpired(true);
        setTimeLeft({ minutes: 0, seconds: 0, total: 0 });
        return;
      }

      setTimeLeft({
        minutes: Math.floor(diff / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
        total: diff,
      });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [expiredAt]);

  const progressPercent = isExpired
    ? 0
    : Math.min(100, (timeLeft.total / (15 * 60 * 1000)) * 100);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-1.5">
        <Timer className="w-4 h-4 text-[#111]" />
        <span className="font-baloo text-sm font-bold text-[#111]">
          {isExpired ? "Waktu Habis!" : "Sisa Waktu:"}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <div className="neo-card-sm bg-white px-3 py-1.5 flex items-center gap-1">
          <span className="font-baloo text-2xl font-bold text-[#111]">
            {String(timeLeft.minutes).padStart(2, "0")}
          </span>
          <span className="text-xs text-gray-500">menit</span>
        </div>
        <span className="font-baloo text-2xl font-bold text-[#111] animate-pulse">:</span>
        <div className="neo-card-sm bg-white px-3 py-1.5 flex items-center gap-1">
          <span className="font-baloo text-2xl font-bold text-[#111]">
            {String(timeLeft.seconds).padStart(2, "0")}
          </span>
          <span className="text-xs text-gray-500">detik</span>
        </div>
      </div>
      <div className="w-full h-2 bg-[#FFF6E9] rounded-full border border-[#111] overflow-hidden mt-1">
        <motion.div
          className="h-full rounded-full"
          style={{
            backgroundColor: isExpired ? "#EF4444" : timeLeft.total < 60000 ? "#F97316" : "#4CAF50",
          }}
          initial={{ width: "100%" }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 1, ease: "linear" }}
        />
      </div>
    </div>
  );
}

/* ============================================================
   STATUS BADGE COMPONENT
   ============================================================ */

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; className: string; icon: React.ReactNode }> = {
    pending: { label: "PENDING", className: "badge-pending", icon: <Clock className="w-3.5 h-3.5" /> },
    paid: { label: "BERHASIL", className: "badge-success", icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
    success: { label: "BERHASIL", className: "badge-success", icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
    expired: { label: "EXPIRED", className: "badge-expired", icon: <XCircle className="w-3.5 h-3.5" /> },
    cancel: { label: "DIBATALKAN", className: "badge-expired", icon: <XCircle className="w-3.5 h-3.5" /> },
  };
  const c = config[status] || config.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${c.className}`}>
      {c.icon} {c.label}
    </span>
  );
}

/* ============================================================
   COPY BUTTON COMPONENT
   ============================================================ */

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={handleCopy} className="neo-card-sm flex items-center gap-1 px-2.5 py-1 bg-[#FFD93D] hover:bg-[#FFD93D]/80 text-[#111] text-xs font-bold transition-colors">
      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
      {copied ? "Tersalin!" : "Salin"}
    </button>
  );
}

/* ============================================================
   SKELETON LOADING
   ============================================================ */

function SkeletonCard() {
  return (
    <div className="neo-card bg-white p-6 space-y-4">
      <div className="qr-shimmer h-6 w-3/4 rounded-lg" />
      <div className="qr-shimmer h-4 w-1/2 rounded-lg" />
      <div className="qr-shimmer h-48 w-48 mx-auto rounded-xl" />
      <div className="qr-shimmer h-10 w-full rounded-lg" />
      <div className="qr-shimmer h-10 w-full rounded-lg" />
    </div>
  );
}

/* ============================================================
   HEADER
   ============================================================ */

function Header() {
  return (
    <header className="sticky top-0 z-40 glass border-b-[3px] border-[#111]">
      <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl border-2 border-[#111] bg-[#FFD93D] flex items-center justify-center overflow-hidden shadow-[2px_2px_0px_#111]">
            <img src="/upinpay-logo.png" alt="UpinPay" className="w-full h-full object-cover"
              onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; if(t.parentElement) t.parentElement.innerHTML='<span class="font-baloo text-lg font-bold text-[#111]">U</span>'; }}
            />
          </div>
          <div>
            <h1 className="font-baloo text-xl font-bold text-[#111] leading-tight">UpinPay</h1>
            <p className="text-[10px] font-poppins text-gray-500 leading-tight">Payment Gateway</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 neo-card-sm bg-[#4CAF50]/10 px-2.5 py-1.5">
          <Shield className="w-3.5 h-3.5 text-[#4CAF50]" />
          <span className="text-[10px] font-bold text-[#4CAF50]">Aman & Terpercaya</span>
        </div>
      </div>
    </header>
  );
}

/* ============================================================
   HERO — UPIN IPIN BANNER
   ============================================================ */

function Hero() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="relative overflow-hidden border-b-[3px] border-[#111]"
    >
      {/* Banner Image */}
      <div className="relative w-full">
        <img
          src="/upinipin-banner.png"
          alt="Upin Ipin Banner"
          className="w-full h-48 sm:h-56 object-cover"
          onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; }}
        />
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#FFF6E9] via-transparent to-transparent" />
      </div>

      {/* Floating mascot */}
      <motion.div
        className="absolute -bottom-4 right-4 z-10"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="w-20 h-20 rounded-2xl border-[3px] border-[#111] bg-white overflow-hidden shadow-[3px_3px_0px_#111]">
          <img src="/upinipin-mascot.png" alt="Mascot" className="w-full h-full object-cover"
            onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; if(t.parentElement) t.parentElement.innerHTML='<span class="text-3xl flex items-center justify-center h-full">👦🏻</span>'; }}
          />
        </div>
        <div className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-[#4CAF50] border-2 border-[#111] flex items-center justify-center">
          <Sparkles className="w-2.5 h-2.5 text-white" />
        </div>
      </motion.div>

      {/* Text overlay */}
      <div className="absolute bottom-0 left-0 right-0 px-4 pb-3 pt-8 bg-gradient-to-t from-[#FFF6E9] to-transparent">
        <h2 className="font-baloo text-2xl sm:text-3xl font-bold text-[#111] drop-shadow-sm">
          Bayar Apa-Apa, Senang Je! 🎉
        </h2>
        <p className="font-poppins text-xs text-[#111]/70">
          Payment gateway terpercaya dengan QRIS
        </p>
      </div>
    </motion.section>
  );
}

/* ============================================================
   PAYMENT FORM — QRIS ONLY, REQUIRED FIELDS
   ============================================================ */

function PaymentForm() {
  const {
    amount, setAmount,
    customerInfo, setCustomerInfo,
    qrisVersion, setQrisVersion,
    qrisType, setQrisType,
    setStatus, setPaymentData, setView, setError,
    setSelectedMethod,
  } = useUpinPayStore();

  const [isLoading, setIsLoading] = useState(false);
  const [customAmount, setCustomAmount] = useState("");
  const [showVersionSelect, setShowVersionSelect] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Force QRIS only
  useEffect(() => { setSelectedMethod("QRIS"); }, [setSelectedMethod]);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!customerInfo.name.trim()) errs.name = "Nama wajib diisi!";
    if (!customerInfo.phone.trim()) errs.phone = "No. WhatsApp wajib diisi!";
    else if (!/^0[0-9]{8,13}$/.test(customerInfo.phone.replace(/[\s\-]/g, ""))) errs.phone = "Format no. WhatsApp tidak valid!";
    const finalAmount = customAmount ? parseInt(customAmount) : amount;
    if (!finalAmount || finalAmount < 1) errs.amount = "Masukkan nominal pembayaran!";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleGeneratePayment = async () => {
    if (!validate()) return;

    setIsLoading(true);
    setError(null);

    try {
      const finalAmount = customAmount ? parseInt(customAmount) : amount;
      setStatus("loading");

      const response = await fetch("/api/payment/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          version: qrisVersion,
          amount: finalAmount,
          useUniqueCode: true,
          packageIds: ["com.orderkuota.app"],
          expiredInMinutes: 15,
          qrType: qrisType,
          paymentMethod: "qris",
          useQris: true,
        }),
      });

      const data = await response.json();
      if (!response.ok || data.error) throw new Error(data.error || "Gagal membuat pembayaran");

      setPaymentData(data.data);
      setStatus("pending");
      setView("payment");

      // Telegram notification
      try {
        await fetch("/api/telegram/notify", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            transactionId: data.data.transactionId,
            amount: data.data.totalAmount,
            status: "pending",
            customerName: customerInfo.name,
            customerPhone: customerInfo.phone,
            customerEmail: customerInfo.email,
            paymentMethod: "QRIS",
            productName: customerInfo.productName,
          }),
        });
      } catch { /* silent */ }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
      setStatus("error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="max-w-lg mx-auto px-4 py-6 space-y-5"
    >
      {/* QRIS Version Selector — REQUIRED */}
      <div className="neo-card bg-white p-4">
        <div className="flex items-center gap-2 mb-3">
          <Zap className="w-4 h-4 text-[#FFD93D]" />
          <span className="font-baloo text-sm font-bold text-[#111]">Pilih Versi QRIS *</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => { setQrisVersion("v1"); if(qrisType === "static") setQrisType("dynamic"); }}
            className={`neo-card-sm px-3 py-3 text-center transition-all ${
              qrisVersion === "v1" ? "bg-[#4CAF50] text-white border-[#111] shadow-[2px_2px_0px_#111]" : "bg-[#FFF6E9] text-[#111] hover:bg-[#FFD93D]/50"
            }`}
          >
            <div className="font-baloo text-sm font-bold">QRIS V1</div>
            <div className="text-[10px] font-poppins opacity-80">Simple Mode</div>
          </button>
          <button
            onClick={() => setQrisVersion("v2")}
            className={`neo-card-sm px-3 py-3 text-center transition-all ${
              qrisVersion === "v2" ? "bg-[#4CAF50] text-white border-[#111] shadow-[2px_2px_0px_#111]" : "bg-[#FFF6E9] text-[#111] hover:bg-[#FFD93D]/50"
            }`}
          >
            <div className="font-baloo text-sm font-bold">QRIS V2</div>
            <div className="text-[10px] font-poppins opacity-80">Advanced Mode</div>
          </button>
        </div>
        {/* V2: Dynamic/Static */}
        <AnimatePresence>
          {qrisVersion === "v2" && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-2 gap-2 mt-2">
                <button
                  onClick={() => setQrisType("dynamic")}
                  className={`neo-card-sm px-3 py-2 text-center text-xs font-bold transition-all ${
                    qrisType === "dynamic" ? "bg-[#3B82F6] text-white border-[#111] shadow-[2px_2px_0px_#111]" : "bg-[#FFF6E9] text-[#111]"
                  }`}
                >
                  🔄 Dynamic
                </button>
                <button
                  onClick={() => setQrisType("static")}
                  className={`neo-card-sm px-3 py-2 text-center text-xs font-bold transition-all ${
                    qrisType === "static" ? "bg-[#3B82F6] text-white border-[#111] shadow-[2px_2px_0px_#111]" : "bg-[#FFF6E9] text-[#111]"
                  }`}
                >
                  📌 Static
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <p className="text-[10px] text-gray-400 mt-2 font-poppins">
          Versi sekarang: <strong>{qrisVersion.toUpperCase()}</strong>{qrisVersion === "v2" ? ` (${qrisType})` : ""}
        </p>
      </div>

      {/* Customer Info — Name & WhatsApp REQUIRED */}
      <div className="neo-card bg-white p-4 space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <User className="w-4 h-4 text-[#3B82F6]" />
          <span className="font-baloo text-sm font-bold text-[#111]">Data Pembayar *</span>
        </div>
        <div>
          <label className="font-poppins text-xs font-semibold text-[#111] mb-1 block">
            Nama Lengkap <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Masukkan nama kamu..."
              value={customerInfo.name}
              onChange={(e) => { setCustomerInfo({ name: e.target.value }); if(errors.name) setErrors({...errors, name: ""}); }}
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border-2 font-poppins text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FFD93D] ${
                errors.name ? "border-red-400 bg-red-50/50" : "border-[#111] bg-[#FFF6E9]/50"
              }`}
            />
          </div>
          {errors.name && <p className="text-red-500 text-[10px] font-poppins mt-1">{errors.name}</p>}
        </div>
        <div>
          <label className="font-poppins text-xs font-semibold text-[#111] mb-1 block">
            No. WhatsApp <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="tel"
              placeholder="08xxxxxxxxxx"
              value={customerInfo.phone}
              onChange={(e) => { setCustomerInfo({ phone: e.target.value }); if(errors.phone) setErrors({...errors, phone: ""}); }}
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border-2 font-poppins text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FFD93D] ${
                errors.phone ? "border-red-400 bg-red-50/50" : "border-[#111] bg-[#FFF6E9]/50"
              }`}
            />
          </div>
          {errors.phone && <p className="text-red-500 text-[10px] font-poppins mt-1">{errors.phone}</p>}
        </div>
        <div>
          <label className="font-poppins text-xs font-semibold text-[#111] mb-1 block">
            Email <span className="text-gray-400">(opsional)</span>
          </label>
          <input
            type="email"
            placeholder="email@contoh.com"
            value={customerInfo.email}
            onChange={(e) => setCustomerInfo({ email: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border-2 border-[#111] bg-[#FFF6E9]/50 font-poppins text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FFD93D]"
          />
        </div>
        <div>
          <label className="font-poppins text-xs font-semibold text-[#111] mb-1 block">
            Nama Produk <span className="text-gray-400">(opsional)</span>
          </label>
          <input
            type="text"
            placeholder="Contoh: Top Up Game"
            value={customerInfo.productName}
            onChange={(e) => setCustomerInfo({ productName: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border-2 border-[#111] bg-[#FFF6E9]/50 font-poppins text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FFD93D]"
          />
        </div>
      </div>

      {/* Amount Selection — No minimum */}
      <div className="neo-card bg-white p-4">
        <div className="flex items-center gap-2 mb-3">
          <Banknote className="w-4 h-4 text-[#4CAF50]" />
          <span className="font-baloo text-sm font-bold text-[#111]">Nominal Pembayaran</span>
        </div>
        <div className="grid grid-cols-4 gap-2 mb-3">
          {QUICK_AMOUNTS.map((amt) => (
            <button
              key={amt}
              onClick={() => { setAmount(amt); setCustomAmount(""); if(errors.amount) setErrors({...errors, amount: ""}); }}
              className={`neo-card-sm px-1.5 py-2 text-center text-[10px] font-bold transition-all ${
                amount === amt && !customAmount
                  ? "bg-[#FFD93D] text-[#111]"
                  : "bg-[#FFF6E9] text-[#111] hover:bg-[#FFD93D]/50"
              }`}
            >
              {formatCurrency(amt)}
            </button>
          ))}
        </div>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[#111]">Rp</span>
          <input
            type="number"
            placeholder="Masukkan nominal lain..."
            value={customAmount}
            onChange={(e) => { setCustomAmount(e.target.value); if(e.target.value) setAmount(0); if(errors.amount) setErrors({...errors, amount: ""}); }}
            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border-2 font-poppins text-sm font-medium text-[#111] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FFD93D] focus:border-[#FFD93D] ${
              errors.amount ? "border-red-400 bg-red-50/50" : "border-[#111] bg-[#FFF6E9]/50"
            }`}
          />
        </div>
        {errors.amount && <p className="text-red-500 text-[10px] font-poppins mt-1">{errors.amount}</p>}
      </div>

      {/* QRIS Method Badge — Only QRIS */}
      <div className="neo-card bg-[#4CAF50]/5 p-4 flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl border-2 border-[#111] bg-[#4CAF50] flex items-center justify-center shadow-[2px_2px_0px_#111]">
          <QrCode className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1">
          <p className="font-baloo text-sm font-bold text-[#111]">Pembayaran via QRIS</p>
          <p className="font-poppins text-[10px] text-gray-500">Scan QR dari e-wallet manapun — DANA, OVO, GoPay, ShopeePay, dll</p>
        </div>
        <div className="px-2 py-1 rounded-full bg-[#4CAF50] text-white text-[9px] font-bold border border-[#111]">
          QRIS
        </div>
      </div>

      {/* Pay Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleGeneratePayment}
        disabled={isLoading}
        className="w-full neo-btn bg-gradient-to-r from-[#4CAF50] to-emerald-500 text-white py-4 font-baloo text-lg font-bold flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <><Loader2 className="w-5 h-5 animate-spin" /> Memproses...</>
        ) : (
          <><QrCode className="w-5 h-5" /> Bayar QRIS — {formatCurrency(customAmount ? parseInt(customAmount) || 0 : amount)}</>
        )}
      </motion.button>
    </motion.section>
  );
}

/* ============================================================
   PAYMENT DETAIL / QRIS SECTION
   ============================================================ */

function PaymentDetail() {
  const {
    paymentData, status, setStatus, setView,
    customerInfo, isPolling, setIsPolling,
  } = useUpinPayStore();

  const qrCanvasRef = useRef<HTMLDivElement>(null);
  const [isChecking, setIsChecking] = useState(false);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  const expiredAt = paymentData?.expiredAt ||
    new Date(Date.now() + (paymentData?.expiredInMinutes || 15) * 60 * 1000).toISOString();

  // Auto polling
  useEffect(() => {
    if (!paymentData?.transactionId || status === "paid" || status === "success" || status === "expired") return;
    setIsPolling(true);

    const poll = async () => {
      try {
        const res = await fetch("/api/payment/check-status", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ transactionId: paymentData.transactionId }),
        });
        const data = await res.json();

        if (data.data?.status === "paid" || data.data?.status === "success") {
          setStatus("paid"); setView("success"); setIsPolling(false);
          try { await fetch("/api/telegram/notify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ transactionId: paymentData.transactionId, amount: paymentData.totalAmount, status: "success", customerName: customerInfo.name, customerPhone: customerInfo.phone, customerEmail: customerInfo.email, paymentMethod: "QRIS", productName: customerInfo.productName }) }); } catch {}
          if (pollingRef.current) clearInterval(pollingRef.current);
        } else if (data.data?.status === "expired" || data.data?.status === "cancel") {
          setStatus("expired"); setView("expired"); setIsPolling(false);
          try { await fetch("/api/telegram/notify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ transactionId: paymentData.transactionId, amount: paymentData.totalAmount, status: "expired", customerName: customerInfo.name, customerPhone: customerInfo.phone, customerEmail: customerInfo.email, paymentMethod: "QRIS", productName: customerInfo.productName }) }); } catch {}
          if (pollingRef.current) clearInterval(pollingRef.current);
        }
      } catch {}
    };

    pollingRef.current = setInterval(poll, 3000);
    poll();
    return () => { if (pollingRef.current) clearInterval(pollingRef.current); setIsPolling(false); };
  }, [paymentData?.transactionId, status]);

  const handleCheckStatus = async () => {
    if (!paymentData?.transactionId || isChecking) return;
    setIsChecking(true);
    try {
      const res = await fetch("/api/payment/check-status", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ transactionId: paymentData.transactionId }) });
      const data = await res.json();
      if (data.data?.status === "paid" || data.data?.status === "success") { setStatus("paid"); setView("success"); }
      else if (data.data?.status === "expired" || data.data?.status === "cancel") { setStatus("expired"); setView("expired"); }
    } catch {} finally { setIsChecking(false); }
  };

  const handleDownloadQR = () => {
    if (!qrCanvasRef.current) return;
    const canvas = qrCanvasRef.current.querySelector("canvas");
    if (!canvas || !paymentData) return;

    const finalCanvas = document.createElement("canvas");
    const ctx = finalCanvas.getContext("2d");
    if (!ctx) return;

    finalCanvas.width = 500; finalCanvas.height = 600;
    ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, 500, 600);
    ctx.strokeStyle = "#111"; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 496, 596);
    ctx.fillStyle = "#FFD93D"; ctx.fillRect(10, 10, 480, 50);
    ctx.fillStyle = "#111"; ctx.font = "bold 24px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("UpinPay - QRIS Payment", 250, 42);
    ctx.drawImage(canvas, 75, 80, 350, 350);
    ctx.fillStyle = "#111"; ctx.font = "bold 28px sans-serif";
    ctx.fillText(formatCurrency(paymentData.totalAmount), 250, 460);
    ctx.font = "14px sans-serif"; ctx.fillStyle = "#666";
    ctx.fillText(`ID: ${paymentData.transactionId}`, 250, 490);
    ctx.fillStyle = "#4CAF50"; ctx.font = "bold 12px sans-serif";
    ctx.fillText("Powered by UpinPay • Aman & Terpercaya", 250, 570);

    const link = document.createElement("a");
    link.download = `UpinPay-QRIS-${paymentData.transactionId.slice(0, 8)}.png`;
    link.href = finalCanvas.toDataURL("image/png");
    link.click();
  };

  if (!paymentData) return <SkeletonCard />;

  return (
    <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
      className="max-w-lg mx-auto px-4 py-6 space-y-4"
    >
      <button onClick={() => useUpinPayStore.getState().reset()}
        className="flex items-center gap-1.5 text-[#111] font-poppins text-sm font-semibold hover:text-[#4CAF50] transition-colors">
        <ArrowLeft className="w-4 h-4" /> Kembali
      </button>

      {/* Transaction Summary */}
      <div className="neo-card bg-white p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-baloo text-lg font-bold text-[#111]">Detail Pembayaran</h3>
          <StatusBadge status={status === "loading" ? "pending" : status} />
        </div>
        <div className="space-y-2.5">
          <div className="flex items-center justify-between py-2 border-b border-[#111]/10">
            <span className="font-poppins text-xs text-gray-500">Nama</span>
            <span className="font-poppins text-sm font-semibold text-[#111]">{customerInfo.name}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-[#111]/10">
            <span className="font-poppins text-xs text-gray-500">No. WhatsApp</span>
            <span className="font-poppins text-sm font-semibold text-[#111]">{customerInfo.phone}</span>
          </div>
          {customerInfo.productName && customerInfo.productName !== "Top Up Digital" && (
            <div className="flex items-center justify-between py-2 border-b border-[#111]/10">
              <span className="font-poppins text-xs text-gray-500">Produk</span>
              <span className="font-poppins text-sm font-semibold text-[#111]">{customerInfo.productName}</span>
            </div>
          )}
          <div className="flex items-center justify-between py-2 border-b border-[#111]/10">
            <span className="font-poppins text-xs text-gray-500">Nominal</span>
            <span className="font-poppins text-sm font-semibold text-[#111]">{formatCurrency(paymentData.totalAmount)}</span>
          </div>
          {paymentData.useUniqueCode && paymentData.uniqueNominal > 0 && (
            <div className="flex items-center justify-between py-2 border-b border-[#111]/10">
              <span className="font-poppins text-xs text-gray-500">Kode Unik</span>
              <span className="font-poppins text-sm font-semibold text-[#4CAF50]">+{formatCurrency(paymentData.uniqueNominal)}</span>
            </div>
          )}
          <div className="flex items-center justify-between py-2 border-b border-[#111]/10">
            <span className="font-poppins text-xs text-gray-500">Transaction ID</span>
            <div className="flex items-center gap-1.5">
              <span className="font-poppins text-xs font-mono font-semibold text-[#111] max-w-[140px] truncate">{paymentData.transactionId}</span>
              <CopyButton text={paymentData.transactionId} />
            </div>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-[#111]/10">
            <span className="font-poppins text-xs text-gray-500">Metode</span>
            <span className="font-poppins text-sm font-semibold text-[#111]">QRIS ({paymentData.qrType?.toUpperCase() || "DYNAMIC"})</span>
          </div>
        </div>
        <CountdownTimer expiredAt={expiredAt} />
      </div>

      {/* QRIS Section — Animated Upin Ipin */}
      {paymentData.qr_string && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: 0.2 }}
          className="neo-card bg-white p-5 overflow-visible relative"
        >
          {/* Upin Ipin Character Left — Pointing */}
          <motion.div
            initial={{ x: -40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5, type: "spring" }}
            className="absolute -left-6 bottom-16 z-20 animate-float-left hidden sm:block"
          >
            <div className="relative">
              <img
                src="/upin-pointing.png"
                alt="Upin"
                className="w-20 h-20 object-contain drop-shadow-lg"
                onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; if(t.parentElement) t.parentElement.innerHTML='<div class="w-16 h-16 rounded-full bg-[#3B82F6] border-2 border-[#111] flex items-center justify-center shadow-[2px_2px_0px_#111]"><span class="text-2xl">👦</span></div>'; }}
              />
              {/* Speech bubble */}
              <div className="animate-speech-bounce absolute -top-8 -right-2 neo-card-sm bg-[#FFD93D] px-2 py-1">
                <span className="font-baloo text-[10px] font-bold text-[#111]">Scan Yuk!</span>
                <div className="absolute -bottom-1 left-3 w-2 h-2 bg-[#FFD93D] border-r border-b border-[#111] transform rotate-45" />
              </div>
            </div>
          </motion.div>

          {/* Upin Ipin Character Right — Waving */}
          <motion.div
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.5, type: "spring" }}
            className="absolute -right-6 bottom-16 z-20 animate-float-right hidden sm:block"
          >
            <div className="relative">
              <img
                src="/upin-waving.png"
                alt="Ipin"
                className="w-20 h-20 object-contain drop-shadow-lg"
                onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; if(t.parentElement) t.parentElement.innerHTML='<div class="w-16 h-16 rounded-full bg-[#EF4444] border-2 border-[#111] flex items-center justify-center shadow-[2px_2px_0px_#111]"><span class="text-2xl">👦</span></div>'; }}
              />
              {/* Speech bubble */}
              <div className="animate-speech-bounce absolute -top-8 -left-4 neo-card-sm bg-[#4CAF50] px-2 py-1" style={{ animationDelay: "0.5s" }}>
                <span className="font-baloo text-[10px] font-bold text-white">Bayar Sini!</span>
                <div className="absolute -bottom-1 right-3 w-2 h-2 bg-[#4CAF50] border-l border-b border-[#111] transform rotate-[-45deg]" />
              </div>
            </div>
          </motion.div>

          {/* Header with scan animation */}
          <div className="text-center mb-4">
            <motion.div
              initial={{ y: -10 }}
              animate={{ y: 0 }}
              transition={{ delay: 0.3, type: "spring" }}
              className="inline-flex items-center gap-2 mb-2"
            >
              <div className="w-8 h-8 rounded-full bg-[#FFD93D] border-2 border-[#111] flex items-center justify-center animate-bounce-point">
                <QrCode className="w-4 h-4 text-[#111]" />
              </div>
              <h3 className="font-baloo text-lg font-bold text-[#111]">Scan QRIS untuk Bayar</h3>
            </motion.div>
            <p className="font-poppins text-xs text-gray-500">Buka e-wallet kamu, scan QR di bawah ini</p>
          </div>

          {/* QR Code with scan line animation */}
          <div className="relative mx-auto w-fit mb-4">
            <div ref={qrCanvasRef}
              className="p-4 rounded-2xl border-[3px] border-[#111] bg-[#FFF6E9]/50 shadow-[3px_3px_0px_#111] relative overflow-hidden animate-scan-pulse">
              <QRCodeCanvas value={paymentData.qr_string} size={240} level="H" bgColor="#FFF6E9" fgColor="#111111" includeMargin={false} />
              {/* Animated scan line */}
              <div className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-[#4CAF50] to-transparent animate-scan-line opacity-60" />
            </div>

            {/* Upin scan character on mobile (smaller, inside) */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.7, type: "spring" }}
              className="sm:hidden absolute -bottom-4 -right-4 z-10"
            >
              <img
                src="/upin-scan.png"
                alt="Scan Yuk!"
                className="w-16 h-16 object-contain drop-shadow-md"
                onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; }}
              />
            </motion.div>
          </div>

          {/* Mobile speech bubble */}
          <div className="sm:hidden text-center mb-3">
            <div className="inline-block animate-speech-bounce neo-card-sm bg-[#FFD93D] px-3 py-1.5">
              <span className="font-baloo text-sm font-bold text-[#111]">📱 Scan Yuk! Bayar Sini!</span>
            </div>
          </div>

          <div className="text-center mb-4">
            <p className="font-poppins text-xs text-gray-500 mb-1">Total Bayar</p>
            <p className="font-baloo text-2xl font-bold text-[#4CAF50]">{formatCurrency(paymentData.totalAmount)}</p>
          </div>

          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="font-poppins text-xs text-gray-500">ID:</span>
            <span className="font-mono text-xs font-semibold text-[#111]">{paymentData.transactionId}</span>
            <CopyButton text={paymentData.transactionId} />
          </div>

          {/* Cara Bayar Steps — with character */}
          <div className="bg-[#FFF6E9] rounded-xl p-3 mb-4 space-y-2 relative">
            <div className="flex items-center gap-2 mb-1">
              <img src="/upin-scan.png" alt="" className="w-6 h-6 object-contain"
                onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; }}
              />
              <p className="font-baloo text-xs font-bold text-[#111]">Cara Bayar:</p>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-4 h-4 rounded-full bg-[#FFD93D] border border-[#111] flex items-center justify-center text-[8px] font-bold shrink-0">1</span>
              <span className="font-poppins text-[10px] text-[#111]/80">Buka e-wallet (DANA/OVO/GoPay/ShopeePay)</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-4 h-4 rounded-full bg-[#FFD93D] border border-[#111] flex items-center justify-center text-[8px] font-bold shrink-0">2</span>
              <span className="font-poppins text-[10px] text-[#111]/80">Pilih Scan QR → Scan QR code di atas</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-4 h-4 rounded-full bg-[#FFD93D] border border-[#111] flex items-center justify-center text-[8px] font-bold shrink-0">3</span>
              <span className="font-poppins text-[10px] text-[#111]/80">Pastikan nominal: <strong>{formatCurrency(paymentData.totalAmount)}</strong></span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-4 h-4 rounded-full bg-[#4CAF50] border border-[#111] flex items-center justify-center text-[8px] font-bold text-white shrink-0">4</span>
              <span className="font-poppins text-[10px] text-[#111]/80">Konfirmasi & bayar — status update otomatis!</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleDownloadQR}
              className="w-full neo-btn bg-gradient-to-r from-[#FFD93D] to-amber-400 text-[#111] py-3 font-baloo text-sm font-bold flex items-center justify-center gap-2">
              <Download className="w-4 h-4" /> DOWNLOAD QRIS
            </motion.button>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleCheckStatus} disabled={isChecking}
              className="w-full neo-btn bg-gradient-to-r from-[#3B82F6] to-blue-600 text-white py-3 font-baloo text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-60">
              {isChecking ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />} CHECK STATUS
            </motion.button>
          </div>

          {isPolling && (
            <div className="mt-3 flex items-center justify-center gap-2 text-xs text-gray-400">
              <Loader2 className="w-3 h-3 animate-spin text-[#4CAF50]" />
              <span>Auto-checking setiap 3 detik...</span>
            </div>
          )}
        </motion.div>
      )}
    </motion.section>
  );
}

/* ============================================================
   SUCCESS PAGE
   ============================================================ */

function SuccessPage() {
  const { paymentData, customerInfo } = useUpinPayStore();
  const [showConfetti, setShowConfetti] = useState(true);
  const soundRef = useRef(false);

  useEffect(() => {
    if (soundRef.current) return; soundRef.current = true;
    try {
      const ac = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ac.createOscillator(); const gain = ac.createGain();
      osc.connect(gain); gain.connect(ac.destination);
      osc.frequency.setValueAtTime(523.25, ac.currentTime);
      osc.frequency.setValueAtTime(659.25, ac.currentTime + 0.1);
      osc.frequency.setValueAtTime(783.99, ac.currentTime + 0.2);
      osc.frequency.setValueAtTime(1046.50, ac.currentTime + 0.3);
      gain.gain.setValueAtTime(0.3, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ac.currentTime + 0.6);
      osc.start(ac.currentTime); osc.stop(ac.currentTime + 0.6);
    } catch {}
  }, []);

  useEffect(() => { const t = setTimeout(() => setShowConfetti(false), 5000); return () => clearTimeout(t); }, []);

  return (
    <>
      {showConfetti && <Confetti />}
      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-lg mx-auto px-4 py-8">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
          className="flex flex-col items-center mb-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-[#4CAF50] border-4 border-[#111] flex items-center justify-center animate-glow">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5, type: "spring" }}>
                <CheckCircle2 className="w-12 h-12 text-white" />
              </motion.div>
            </div>
            <div className="absolute inset-0 rounded-full border-4 border-[#4CAF50] animate-pulse-ring" />
          </div>
          <motion.h2 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }}
            className="font-baloo text-2xl sm:text-3xl font-bold text-[#4CAF50] mt-4 text-center">
            PEMBAYARAN BERHASIL! 🎉
          </motion.h2>
          <motion.p initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.8 }}
            className="font-poppins text-sm text-gray-500 text-center mt-1">Transaksi kamu telah berhasil diproses</motion.p>
        </motion.div>

        {paymentData && (
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.9 }}
            className="neo-card bg-white p-5 space-y-3 mb-6">
            <h3 className="font-baloo text-lg font-bold text-[#111] border-b-2 border-[#111]/10 pb-2">Detail Transaksi</h3>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between py-1.5">
                <span className="font-poppins text-xs text-gray-500">Nama</span>
                <span className="font-poppins text-sm font-semibold text-[#111]">{customerInfo.name}</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="font-poppins text-xs text-gray-500">No. WhatsApp</span>
                <span className="font-poppins text-sm font-semibold text-[#111]">{customerInfo.phone}</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="font-poppins text-xs text-gray-500">Nominal</span>
                <span className="font-poppins text-sm font-bold text-[#111]">{formatCurrency(paymentData.totalAmount)}</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="font-poppins text-xs text-gray-500">Transaction ID</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-xs font-semibold text-[#111]">{paymentData.transactionId.slice(0, 16)}...</span>
                  <CopyButton text={paymentData.transactionId} />
                </div>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="font-poppins text-xs text-gray-500">Metode</span>
                <span className="font-poppins text-sm font-semibold text-[#111]">QRIS</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="font-poppins text-xs text-gray-500">Waktu</span>
                <span className="font-poppins text-xs font-semibold text-[#111]">{new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="font-poppins text-xs text-gray-500">Status</span>
                <StatusBadge status="success" />
              </div>
            </div>
          </motion.div>
        )}

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.1 }} className="space-y-3">
          <motion.a href="https://wa.me/6283856801224" target="_blank" rel="noopener noreferrer"
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            className="w-full neo-btn bg-gradient-to-r from-green-500 to-green-600 text-white py-3.5 font-baloo text-base font-bold flex items-center justify-center gap-2 no-underline">
            <MessageCircle className="w-5 h-5" /> CHAT ADMIN
          </motion.a>
          <motion.a href="https://whatsapp.com/channel/0029Vb8BOPf4o7qDPYmbkc1p" target="_blank" rel="noopener noreferrer"
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            className="w-full neo-btn bg-gradient-to-r from-[#3B82F6] to-blue-600 text-white py-3.5 font-baloo text-base font-bold flex items-center justify-center gap-2 no-underline">
            <Users className="w-5 h-5" /> GABUNG SALURAN
          </motion.a>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={() => useUpinPayStore.getState().reset()}
            className="w-full neo-btn bg-[#FFF6E9] text-[#111] py-3 font-baloo text-sm font-bold flex items-center justify-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Buat Transaksi Baru
          </motion.button>
        </motion.div>
      </motion.section>
    </>
  );
}

/* ============================================================
   EXPIRED PAGE
   ============================================================ */

function ExpiredPage() {
  const { paymentData } = useUpinPayStore();
  return (
    <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-lg mx-auto px-4 py-8">
      <div className="flex flex-col items-center mb-6">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="w-24 h-24 rounded-full bg-red-100 border-4 border-[#111] flex items-center justify-center mb-4">
          <XCircle className="w-12 h-12 text-red-500" />
        </motion.div>
        <h2 className="font-baloo text-2xl font-bold text-red-500 text-center">PEMBAYARAN EXPIRED ⌛</h2>
        <p className="font-poppins text-sm text-gray-500 text-center mt-1">Waktu pembayaran telah habis</p>
      </div>
      {paymentData && (
        <div className="neo-card bg-white p-5 space-y-3 mb-6">
          <div className="flex items-center justify-between py-1.5">
            <span className="font-poppins text-xs text-gray-500">Transaction ID</span>
            <span className="font-mono text-xs font-semibold text-[#111]">{paymentData.transactionId}</span>
          </div>
          <div className="flex items-center justify-between py-1.5">
            <span className="font-poppins text-xs text-gray-500">Nominal</span>
            <span className="font-poppins text-sm font-bold text-[#111]">{formatCurrency(paymentData.totalAmount)}</span>
          </div>
          <div className="flex items-center justify-between py-1.5">
            <span className="font-poppins text-xs text-gray-500">Status</span>
            <StatusBadge status="expired" />
          </div>
        </div>
      )}
      <div className="space-y-3">
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => useUpinPayStore.getState().reset()}
          className="w-full neo-btn bg-gradient-to-r from-[#FFD93D] to-amber-400 text-[#111] py-3.5 font-baloo text-base font-bold flex items-center justify-center gap-2">
          <RefreshCw className="w-5 h-5" /> Coba Lagi
        </motion.button>
        <motion.a href="https://wa.me/6283856801224" target="_blank" rel="noopener noreferrer"
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          className="w-full neo-btn bg-gradient-to-r from-green-500 to-green-600 text-white py-3.5 font-baloo text-base font-bold flex items-center justify-center gap-2 no-underline">
          <MessageCircle className="w-5 h-5" /> Chat Admin
        </motion.a>
      </div>
    </motion.section>
  );
}

/* ============================================================
   FOOTER
   ============================================================ */

function Footer() {
  return (
    <footer className="mt-auto bg-[#111] text-white py-6 border-t-[3px] border-[#FFD93D]">
      <div className="max-w-lg mx-auto px-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-6 h-6 rounded-lg bg-[#FFD93D] flex items-center justify-center">
            <span className="font-baloo text-xs font-bold text-[#111]">U</span>
          </div>
          <span className="font-baloo text-sm font-bold">UpinPay</span>
        </div>
        <p className="font-poppins text-[10px] text-white/50">© 2025 UpinPay. Payment Gateway Terpercaya.</p>
        <p className="font-poppins text-[10px] text-white/30 mt-1">Powered by Cashify • Aman & Terpercaya</p>
      </div>
    </footer>
  );
}

/* ============================================================
   ERROR BANNER
   ============================================================ */

function ErrorBanner() {
  const { error, setError } = useUpinPayStore();
  if (!error) return null;
  return (
    <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
      className="mx-4 mb-4 neo-card-sm bg-red-50 border-red-500 p-3 flex items-center gap-2">
      <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
      <p className="font-poppins text-xs text-red-700 flex-1">{error}</p>
      <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700 shrink-0"><XCircle className="w-4 h-4" /></button>
    </motion.div>
  );
}

/* ============================================================
   MAIN PAGE
   ============================================================ */

export default function UpinPayPage() {
  const { view } = useUpinPayStore();
  return (
    <div className="min-h-screen flex flex-col bg-[#FFF6E9]">
      <Header />
      {view === "form" && <Hero />}
      <ErrorBanner />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          {view === "form" && (
            <motion.div key="form" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }}>
              <PaymentForm />
            </motion.div>
          )}
          {view === "payment" && (
            <motion.div key="payment" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
              <PaymentDetail />
            </motion.div>
          )}
          {view === "success" && (
            <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3 }}>
              <SuccessPage />
            </motion.div>
          )}
          {view === "expired" && (
            <motion.div key="expired" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3 }}>
              <ExpiredPage />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}

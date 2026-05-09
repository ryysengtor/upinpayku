"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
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
  Smartphone,
  Building2,
  Store,
  MessageCircle,
  Users,
  ChevronDown,
  Sparkles,
  Timer,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Zap,
  Banknote,
  Loader2,
  Volume2,
} from "lucide-react";

/* ============================================================
   CONSTANTS
   ============================================================ */

const PAYMENT_METHODS = [
  { id: "QRIS", name: "QRIS", icon: QrCode, color: "#4CAF50", category: "qris" },
  { id: "DANA", name: "DANA", icon: Smartphone, color: "#108ee9", category: "ewallet" },
  { id: "OVO", name: "OVO", icon: Smartphone, color: "#4C3494", category: "ewallet" },
  { id: "GoPay", name: "GoPay", icon: Smartphone, color: "#00AED6", category: "ewallet" },
  { id: "ShopeePay", name: "ShopeePay", icon: Smartphone, color: "#EE4D2D", category: "ewallet" },
  { id: "LinkAja", name: "LinkAja", icon: Smartphone, color: "#E82529", category: "ewallet" },
  { id: "BCA", name: "BCA", icon: Building2, color: "#003D79", category: "bank" },
  { id: "BNI", name: "BNI", icon: Building2, color: "#F15A22", category: "bank" },
  { id: "Mandiri", name: "Mandiri", icon: Building2, color: "#003876", category: "bank" },
  { id: "BRI", name: "BRI", icon: Building2, color: "#00529C", category: "bank" },
  { id: "Alfamart", name: "Alfamart", icon: Store, color: "#ED1C24", category: "retail" },
  { id: "Indomaret", name: "Indomaret", icon: Store, color: "#E21A22", category: "retail" },
];

const QUICK_AMOUNTS = [5000, 10000, 20000, 50000, 100000, 200000];

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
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
        <Clock className="w-4 h-4 text-upin-black" />
        <span className="font-baloo text-sm font-bold text-upin-black">
          {isExpired ? "Waktu Habis!" : "Sisa Waktu:"}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <div className="neo-card-sm bg-upin-white px-3 py-1.5 flex items-center gap-1">
          <span className="font-baloo text-2xl font-bold text-upin-black">
            {String(timeLeft.minutes).padStart(2, "0")}
          </span>
          <span className="text-xs text-muted-foreground">menit</span>
        </div>
        <span className="font-baloo text-2xl font-bold text-upin-black animate-pulse">:</span>
        <div className="neo-card-sm bg-upin-white px-3 py-1.5 flex items-center gap-1">
          <span className="font-baloo text-2xl font-bold text-upin-black">
            {String(timeLeft.seconds).padStart(2, "0")}
          </span>
          <span className="text-xs text-muted-foreground">detik</span>
        </div>
      </div>
      <div className="w-full h-2 bg-upin-cream rounded-full border border-upin-black overflow-hidden mt-1">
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
    pending: {
      label: "PENDING",
      className: "badge-pending",
      icon: <Clock className="w-3.5 h-3.5" />,
    },
    paid: {
      label: "BERHASIL",
      className: "badge-success",
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
    success: {
      label: "BERHASIL",
      className: "badge-success",
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
    expired: {
      label: "EXPIRED",
      className: "badge-expired",
      icon: <XCircle className="w-3.5 h-3.5" />,
    },
    cancel: {
      label: "DIBATALKAN",
      className: "badge-expired",
      icon: <XCircle className="w-3.5 h-3.5" />,
    },
  };

  const c = config[status] || config.pending;

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${c.className}`}>
      {c.icon}
      {c.label}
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
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const textarea = document.createElement("textarea");
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className="neo-card-sm flex items-center gap-1 px-2.5 py-1 bg-upin-yellow hover:bg-upin-yellow/80 text-upin-black text-xs font-bold transition-colors"
    >
      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
      {copied ? "Tersalin!" : "Salin"}
    </button>
  );
}

/* ============================================================
   SKELETON LOADING COMPONENT
   ============================================================ */

function SkeletonCard() {
  return (
    <div className="neo-card bg-upin-white p-6 space-y-4">
      <div className="qr-shimmer h-6 w-3/4 rounded-lg" />
      <div className="qr-shimmer h-4 w-1/2 rounded-lg" />
      <div className="qr-shimmer h-48 w-48 mx-auto rounded-xl" />
      <div className="qr-shimmer h-10 w-full rounded-lg" />
      <div className="qr-shimmer h-10 w-full rounded-lg" />
    </div>
  );
}

/* ============================================================
   HEADER COMPONENT
   ============================================================ */

function Header() {
  return (
    <header className="sticky top-0 z-40 glass border-b-3 border-upin-black">
      <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl border-2 border-upin-black bg-upin-yellow flex items-center justify-center overflow-hidden shadow-[2px_2px_0px_#111]">
            <img
              src="/upinpay-logo.png"
              alt="UpinPay Logo"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
                (e.target as HTMLImageElement).parentElement!.innerHTML = '<span class="font-baloo text-lg font-bold">U</span>';
              }}
            />
          </div>
          <div>
            <h1 className="font-baloo text-xl font-bold text-upin-black leading-tight">UpinPay</h1>
            <p className="text-[10px] font-poppins text-muted-foreground leading-tight">Payment Gateway</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 neo-card-sm bg-upin-green/10 px-2.5 py-1.5">
          <Shield className="w-3.5 h-3.5 text-upin-green" />
          <span className="text-[10px] font-bold text-upin-green">Aman & Terpercaya</span>
        </div>
      </div>
    </header>
  );
}

/* ============================================================
   HERO COMPONENT
   ============================================================ */

function Hero() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="relative overflow-hidden bg-gradient-to-br from-upin-yellow via-upin-yellow to-upin-cream border-b-3 border-upin-black"
    >
      {/* Decorative elements */}
      <div className="absolute top-2 right-4 text-4xl opacity-20 animate-float">💰</div>
      <div className="absolute bottom-2 left-4 text-3xl opacity-20 animate-float" style={{ animationDelay: "1s" }}>🏦</div>
      <div className="absolute top-10 left-10 text-2xl opacity-15 animate-float" style={{ animationDelay: "0.5s" }}>✨</div>

      <div className="max-w-lg mx-auto px-4 py-6 flex flex-col items-center text-center">
        {/* Mascot */}
        <motion.div
          className="relative mb-4"
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="w-28 h-28 rounded-2xl border-3 border-upin-black bg-upin-white overflow-hidden shadow-[4px_4px_0px_#111]">
            <img
              src="/mascot.png"
              alt="UpinPay Mascot"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
                (e.target as HTMLImageElement).parentElement!.innerHTML = '<span class="text-5xl flex items-center justify-center h-full">👦🏻</span>';
              }}
            />
          </div>
          <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-upin-green border-2 border-upin-black flex items-center justify-center">
            <Sparkles className="w-3 h-3 text-white" />
          </div>
        </motion.div>

        <h2 className="font-baloo text-2xl sm:text-3xl font-bold text-upin-black mb-1">
          Bayar Apa-Apa, Senang Je! 🎉
        </h2>
        <p className="font-poppins text-sm text-upin-black/70 max-w-xs">
          Payment gateway terpercaya dengan QRIS. Bayar mudah, cepat, dan aman!
        </p>
      </div>
    </motion.section>
  );
}

/* ============================================================
   PAYMENT FORM COMPONENT
   ============================================================ */

function PaymentForm() {
  const {
    amount,
    setAmount,
    customerInfo,
    setCustomerInfo,
    qrisVersion,
    setQrisVersion,
    qrisType,
    setQrisType,
    selectedMethod,
    setSelectedMethod,
    setStatus,
    setPaymentData,
    setView,
    setError,
  } = useUpinPayStore();

  const [isLoading, setIsLoading] = useState(false);
  const [customAmount, setCustomAmount] = useState("");
  const [showVersionSelect, setShowVersionSelect] = useState(false);

  const handleGeneratePayment = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const finalAmount = customAmount ? parseInt(customAmount) : amount;

      if (!finalAmount || finalAmount < 1000) {
        setError("Minimal pembayaran Rp 1.000");
        setIsLoading(false);
        return;
      }

      setStatus("loading");

      const response = await fetch("/api/payment/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          version: qrisVersion,
          qr_id: process.env.NEXT_PUBLIC_CASHIFY_QR_ID,
          amount: finalAmount,
          useUniqueCode: true,
          packageIds: ["com.orderkuota.app"],
          expiredInMinutes: 15,
          qrType: qrisType,
          paymentMethod: selectedMethod === "QRIS" ? "qris" : "ewallet",
          useQris: selectedMethod === "QRIS",
        }),
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error || "Gagal membuat pembayaran");
      }

      setPaymentData(data.data);
      setStatus("pending");
      setView("payment");

      // Send Telegram notification for pending
      try {
        await fetch("/api/telegram/notify", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            transactionId: data.data.transactionId,
            amount: data.data.totalAmount,
            status: "pending",
            customerPhone: customerInfo.phone,
            customerEmail: customerInfo.email,
            paymentMethod: selectedMethod,
            productName: customerInfo.productName,
          }),
        });
      } catch {
        // Silent fail for telegram
      }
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
      {/* QRIS Version Selector */}
      <div className="neo-card bg-upin-white p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-upin-yellow" />
            <span className="font-baloo text-sm font-bold text-upin-black">Versi QRIS</span>
          </div>
          <button
            onClick={() => setShowVersionSelect(!showVersionSelect)}
            className="neo-card-sm flex items-center gap-1.5 px-3 py-1.5 bg-upin-yellow text-upin-black text-xs font-bold"
          >
            {qrisVersion.toUpperCase()} <ChevronDown className="w-3 h-3" />
          </button>
        </div>
        <AnimatePresence>
          {showVersionSelect && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="flex gap-2 pt-2 border-t-2 border-upin-black/10">
                <button
                  onClick={() => { setQrisVersion("v1"); setShowVersionSelect(false); }}
                  className={`flex-1 neo-card-sm px-3 py-2 text-center text-xs font-bold transition-all ${
                    qrisVersion === "v1" ? "bg-upin-green text-white" : "bg-upin-cream text-upin-black"
                  }`}
                >
                  V1 (Simple)
                </button>
                <button
                  onClick={() => { setQrisVersion("v2"); setShowVersionSelect(false); }}
                  className={`flex-1 neo-card-sm px-3 py-2 text-center text-xs font-bold transition-all ${
                    qrisVersion === "v2" ? "bg-upin-green text-white" : "bg-upin-cream text-upin-black"
                  }`}
                >
                  V2 (Advanced)
                </button>
              </div>
              {qrisVersion === "v2" && (
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => setQrisType("dynamic")}
                    className={`flex-1 neo-card-sm px-3 py-2 text-center text-xs font-bold transition-all ${
                      qrisType === "dynamic" ? "bg-upin-blue text-white" : "bg-upin-cream text-upin-black"
                    }`}
                  >
                    Dynamic
                  </button>
                  <button
                    onClick={() => setQrisType("static")}
                    className={`flex-1 neo-card-sm px-3 py-2 text-center text-xs font-bold transition-all ${
                      qrisType === "static" ? "bg-upin-blue text-white" : "bg-upin-cream text-upin-black"
                    }`}
                  >
                    Static
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Amount Selection */}
      <div className="neo-card bg-upin-white p-4">
        <div className="flex items-center gap-2 mb-3">
          <Banknote className="w-4 h-4 text-upin-green" />
          <span className="font-baloo text-sm font-bold text-upin-black">Nominal Pembayaran</span>
        </div>
        <div className="grid grid-cols-3 gap-2 mb-3">
          {QUICK_AMOUNTS.map((amt) => (
            <button
              key={amt}
              onClick={() => { setAmount(amt); setCustomAmount(""); }}
              className={`neo-card-sm px-2 py-2 text-center text-xs font-bold transition-all ${
                amount === amt && !customAmount
                  ? "bg-upin-yellow text-upin-black"
                  : "bg-upin-cream text-upin-black hover:bg-upin-yellow/50"
              }`}
            >
              {formatCurrency(amt)}
            </button>
          ))}
        </div>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-upin-black">Rp</span>
          <input
            type="number"
            placeholder="Atau masukkan nominal lain..."
            value={customAmount}
            onChange={(e) => {
              setCustomAmount(e.target.value);
              if (e.target.value) setAmount(0);
            }}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-upin-black bg-upin-cream/50 font-poppins text-sm font-medium text-upin-black placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-upin-yellow focus:border-upin-yellow"
          />
        </div>
        <p className="text-[10px] text-muted-foreground mt-1.5 font-poppins">
          * Minimal Rp 1.000 • Maksimal Rp 10.000.000
        </p>
      </div>

      {/* Customer Info */}
      <div className="neo-card bg-upin-white p-4 space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <CreditCard className="w-4 h-4 text-upin-blue" />
          <span className="font-baloo text-sm font-bold text-upin-black">Info Pembayar</span>
        </div>
        <input
          type="text"
          placeholder="Nama Produk"
          value={customerInfo.productName}
          onChange={(e) => setCustomerInfo({ productName: e.target.value })}
          className="w-full px-4 py-2.5 rounded-xl border-2 border-upin-black bg-upin-cream/50 font-poppins text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-upin-yellow"
        />
        <input
          type="tel"
          placeholder="No. WhatsApp (opsional)"
          value={customerInfo.phone}
          onChange={(e) => setCustomerInfo({ phone: e.target.value })}
          className="w-full px-4 py-2.5 rounded-xl border-2 border-upin-black bg-upin-cream/50 font-poppins text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-upin-yellow"
        />
        <input
          type="email"
          placeholder="Email (opsional)"
          value={customerInfo.email}
          onChange={(e) => setCustomerInfo({ email: e.target.value })}
          className="w-full px-4 py-2.5 rounded-xl border-2 border-upin-black bg-upin-cream/50 font-poppins text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-upin-yellow"
        />
      </div>

      {/* Payment Method Grid */}
      <div className="neo-card bg-upin-white p-4">
        <div className="flex items-center gap-2 mb-3">
          <Smartphone className="w-4 h-4 text-upin-blue" />
          <span className="font-baloo text-sm font-bold text-upin-black">Metode Pembayaran</span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {PAYMENT_METHODS.map((method) => {
            const Icon = method.icon;
            return (
              <button
                key={method.id}
                onClick={() => setSelectedMethod(method.id)}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl border-2 transition-all ${
                  selectedMethod === method.id
                    ? "border-upin-black bg-upin-yellow shadow-[2px_2px_0px_#111] scale-105"
                    : "border-upin-black/20 bg-upin-cream/50 hover:bg-upin-yellow/30 hover:border-upin-black/40"
                }`}
              >
                <Icon className="w-5 h-5" style={{ color: method.color }} />
                <span className="text-[9px] font-bold text-upin-black leading-tight text-center">{method.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Pay Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleGeneratePayment}
        disabled={isLoading}
        className="w-full neo-btn bg-gradient-to-r from-upin-green to-emerald-500 text-white py-4 font-baloo text-lg font-bold flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Memproses...
          </>
        ) : (
          <>
            <QrCode className="w-5 h-5" />
            Bayar Sekarang — {formatCurrency(customAmount ? parseInt(customAmount) || 0 : amount)}
          </>
        )}
      </motion.button>
    </motion.section>
  );
}

/* ============================================================
   PAYMENT DETAIL / QRIS SECTION COMPONENT
   ============================================================ */

function PaymentDetail() {
  const {
    paymentData,
    status,
    setStatus,
    setView,
    customerInfo,
    selectedMethod,
    isPolling,
    setIsPolling,
  } = useUpinPayStore();

  const qrRef = useRef<HTMLDivElement>(null);
  const [isChecking, setIsChecking] = useState(false);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  // Auto polling
  useEffect(() => {
    if (!paymentData?.transactionId || status === "paid" || status === "success" || status === "expired") {
      return;
    }

    setIsPolling(true);

    const poll = async () => {
      try {
        const response = await fetch("/api/payment/check-status", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ transactionId: paymentData.transactionId }),
        });

        const data = await response.json();

        if (data.data?.status === "paid" || data.data?.status === "success") {
          setStatus("paid");
          setView("success");
          setIsPolling(false);

          // Telegram notification for success
          try {
            await fetch("/api/telegram/notify", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                transactionId: paymentData.transactionId,
                amount: paymentData.totalAmount,
                status: "success",
                customerPhone: customerInfo.phone,
                customerEmail: customerInfo.email,
                paymentMethod: selectedMethod,
                productName: customerInfo.productName,
              }),
            });
          } catch {
            // Silent
          }

          if (pollingRef.current) clearInterval(pollingRef.current);
        } else if (data.data?.status === "expired" || data.data?.status === "cancel") {
          setStatus("expired");
          setView("expired");
          setIsPolling(false);

          // Telegram notification for expired
          try {
            await fetch("/api/telegram/notify", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                transactionId: paymentData.transactionId,
                amount: paymentData.totalAmount,
                status: "expired",
                customerPhone: customerInfo.phone,
                customerEmail: customerInfo.email,
                paymentMethod: selectedMethod,
                productName: customerInfo.productName,
              }),
            });
          } catch {
            // Silent
          }

          if (pollingRef.current) clearInterval(pollingRef.current);
        }
      } catch {
        // Continue polling on error
      }
    };

    // Poll every 3 seconds
    pollingRef.current = setInterval(poll, 3000);
    // Initial check
    poll();

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
      setIsPolling(false);
    };
  }, [paymentData?.transactionId, status]);

  const handleCheckStatus = async () => {
    if (!paymentData?.transactionId || isChecking) return;
    setIsChecking(true);

    try {
      const response = await fetch("/api/payment/check-status", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ transactionId: paymentData.transactionId }),
      });

      const data = await response.json();

      if (data.data?.status === "paid" || data.data?.status === "success") {
        setStatus("paid");
        setView("success");
      } else if (data.data?.status === "expired" || data.data?.status === "cancel") {
        setStatus("expired");
        setView("expired");
      }
    } catch {
      // Error handled silently
    } finally {
      setIsChecking(false);
    }
  };

  const handleDownloadQR = () => {
    if (!qrRef.current || !paymentData?.qr_string) return;

    const svgElement = qrRef.current.querySelector("svg");
    if (!svgElement) return;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = 500;
    canvas.height = 600;

    // Background
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Border
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

    // Header
    ctx.fillStyle = "#FFD93D";
    ctx.fillRect(10, 10, canvas.width - 20, 50);
    ctx.fillStyle = "#111111";
    ctx.font = "bold 24px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("UpinPay - QRIS Payment", canvas.width / 2, 42);

    // QR Code from SVG
    const svgData = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();

    img.onload = () => {
      const qrSize = 350;
      const qrX = (canvas.width - qrSize) / 2;
      const qrY = 80;
      ctx.drawImage(img, qrX, qrY, qrSize, qrSize);

      // Amount
      ctx.fillStyle = "#111111";
      ctx.font = "bold 28px sans-serif";
      ctx.fillText(formatCurrency(paymentData.totalAmount), canvas.width / 2, 460);

      // Transaction ID
      ctx.font = "14px sans-serif";
      ctx.fillStyle = "#666666";
      ctx.fillText(`ID: ${paymentData.transactionId}`, canvas.width / 2, 490);

      // Footer
      ctx.fillStyle = "#4CAF50";
      ctx.font = "bold 12px sans-serif";
      ctx.fillText("Powered by UpinPay • Aman & Terpercaya", canvas.width / 2, 570);

      // Download
      const link = document.createElement("a");
      link.download = `UpinPay-QRIS-${paymentData.transactionId.slice(0, 8)}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      URL.revokeObjectURL(url);
    };

    img.src = url;
  };

  if (!paymentData) return <SkeletonCard />;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-lg mx-auto px-4 py-6 space-y-4"
    >
      {/* Back button */}
      <button
        onClick={() => useUpinPayStore.getState().reset()}
        className="flex items-center gap-1.5 text-upin-black font-poppins text-sm font-semibold hover:text-upin-green transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali
      </button>

      {/* Payment Detail Card */}
      <div className="neo-card bg-upin-white p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-baloo text-lg font-bold text-upin-black">Detail Pembayaran</h3>
          <StatusBadge status={status === "loading" ? "pending" : status} />
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between py-2 border-b border-upin-black/10">
            <span className="font-poppins text-xs text-muted-foreground">Produk</span>
            <span className="font-poppins text-sm font-semibold text-upin-black">
              {customerInfo.productName || "Pembayaran Digital"}
            </span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-upin-black/10">
            <span className="font-poppins text-xs text-muted-foreground">Nominal</span>
            <span className="font-poppins text-sm font-semibold text-upin-black">
              {formatCurrency(paymentData.totalAmount)}
            </span>
          </div>
          {paymentData.useUniqueCode && paymentData.uniqueNominal > 0 && (
            <div className="flex items-center justify-between py-2 border-b border-upin-black/10">
              <span className="font-poppins text-xs text-muted-foreground">Kode Unik</span>
              <span className="font-poppins text-sm font-semibold text-upin-green">+{formatCurrency(paymentData.uniqueNominal)}</span>
            </div>
          )}
          <div className="flex items-center justify-between py-2 border-b border-upin-black/10">
            <span className="font-poppins text-xs text-muted-foreground">Transaction ID</span>
            <div className="flex items-center gap-1.5">
              <span className="font-poppins text-xs font-mono font-semibold text-upin-black max-w-[140px] truncate">
                {paymentData.transactionId}
              </span>
              <CopyButton text={paymentData.transactionId} />
            </div>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-upin-black/10">
            <span className="font-poppins text-xs text-muted-foreground">Metode</span>
            <span className="font-poppins text-sm font-semibold text-upin-black">{selectedMethod}</span>
          </div>
        </div>

        {/* Countdown Timer */}
        {paymentData.expiredAt && <CountdownTimer expiredAt={paymentData.expiredAt} />}
      </div>

      {/* QRIS Section */}
      {paymentData.qr_string && paymentData.useQris && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="neo-card bg-upin-white p-5"
        >
          <div className="text-center mb-4">
            <h3 className="font-baloo text-lg font-bold text-upin-black mb-1">
              Scan QRIS untuk Bayar
            </h3>
            <p className="font-poppins text-xs text-muted-foreground">
              Buka aplikasi e-wallet kamu, scan QR di bawah ini
            </p>
          </div>

          {/* QR Code */}
          <div
            ref={qrRef}
            className="mx-auto w-fit p-4 rounded-2xl border-3 border-upin-black bg-upin-cream/50 shadow-[3px_3px_0px_#111] mb-4"
          >
            <QRCodeSVG
              value={paymentData.qr_string}
              size={220}
              level="H"
              bgColor="#FFF6E9"
              fgColor="#111111"
              includeMargin={false}
            />
          </div>

          {/* Amount Display */}
          <div className="text-center mb-4">
            <p className="font-poppins text-xs text-muted-foreground mb-1">Total Bayar</p>
            <p className="font-baloo text-2xl font-bold text-upin-green">
              {formatCurrency(paymentData.totalAmount)}
            </p>
          </div>

          {/* Transaction ID display */}
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="font-poppins text-xs text-muted-foreground">ID:</span>
            <span className="font-mono text-xs font-semibold text-upin-black">
              {paymentData.transactionId}
            </span>
            <CopyButton text={paymentData.transactionId} />
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleDownloadQR}
              className="w-full neo-btn bg-gradient-to-r from-upin-yellow to-amber-400 text-upin-black py-3 font-baloo text-sm font-bold flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              DOWNLOAD QRIS
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleCheckStatus}
              disabled={isChecking}
              className="w-full neo-btn bg-gradient-to-r from-upin-blue to-blue-600 text-white py-3 font-baloo text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {isChecking ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              CHECK STATUS
            </motion.button>
          </div>

          {/* Polling indicator */}
          {isPolling && (
            <div className="mt-3 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="w-3 h-3 animate-spin text-upin-green" />
              <span>Auto-checking status setiap 3 detik...</span>
            </div>
          )}
        </motion.div>
      )}

      {/* Payment Instructions for E-Wallet */}
      {(!paymentData.useQris || selectedMethod !== "QRIS") && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="neo-card bg-upin-white p-5"
        >
          <h3 className="font-baloo text-lg font-bold text-upin-black mb-3">
            Cara Pembayaran {selectedMethod}
          </h3>
          <div className="space-y-2 font-poppins text-xs text-upin-black/80">
            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-upin-yellow border border-upin-black flex items-center justify-center text-[10px] font-bold shrink-0">1</span>
              <span>Buka aplikasi {selectedMethod} di HP kamu</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-upin-yellow border border-upin-black flex items-center justify-center text-[10px] font-bold shrink-0">2</span>
              <span>Transfer ke nomor yang tersedia di aplikasi</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-upin-yellow border border-upin-black flex items-center justify-center text-[10px] font-bold shrink-0">3</span>
              <span>Pastikan nominal sesuai: <strong>{formatCurrency(paymentData.totalAmount)}</strong></span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-upin-green border border-upin-black flex items-center justify-center text-[10px] font-bold text-white shrink-0">4</span>
              <span>Status akan update otomatis setelah pembayaran berhasil</span>
            </div>
          </div>
        </motion.div>
      )}
    </motion.section>
  );
}

/* ============================================================
   SUCCESS PAGE COMPONENT
   ============================================================ */

function SuccessPage() {
  const { paymentData, customerInfo, selectedMethod } = useUpinPayStore();
  const [showConfetti, setShowConfetti] = useState(true);
  const soundPlayedRef = useRef(false);

  // Play success sound
  useEffect(() => {
    if (soundPlayedRef.current) return;
    soundPlayedRef.current = true;
    try {
      const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
      oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1); // E5
      oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.2); // G5
      oscillator.frequency.setValueAtTime(1046.50, audioContext.currentTime + 0.3); // C6
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.6);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.6);
    } catch {
      // Audio not supported
    }
  }, []);

  // Hide confetti after 5 seconds
  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {showConfetti && <Confetti />}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-lg mx-auto px-4 py-8"
      >
        {/* Success Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
          className="flex flex-col items-center mb-6"
        >
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-upin-green border-4 border-upin-black flex items-center justify-center animate-glow">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5, type: "spring" }}
              >
                <CheckCircle2 className="w-12 h-12 text-white" />
              </motion.div>
            </div>
            {/* Pulse ring */}
            <div className="absolute inset-0 rounded-full border-4 border-upin-green animate-pulse-ring" />
          </div>

          <motion.h2
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="font-baloo text-2xl sm:text-3xl font-bold text-upin-green mt-4 text-center"
          >
            PEMBAYARAN BERHASIL! 🎉
          </motion.h2>
          <motion.p
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="font-poppins text-sm text-muted-foreground text-center mt-1"
          >
            Transaksi kamu telah berhasil diproses
          </motion.p>
        </motion.div>

        {/* Transaction Detail Card */}
        {paymentData && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="neo-card bg-upin-white p-5 space-y-3 mb-6"
          >
            <h3 className="font-baloo text-lg font-bold text-upin-black border-b-2 border-upin-black/10 pb-2">
              Detail Transaksi
            </h3>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between py-1.5">
                <span className="font-poppins text-xs text-muted-foreground">Nominal</span>
                <span className="font-poppins text-sm font-bold text-upin-black">
                  {formatCurrency(paymentData.totalAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="font-poppins text-xs text-muted-foreground">Transaction ID</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-xs font-semibold text-upin-black">
                    {paymentData.transactionId.slice(0, 16)}...
                  </span>
                  <CopyButton text={paymentData.transactionId} />
                </div>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="font-poppins text-xs text-muted-foreground">Metode</span>
                <span className="font-poppins text-sm font-semibold text-upin-black">{selectedMethod}</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="font-poppins text-xs text-muted-foreground">Waktu</span>
                <span className="font-poppins text-xs font-semibold text-upin-black">
                  {new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="font-poppins text-xs text-muted-foreground">Status</span>
                <StatusBadge status="success" />
              </div>
            </div>
          </motion.div>
        )}

        {/* Action Buttons */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.1 }}
          className="space-y-3"
        >
          <motion.a
            href="https://wa.me/6283856801224"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full neo-btn bg-gradient-to-r from-green-500 to-green-600 text-white py-3.5 font-baloo text-base font-bold flex items-center justify-center gap-2 no-underline"
          >
            <MessageCircle className="w-5 h-5" />
            CHAT ADMIN
          </motion.a>

          <motion.a
            href="https://whatsapp.com/channel/0029Vb8BOPf4o7qDPYmbkc1p"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full neo-btn bg-gradient-to-r from-upin-blue to-blue-600 text-white py-3.5 font-baloo text-base font-bold flex items-center justify-center gap-2 no-underline"
          >
            <Users className="w-5 h-5" />
            GABUNG SALURAN
          </motion.a>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => useUpinPayStore.getState().reset()}
            className="w-full neo-btn bg-upin-cream text-upin-black py-3 font-baloo text-sm font-bold flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Buat Transaksi Baru
          </motion.button>
        </motion.div>
      </motion.section>
    </>
  );
}

/* ============================================================
   EXPIRED PAGE COMPONENT
   ============================================================ */

function ExpiredPage() {
  const { paymentData } = useUpinPayStore();

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-lg mx-auto px-4 py-8"
    >
      <div className="flex flex-col items-center mb-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="w-24 h-24 rounded-full bg-red-100 border-4 border-upin-black flex items-center justify-center mb-4"
        >
          <XCircle className="w-12 h-12 text-red-500" />
        </motion.div>
        <h2 className="font-baloo text-2xl font-bold text-red-500 text-center">
          PEMBAYARAN EXPIRED ⌛
        </h2>
        <p className="font-poppins text-sm text-muted-foreground text-center mt-1">
          Waktu pembayaran telah habis
        </p>
      </div>

      {paymentData && (
        <div className="neo-card bg-upin-white p-5 space-y-3 mb-6">
          <div className="flex items-center justify-between py-1.5">
            <span className="font-poppins text-xs text-muted-foreground">Transaction ID</span>
            <span className="font-mono text-xs font-semibold text-upin-black">
              {paymentData.transactionId}
            </span>
          </div>
          <div className="flex items-center justify-between py-1.5">
            <span className="font-poppins text-xs text-muted-foreground">Nominal</span>
            <span className="font-poppins text-sm font-bold text-upin-black">
              {formatCurrency(paymentData.totalAmount)}
            </span>
          </div>
          <div className="flex items-center justify-between py-1.5">
            <span className="font-poppins text-xs text-muted-foreground">Status</span>
            <StatusBadge status="expired" />
          </div>
        </div>
      )}

      <div className="space-y-3">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => useUpinPayStore.getState().reset()}
          className="w-full neo-btn bg-gradient-to-r from-upin-yellow to-amber-400 text-upin-black py-3.5 font-baloo text-base font-bold flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-5 h-5" />
          Coba Lagi
        </motion.button>

        <motion.a
          href="https://wa.me/6283856801224"
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full neo-btn bg-gradient-to-r from-green-500 to-green-600 text-white py-3.5 font-baloo text-base font-bold flex items-center justify-center gap-2 no-underline"
        >
          <MessageCircle className="w-5 h-5" />
          Chat Admin
        </motion.a>
      </div>
    </motion.section>
  );
}

/* ============================================================
   FOOTER COMPONENT
   ============================================================ */

function Footer() {
  return (
    <footer className="mt-auto bg-upin-black text-upin-white py-6 border-t-3 border-upin-yellow">
      <div className="max-w-lg mx-auto px-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-6 h-6 rounded-lg bg-upin-yellow flex items-center justify-center">
            <span className="font-baloo text-xs font-bold text-upin-black">U</span>
          </div>
          <span className="font-baloo text-sm font-bold">UpinPay</span>
        </div>
        <p className="font-poppins text-[10px] text-white/50">
          © 2025 UpinPay. Payment Gateway Terpercaya.
        </p>
        <p className="font-poppins text-[10px] text-white/30 mt-1">
          Powered by Cashify • Aman & Terpercaya
        </p>
      </div>
    </footer>
  );
}

/* ============================================================
   ERROR BANNER COMPONENT
   ============================================================ */

function ErrorBanner() {
  const { error, setError } = useUpinPayStore();

  if (!error) return null;

  return (
    <motion.div
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="mx-4 mb-4 neo-card-sm bg-red-50 border-red-500 p-3 flex items-center gap-2"
    >
      <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
      <p className="font-poppins text-xs text-red-700 flex-1">{error}</p>
      <button
        onClick={() => setError(null)}
        className="text-red-500 hover:text-red-700 shrink-0"
      >
        <XCircle className="w-4 h-4" />
      </button>
    </motion.div>
  );
}

/* ============================================================
   MAIN PAGE COMPONENT
   ============================================================ */

export default function UpinPayPage() {
  const { view, error } = useUpinPayStore();

  return (
    <div className="min-h-screen flex flex-col bg-upin-cream">
      <Header />

      {/* Hero only shown on form view */}
      {view === "form" && <Hero />}

      {/* Error Banner */}
      <ErrorBanner />

      {/* Main Content */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          {view === "form" && (
            <motion.div
              key="form"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              <PaymentForm />
            </motion.div>
          )}
          {view === "payment" && (
            <motion.div
              key="payment"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <PaymentDetail />
            </motion.div>
          )}
          {view === "success" && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <SuccessPage />
            </motion.div>
          )}
          {view === "expired" && (
            <motion.div
              key="expired"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <ExpiredPage />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}

"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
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
  MessageCircle,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Banknote,
  Loader2,
  Phone,
  User,
  Timer,
  Search,
  Eye,
  FileText,
  Home,
  History,
  HelpCircle,
  MoreVertical,
  Volume2,
  VolumeX,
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
   WELCOME SOUND — Unique UpinPay Jingle using Web Audio API
   ============================================================ */

let welcomeSoundPlayed = false;

function playWelcomeSound() {
  if (welcomeSoundPlayed) return;
  welcomeSoundPlayed = true;

  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ac = new AudioCtx();

    // Master gain for overall volume
    const masterGain = ac.createGain();
    masterGain.gain.setValueAtTime(0.25, ac.currentTime);
    masterGain.connect(ac.destination);

    // --- Part 1: "Ding-Dong" doorbell (C5 → G4) ---
    const dingOsc = ac.createOscillator();
    const dingGain = ac.createGain();
    dingOsc.type = "sine";
    dingOsc.frequency.setValueAtTime(523.25, ac.currentTime); // C5
    dingGain.gain.setValueAtTime(0.4, ac.currentTime);
    dingGain.gain.exponentialRampToValueAtTime(0.01, ac.currentTime + 0.35);
    dingOsc.connect(dingGain);
    dingGain.connect(masterGain);
    dingOsc.start(ac.currentTime);
    dingOsc.stop(ac.currentTime + 0.35);

    const dongOsc = ac.createOscillator();
    const dongGain = ac.createGain();
    dongOsc.type = "sine";
    dongOsc.frequency.setValueAtTime(392.00, ac.currentTime + 0.2); // G4
    dongGain.gain.setValueAtTime(0.001, ac.currentTime);
    dongGain.gain.setValueAtTime(0.4, ac.currentTime + 0.2);
    dongGain.gain.exponentialRampToValueAtTime(0.01, ac.currentTime + 0.7);
    dongOsc.connect(dongGain);
    dongGain.connect(masterGain);
    dongOsc.start(ac.currentTime + 0.2);
    dongOsc.stop(ac.currentTime + 0.7);

    // --- Part 2: Cheerful ascending sparkle (E5, G5, C6, E6) ---
    const sparkleNotes = [659.25, 783.99, 1046.50, 1318.51]; // E5, G5, C6, E6
    sparkleNotes.forEach((freq, i) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "triangle";
      const startTime = ac.currentTime + 0.45 + i * 0.1;
      osc.frequency.setValueAtTime(freq, startTime);
      // Add slight vibrato for richness
      const vibrato = ac.createOscillator();
      const vibratoGain = ac.createGain();
      vibrato.frequency.setValueAtTime(5, startTime);
      vibratoGain.gain.setValueAtTime(3, startTime);
      vibrato.connect(vibratoGain);
      vibratoGain.connect(osc.frequency);
      vibrato.start(startTime);
      vibrato.stop(startTime + 0.25);

      gain.gain.setValueAtTime(0.3, startTime);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.2);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(startTime);
      osc.stop(startTime + 0.25);
    });

    // --- Part 3: Final "ta-da!" chord (C major spread) ---
    const chordNotes = [523.25, 659.25, 783.99]; // C5, E5, G5
    const chordStart = ac.currentTime + 0.95;
    chordNotes.forEach((freq) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, chordStart);
      gain.gain.setValueAtTime(0.2, chordStart);
      gain.gain.setValueAtTime(0.35, chordStart + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, chordStart + 0.6);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(chordStart);
      osc.stop(chordStart + 0.6);
    });

    // --- Part 4: High bell ring finale ---
    const bellOsc = ac.createOscillator();
    const bellGain = ac.createGain();
    bellOsc.type = "sine";
    bellOsc.frequency.setValueAtTime(2093, ac.currentTime + 1.0); // C7
    bellGain.gain.setValueAtTime(0.15, ac.currentTime + 1.0);
    bellGain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 1.8);
    bellOsc.connect(bellGain);
    bellGain.connect(masterGain);
    bellOsc.start(ac.currentTime + 1.0);
    bellOsc.stop(ac.currentTime + 1.8);

    // Fade out master
    masterGain.gain.setValueAtTime(0.25, ac.currentTime + 1.3);
    masterGain.gain.linearRampToValueAtTime(0, ac.currentTime + 2.0);

  } catch {
    // Silently fail if audio not supported
  }
}

/* Reset the welcome sound flag (for re-playing) */
function resetWelcomeSound() {
  welcomeSoundPlayed = false;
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
      if (diff <= 0) { setIsExpired(true); setTimeLeft({ minutes: 0, seconds: 0, total: 0 }); return; }
      setTimeLeft({ minutes: Math.floor(diff / (1000 * 60)), seconds: Math.floor((diff % (1000 * 60)) / 1000), total: diff });
    };
    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [expiredAt]);

  const progressPercent = isExpired ? 0 : Math.min(100, (timeLeft.total / (15 * 60 * 1000)) * 100);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-1.5">
        <Timer className="w-4 h-4 text-[#111]" />
        <span className="font-baloo text-sm font-bold text-[#111]">{isExpired ? "Waktu Habis!" : "Sisa Waktu:"}</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="neo-card-sm bg-white px-3 py-1.5 flex items-center gap-1">
          <span className="font-baloo text-2xl font-bold text-[#111]">{String(timeLeft.minutes).padStart(2, "0")}</span>
          <span className="text-xs text-gray-500">menit</span>
        </div>
        <span className="font-baloo text-2xl font-bold text-[#111] animate-pulse">:</span>
        <div className="neo-card-sm bg-white px-3 py-1.5 flex items-center gap-1">
          <span className="font-baloo text-2xl font-bold text-[#111]">{String(timeLeft.seconds).padStart(2, "0")}</span>
          <span className="text-xs text-gray-500">detik</span>
        </div>
      </div>
      <div className="w-full h-2 bg-[#FFF6E9] rounded-full border border-[#111] overflow-hidden mt-1">
        <motion.div className="h-full rounded-full"
          style={{ backgroundColor: isExpired ? "#EF4444" : timeLeft.total < 60000 ? "#F97316" : "#4CAF50" }}
          initial={{ width: "100%" }} animate={{ width: `${progressPercent}%` }} transition={{ duration: 1, ease: "linear" }}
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
    try { await navigator.clipboard.writeText(text); } catch {
      const textarea = document.createElement("textarea"); textarea.value = text;
      document.body.appendChild(textarea); textarea.select(); document.execCommand("copy"); document.body.removeChild(textarea);
    }
    setCopied(true); setTimeout(() => setCopied(false), 2000);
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
    </div>
  );
}

/* ============================================================
   HEADER — WITH 3-DOT MENU (TOP NAVIGATION ONLY)
   ============================================================ */

function Header() {
  const { view, setView } = useUpinPayStore();
  const [menuOpen, setMenuOpen] = useState(false);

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
            <p className="text-[10px] font-poppins text-gray-500 leading-tight">QRIS Payment Gateway</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 neo-card-sm bg-[#4CAF50]/10 px-2.5 py-1.5">
            <Shield className="w-3.5 h-3.5 text-[#4CAF50]" />
            <span className="text-[10px] font-bold text-[#4CAF50]">Aman</span>
          </div>
          {/* 3-dot menu button */}
          <div className="relative">
            <button onClick={() => setMenuOpen(!menuOpen)}
              className="w-9 h-9 rounded-lg border-2 border-[#111] bg-white flex items-center justify-center shadow-[2px_2px_0px_#111] hover:bg-[#FFD93D]/20 transition-colors"
              aria-label="Menu" aria-expanded={menuOpen}
            >
              <MoreVertical className="w-4 h-4 text-[#111]" />
            </button>
            {/* Dropdown menu */}
            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-48 neo-card bg-white p-1.5 z-50"
                  onClick={() => setMenuOpen(false)}
                >
                  <button onClick={() => setView("form")}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${view === "form" ? "bg-[#FFD93D]/30 text-[#111]" : "text-[#111] hover:bg-[#FFF6E9]"}`}
                  >
                    <Home className="w-4 h-4" />
                    <span className="font-baloo">Home</span>
                  </button>
                  <button onClick={() => setView("check")}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${view === "check" ? "bg-[#FFD93D]/30 text-[#111]" : "text-[#111] hover:bg-[#FFF6E9]"}`}
                  >
                    <Search className="w-4 h-4" />
                    <span className="font-baloo">Cek Transaksi</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      {/* Click outside to close menu */}
      {menuOpen && <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />}
    </header>
  );
}

/* BottomNav removed — navigation is now in the Header 3-dot menu only */

/* ============================================================
   HERO — ANIMATED BANNER WITH MOVING UPIN & IPIN
   ============================================================ */

function Hero() {
  return (
    <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
      className="relative overflow-hidden border-b-[3px] border-[#111]"
    >
      {/* Banner Background — uploaded image */}
      <div className="relative w-full">
        <img src="/upinpay-banner.png" alt="UpinPay Banner" className="w-full h-52 sm:h-64 md:h-72 object-cover object-center"
          onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; }}
        />
        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#FFF6E9] via-transparent to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FFF6E9]/10 via-transparent to-transparent" />
      </div>

      {/* Animated Upin character — left side, bouncing wave */}
      <motion.div
        className="absolute left-2 sm:left-6 bottom-6 sm:bottom-10 z-10 hero-character-upin isolation-isolate"
        initial={{ x: -60, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 120 }}
      >
        <motion.div
          animate={{
            y: [0, -12, 0],
            rotate: [0, -3, 0, 3, 0],
          }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="relative"
        >
          <img src="/upin-wave-sprite.png" alt="Upin" className="w-20 h-20 sm:w-28 sm:h-28 object-contain character-sprite"
            onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; }}
          />
          {/* Speech bubble */}
          <motion.div
            animate={{ scale: [1, 1.1, 1], y: [0, -3, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-6 left-1/2 -translate-x-1/2 neo-card-sm bg-[#FFD93D] px-2 py-0.5 whitespace-nowrap"
          >
            <span className="font-baloo text-[8px] sm:text-[10px] font-bold text-[#111]">Hai! 👋</span>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Animated Ipin character — right side, pointing bounce */}
      <motion.div
        className="absolute right-2 sm:right-6 bottom-6 sm:bottom-10 z-10 hero-character-ipin isolation-isolate"
        initial={{ x: 60, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.8, type: "spring", stiffness: 120 }}
      >
        <motion.div
          animate={{
            y: [0, -10, 0],
            rotate: [0, 3, 0, -3, 0],
          }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
          className="relative"
        >
          <img src="/ipin-point-sprite.png" alt="Ipin" className="w-20 h-20 sm:w-28 sm:h-28 object-contain character-sprite"
            onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; }}
          />
          {/* Speech bubble */}
          <motion.div
            animate={{ scale: [1, 1.1, 1], y: [0, -3, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            className="absolute -top-6 left-1/2 -translate-x-1/2 neo-card-sm bg-[#4CAF50] px-2 py-0.5 whitespace-nowrap"
          >
            <span className="font-baloo text-[8px] sm:text-[10px] font-bold text-white">Bayar Sini! 💰</span>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Floating mascot badge */}
      <motion.div className="absolute top-2 right-2 sm:top-4 sm:right-4 z-10" animate={{ y: [0, -6, 0] }} transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}>
        <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl border-[3px] border-[#111] bg-[#FFD93D] overflow-hidden shadow-[3px_3px_0px_#111] flex items-center justify-center">
          <img src="/upinpay-logo.png" alt="UpinPay" className="w-8 h-8 sm:w-12 sm:h-12 object-contain"
            onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; if(t.parentElement) t.parentElement.innerHTML='<span class="font-baloo text-2xl font-bold text-[#111]">U</span>'; }}
          />
        </div>
        <div className="absolute -top-1 -left-1 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#4CAF50] border-2 border-[#111] flex items-center justify-center">
          <Sparkles className="w-2 h-2 sm:w-2.5 sm:h-2.5 text-white" />
        </div>
      </motion.div>

      {/* Tagline overlay at bottom */}
      <div className="absolute bottom-0 left-0 right-0 px-4 pb-2 pt-8 bg-gradient-to-t from-[#FFF6E9] via-[#FFF6E9]/70 to-transparent">
        <motion.h2 initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}
          className="font-baloo text-lg sm:text-2xl font-bold text-[#111] drop-shadow-sm"
        >
          Bayar QRIS, Senang Je! 🎉
        </motion.h2>
        <motion.p initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}
          className="font-poppins text-[10px] sm:text-xs text-[#111]/70"
        >
          Pembayaran cepat, aman, dan otomatis
        </motion.p>
      </div>
    </motion.section>
  );
}

/* ============================================================
   PAYMENT FORM — QRIS V1 ONLY, REQUIRED FIELDS
   ============================================================ */

function PaymentForm() {
  const {
    amount, setAmount,
    customerInfo, setCustomerInfo,
    setStatus, setPaymentData, setView, setError,
    setSelectedMethod,
  } = useUpinPayStore();

  const [isLoading, setIsLoading] = useState(false);
  const [customAmount, setCustomAmount] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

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
    setIsLoading(true); setError(null);
    try {
      const finalAmount = customAmount ? parseInt(customAmount) : amount;
      setStatus("loading");
      const response = await fetch("/api/payment/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          version: "v1",
          amount: finalAmount,
          useUniqueCode: true,
          packageIds: ["com.orderkuota.app"],
          expiredInMinutes: 15,
        }),
      });
      const data = await response.json();
      if (!response.ok || data.error) throw new Error(data.error || "Gagal membuat pembayaran");
      setPaymentData(data.data);
      setStatus("pending");
      setView("payment");
      // Telegram notification with invoice image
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
            paymentMethod: "QRIS V1",
          }),
        });
      } catch { /* silent */ }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
      setStatus("error");
    } finally { setIsLoading(false); }
  };

  const handleQuickAmount = (amt: number) => {
    setAmount(amt);
    setCustomAmount(String(amt));
    if (errors.amount) setErrors({ ...errors, amount: "" });
  };

  return (
    <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
      className="max-w-lg mx-auto px-4 py-6 space-y-5"
    >
      {/* Upin Ipin animated greeting at top of form */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="relative neo-card bg-white p-0 overflow-hidden"
      >
        <div className="flex items-center gap-3 p-4">
          <motion.div
            animate={{ y: [0, -4, 0], rotate: [0, -3, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="shrink-0"
          >
            <img src="/upin-wave-sprite.png" alt="Upin" className="w-16 h-16 sm:w-20 sm:h-20 object-contain character-sprite"
              onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; }}
            />
          </motion.div>
          <div className="flex-1">
            <p className="font-baloo text-sm font-bold text-[#111]">Hai! Mau bayar apa hari ini? 👋</p>
            <p className="font-poppins text-[10px] text-gray-500">Isi data di bawah, terus scan QR — gampang je!</p>
          </div>
          <motion.div
            animate={{ y: [0, -5, 0], rotate: [0, 3, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
            className="shrink-0"
          >
            <img src="/ipin-point-sprite.png" alt="Ipin" className="w-14 h-14 sm:w-18 sm:h-18 object-contain character-sprite"
              onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; }}
            />
          </motion.div>
        </div>
      </motion.div>

      {/* QRIS V1 Badge */}
      <div className="neo-card bg-[#4CAF50]/5 p-4 flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl border-2 border-[#111] bg-[#4CAF50] flex items-center justify-center shadow-[2px_2px_0px_#111]">
          <QrCode className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1">
          <p className="font-baloo text-sm font-bold text-[#111]">Pembayaran via QRIS V1</p>
          <p className="font-poppins text-[10px] text-gray-500">Scan QR dari e-wallet manapun — DANA, OVO, GoPay, ShopeePay, dll</p>
        </div>
        <div className="px-2 py-1 rounded-full bg-[#4CAF50] text-white text-[9px] font-bold border border-[#111]">V1</div>
      </div>

      {/* Customer Info — Name & WhatsApp REQUIRED */}
      <div className="neo-card bg-white p-4 space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <User className="w-4 h-4 text-[#3B82F6]" />
          <span className="font-baloo text-sm font-bold text-[#111]">Data Pembayar *</span>
        </div>
        <div>
          <label className="font-poppins text-xs font-semibold text-[#111] mb-1 block">
            Nama <span className="text-red-500">*</span> <span className="text-gray-400 font-normal">(bisa &quot;Anonim&quot;)</span>
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Nama kamu atau 'Anonim'..." value={customerInfo.name}
              onChange={(e) => { setCustomerInfo({ name: e.target.value }); if(errors.name) setErrors({...errors, name: ""}); }}
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border-2 font-poppins text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FFD93D] ${errors.name ? "border-red-400 bg-red-50/50" : "border-[#111] bg-[#FFF6E9]/50"}`}
            />
          </div>
          {errors.name && <p className="text-red-500 text-[10px] font-poppins mt-1">{errors.name}</p>}
          {/* Quick name buttons */}
          <div className="flex gap-2 mt-2">
            <button onClick={() => setCustomerInfo({ name: "Anonim" })}
              className="neo-card-sm px-2.5 py-1 bg-[#FFF6E9] text-[#111] text-[10px] font-bold hover:bg-[#FFD93D]/50 transition-all">
              🎭 Anonim
            </button>
          </div>
        </div>
        <div>
          <label className="font-poppins text-xs font-semibold text-[#111] mb-1 block">
            No. WhatsApp <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="tel" placeholder="08xxxxxxxxxx" value={customerInfo.phone}
              onChange={(e) => { setCustomerInfo({ phone: e.target.value }); if(errors.phone) setErrors({...errors, phone: ""}); }}
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border-2 font-poppins text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FFD93D] ${errors.phone ? "border-red-400 bg-red-50/50" : "border-[#111] bg-[#FFF6E9]/50"}`}
            />
          </div>
          {errors.phone && <p className="text-red-500 text-[10px] font-poppins mt-1">{errors.phone}</p>}
        </div>
      </div>

      {/* Amount Selection — Quick Fill */}
      <div className="neo-card bg-white p-4">
        <div className="flex items-center gap-2 mb-3">
          <Banknote className="w-4 h-4 text-[#4CAF50]" />
          <span className="font-baloo text-sm font-bold text-[#111]">Nominal Pembayaran</span>
        </div>
        <div className="grid grid-cols-4 gap-2 mb-3">
          {QUICK_AMOUNTS.map((amt) => (
            <button key={amt} onClick={() => handleQuickAmount(amt)}
              className={`neo-card-sm px-1.5 py-2 text-center text-[10px] font-bold transition-all ${
                customAmount === String(amt) ? "bg-[#4CAF50] text-white" : "bg-[#FFF6E9] text-[#111] hover:bg-[#FFD93D]/50"
              }`}
            >
              {formatCurrency(amt)}
            </button>
          ))}
        </div>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[#111]">Rp</span>
          <input type="number" placeholder="Masukkan nominal..." value={customAmount}
            onChange={(e) => { setCustomAmount(e.target.value); if(e.target.value) setAmount(parseInt(e.target.value) || 0); if(errors.amount) setErrors({...errors, amount: ""}); }}
            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border-2 font-poppins text-sm font-medium text-[#111] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FFD93D] focus:border-[#FFD93D] ${errors.amount ? "border-red-400 bg-red-50/50" : "border-[#111] bg-[#FFF6E9]/50"}`}
          />
        </div>
        {errors.amount && <p className="text-red-500 text-[10px] font-poppins mt-1">{errors.amount}</p>}
      </div>

      {/* QRIS Payment Button — Prominent QRIS branding */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleGeneratePayment} disabled={isLoading}
          className="w-full neo-btn bg-white py-0 text-[#111] flex flex-col items-stretch disabled:opacity-60 disabled:cursor-not-allowed overflow-hidden"
        >
          {isLoading ? (
            <div className="py-4 flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-[#4CAF50]" />
              <span className="font-poppins text-sm font-semibold text-[#111]">Memproses...</span>
            </div>
          ) : (
            <>
              {/* Top strip — QRIS logo + amount */}
              <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-[#4CAF50] to-emerald-500">
                <div className="flex items-center gap-2.5">
                  <img src="/qris-logo.png" alt="QRIS" className="h-8 sm:h-10 w-8 sm:w-10 object-contain rounded-lg"
                    onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; }}
                  />
                  <div className="text-left">
                    <p className="font-baloo text-sm sm:text-base font-bold text-white leading-tight">Bayar via QRIS</p>
                    <p className="font-poppins text-[9px] sm:text-[10px] text-white/70">Scan dari e-wallet manapun</p>
                  </div>
                </div>
                <div className="neo-card-sm bg-white px-3 py-1.5 flex items-center gap-1">
                  <Banknote className="w-4 h-4 text-[#4CAF50]" />
                  <span className="font-baloo text-sm sm:text-base font-bold text-[#111]">{formatCurrency(customAmount ? parseInt(customAmount) || 0 : amount)}</span>
                </div>
              </div>
              {/* Bottom strip — CORIS|UpinPay branding */}
              <div className="flex items-center justify-center gap-2 py-2 bg-[#FFF6E9] border-t-[3px] border-[#111]">
                <img src="/coris-upinpay-logo.png" alt="CORIS | UpinPay" className="h-5 sm:h-6 object-contain"
                  onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; }}
                />
              </div>
            </>
          )}
        </motion.button>
      </motion.div>
    </motion.section>
  );
}

/* ============================================================
   CHECK TRANSACTION PAGE
   ============================================================ */

function CheckTransactionPage() {
  const [txId, setTxId] = useState("");
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!txId.trim()) { setError("Masukkan Transaction ID!"); return; }
    setIsSearching(true); setError(""); setResult(null);
    try {
      const res = await fetch("/api/payment/check-status", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ transactionId: txId.trim() }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data.data || data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengecek transaksi");
    } finally { setIsSearching(false); }
  };

  const statusVal = (result?.status as string) || "";
  const amountVal = (result?.totalAmount as number) || (result?.amount as number) || 0;

  return (
    <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
      className="max-w-lg mx-auto px-4 py-6 space-y-5"
    >
      <div className="neo-card bg-white p-5 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Search className="w-5 h-5 text-[#4CAF50]" />
          <h3 className="font-baloo text-lg font-bold text-[#111]">Cek Transaksi</h3>
        </div>
        <p className="font-poppins text-xs text-gray-500">Masukkan Transaction ID untuk mengecek status pembayaran</p>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Masukkan Transaction ID..." value={txId}
              onChange={(e) => { setTxId(e.target.value); setError(""); }}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-[#111] bg-[#FFF6E9]/50 font-poppins text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FFD93D]"
              onKeyDown={(e) => { if(e.key === "Enter") handleSearch(); }}
            />
          </div>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleSearch} disabled={isSearching}
            className="neo-btn bg-[#4CAF50] text-white px-4 py-2.5 font-baloo text-sm font-bold flex items-center gap-1.5 disabled:opacity-60">
            {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Eye className="w-4 h-4" />} Cek
          </motion.button>
        </div>
        {error && <p className="text-red-500 text-[10px] font-poppins">{error}</p>}
      </div>

      {result && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="neo-card bg-white p-5 space-y-3">
          <div className="flex items-center justify-between mb-2">
            <span className="font-baloo text-sm font-bold text-[#111]">Hasil Pencarian</span>
            <StatusBadge status={statusVal} />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between py-2 border-b border-[#111]/10">
              <span className="font-poppins text-xs text-gray-500">Transaction ID</span>
              <div className="flex items-center gap-1.5">
                <span className="font-poppins text-xs font-mono font-semibold text-[#111] max-w-[180px] truncate">{txId}</span>
                <CopyButton text={txId} />
              </div>
            </div>
            {amountVal > 0 && (
              <div className="flex items-center justify-between py-2 border-b border-[#111]/10">
                <span className="font-poppins text-xs text-gray-500">Nominal</span>
                <span className="font-baloo text-sm font-bold text-[#4CAF50]">{formatCurrency(amountVal)}</span>
              </div>
            )}
            <div className="flex items-center justify-between py-2 border-b border-[#111]/10">
              <span className="font-poppins text-xs text-gray-500">Metode</span>
              <span className="font-poppins text-sm font-semibold text-[#111]">QRIS V1</span>
            </div>
          </div>
        </motion.div>
      )}
    </motion.section>
  );
}

/* ============================================================
   PAYMENT DETAIL / QRIS SECTION — WITH SAMPUL + REAL IMAGE
   ============================================================ */

function PaymentDetail() {
  const {
    paymentData, status, setStatus, setView,
    customerInfo, isPolling, setIsPolling,
  } = useUpinPayStore();

  const qrCanvasRef = useRef<HTMLDivElement>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isQrisOpen, setIsQrisOpen] = useState(false);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  const expiredAt = paymentData?.expiredAt ||
    new Date(Date.now() + (paymentData?.expiredInMinutes || 15) * 60 * 1000).toISOString();

  // Auto open QRIS sampul after animation
  useEffect(() => {
    if (paymentData?.qr_string) {
      const timer = setTimeout(() => setIsQrisOpen(true), 800);
      return () => clearTimeout(timer);
    }
  }, [paymentData?.qr_string]);

  // Auto polling
  useEffect(() => {
    if (!paymentData?.transactionId || status === "paid" || status === "success" || status === "expired") return;
    setIsPolling(true);
    const poll = async () => {
      try {
        const res = await fetch("/api/payment/check-status", {
          method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ transactionId: paymentData.transactionId }),
        });
        const data = await res.json();
        if (data.data?.status === "paid" || data.data?.status === "success") {
          setStatus("paid"); setView("success"); setIsPolling(false);
          try { await fetch("/api/telegram/notify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ transactionId: paymentData.transactionId, amount: paymentData.totalAmount, status: "success", customerName: customerInfo.name, customerPhone: customerInfo.phone, paymentMethod: "QRIS V1" }) }); } catch {}
          if (pollingRef.current) clearInterval(pollingRef.current);
        } else if (data.data?.status === "expired" || data.data?.status === "cancel") {
          setStatus("expired"); setView("expired"); setIsPolling(false);
          try { await fetch("/api/telegram/notify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ transactionId: paymentData.transactionId, amount: paymentData.totalAmount, status: "expired", customerName: customerInfo.name, customerPhone: customerInfo.phone, paymentMethod: "QRIS V1" }) }); } catch {}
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
    finalCanvas.width = 500; finalCanvas.height = 650;
    ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, 500, 650);
    ctx.strokeStyle = "#111"; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 496, 646);
    ctx.fillStyle = "#FFD93D"; ctx.fillRect(10, 10, 480, 55);
    ctx.fillStyle = "#111"; ctx.font = "bold 22px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("UpinPay - QRIS V1 Payment", 250, 44);
    ctx.drawImage(canvas, 75, 80, 350, 350);
    ctx.fillStyle = "#111"; ctx.font = "bold 28px sans-serif";
    ctx.fillText(formatCurrency(paymentData.totalAmount), 250, 465);
    ctx.font = "13px sans-serif"; ctx.fillStyle = "#666";
    ctx.fillText(`Invoice: ${paymentData.transactionId}`, 250, 495);
    ctx.font = "12px sans-serif"; ctx.fillStyle = "#888";
    ctx.fillText(`Nama: ${customerInfo.name} | WA: ${customerInfo.phone}`, 250, 520);
    ctx.fillStyle = "#4CAF50"; ctx.font = "bold 12px sans-serif";
    ctx.fillText("Powered by UpinPay • Aman & Terpercaya", 250, 620);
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
          <h3 className="font-baloo text-lg font-bold text-[#111]">Invoice Pembayaran</h3>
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
            <span className="font-poppins text-xs text-gray-500">Invoice ID</span>
            <div className="flex items-center gap-1.5">
              <span className="font-poppins text-xs font-mono font-semibold text-[#111] max-w-[140px] truncate">{paymentData.transactionId}</span>
              <CopyButton text={paymentData.transactionId} />
            </div>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-[#111]/10">
            <span className="font-poppins text-xs text-gray-500">Metode</span>
            <span className="font-poppins text-sm font-semibold text-[#111]">QRIS V1</span>
          </div>
        </div>
        <CountdownTimer expiredAt={expiredAt} />
      </div>

      {/* QRIS SAMPUL — Envelope Design with Real Image */}
      {paymentData.qr_string && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: 0.2 }}
          className="neo-card bg-white p-0 overflow-visible relative"
        >
          {/* Sampul / Cover */}
          <div className="relative">
            {/* Top banner with real Upin Ipin photo */}
            <div className="relative bg-gradient-to-br from-[#FFD93D] via-[#FFD93D] to-[#FFC107] rounded-t-2xl border-b-[3px] border-[#111] overflow-hidden">
              {/* Character banner as background */}
              <div className="absolute inset-0 opacity-15">
                <img src="/upinpay-banner.png" alt="" className="w-full h-full object-cover object-center"
                  onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; }}
                />
              </div>

              {/* Animated character sprites on sides */}
              <motion.div initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4, type: "spring" }}
                className="absolute left-1 -bottom-2 z-10">
                <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}>
                  <img src="/upin-wave-sprite.png" alt="Upin" className="w-14 h-14 sm:w-16 sm:h-16 object-contain character-sprite"
                    onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; }}
                  />
                </motion.div>
              </motion.div>
              <motion.div initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.6, type: "spring" }}
                className="absolute right-1 -bottom-2 z-10">
                <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}>
                  <img src="/ipin-point-sprite.png" alt="Ipin" className="w-14 h-14 sm:w-16 sm:h-16 object-contain character-sprite"
                    onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; }}
                  />
                </motion.div>
              </motion.div>

              {/* Speech bubbles */}
              <div className="animate-speech-bounce absolute top-2 left-2 z-20 neo-card-sm bg-[#FFD93D] px-2 py-0.5">
                <span className="font-baloo text-[9px] font-bold text-[#111]">Scan Yuk! 👆</span>
              </div>
              <div className="animate-speech-bounce absolute top-2 right-2 z-20 neo-card-sm bg-[#4CAF50] px-2 py-0.5" style={{ animationDelay: "0.5s" }}>
                <span className="font-baloo text-[9px] font-bold text-white">Bayar Sini! 💰</span>
              </div>

              {/* Text */}
              <div className="text-center relative z-5 py-3 px-16">
                <motion.div animate={{ y: [0, -3, 0] }} transition={{ duration: 2, repeat: Infinity }}>
                  <h3 className="font-baloo text-xl font-bold text-[#111]">📱 Scan QRIS Yuk!</h3>
                  <p className="font-poppins text-[10px] text-[#111]/70">Buka e-wallet, scan QR di bawah</p>
                </motion.div>
              </div>
            </div>

            {/* QR Code Area — with open animation */}
            <div className="p-5">
              <motion.div initial={false} animate={isQrisOpen ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="overflow-hidden"
              >
                {/* QR Code with scan animation */}
                <div className="relative mx-auto w-fit mb-4">
                  <div ref={qrCanvasRef}
                    className="p-3 rounded-2xl border-[3px] border-[#111] bg-white shadow-[4px_4px_0px_#111] relative overflow-hidden">
                    <QRCodeCanvas value={paymentData.qr_string} size={220} level="H" bgColor="#FFFFFF" fgColor="#111111" includeMargin={false}
                      imageSettings={{ src: "/upinpay-logo.png", height: 40, width: 40, excavate: true }}
                    />
                    {/* Animated scan line */}
                    <div className="absolute left-2 right-2 h-[2px] bg-gradient-to-r from-transparent via-[#4CAF50] to-transparent animate-scan-line opacity-70" />
                  </div>

                  {/* Speech bubbles near QR */}
                  <div className="animate-speech-bounce absolute -top-6 left-0 neo-card-sm bg-[#FFD93D] px-2 py-0.5 z-10">
                    <span className="font-baloo text-[9px] font-bold text-[#111]">Scan Yuk!</span>
                  </div>
                  <div className="animate-speech-bounce absolute -top-6 right-0 neo-card-sm bg-[#4CAF50] px-2 py-0.5 z-10" style={{ animationDelay: "0.5s" }}>
                    <span className="font-baloo text-[9px] font-bold text-white">Bayar Sini!</span>
                  </div>
                </div>

                {/* Amount Display */}
                <div className="text-center mb-4">
                  <p className="font-poppins text-xs text-gray-500 mb-1">Total Bayar</p>
                  <p className="font-baloo text-3xl font-bold text-[#4CAF50]">{formatCurrency(paymentData.totalAmount)}</p>
                </div>

                <div className="flex items-center justify-center gap-2 mb-4">
                  <span className="font-poppins text-xs text-gray-500">Invoice:</span>
                  <span className="font-mono text-xs font-semibold text-[#111]">{paymentData.transactionId}</span>
                  <CopyButton text={paymentData.transactionId} />
                </div>

                {/* Cara Bayar */}
                <div className="bg-[#FFF6E9] rounded-xl p-3 mb-4 space-y-2">
                  <div className="flex items-center gap-2 mb-1">
                    <img src="/upin-scan.png" alt="" className="w-5 h-5 object-contain character-sprite"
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

              {!isQrisOpen && (
                <div className="text-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-[#4CAF50] mx-auto mb-2" />
                  <p className="font-poppins text-sm text-gray-500">Menyiapkan QRIS...</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </motion.section>
  );
}

/* ============================================================
   SUCCESS PAGE — WITH UPIN IPIN CHARACTERS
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
            {/* Real Upin Ipin celebrating */}
            <motion.div initial={{ scale: 0, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.3, type: "spring" }}
              className="flex items-end justify-center gap-1 mb-3"
            >
              <motion.div
                animate={{ y: [0, -8, 0], rotate: [0, -5, 0] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
              >
                <img src="/upin-celebrate-sprite.png" alt="Upin" className="w-24 h-24 sm:w-28 sm:h-28 object-contain character-sprite"
                  onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; }}
                />
              </motion.div>
              <motion.div
                animate={{ y: [0, -10, 0], rotate: [0, 5, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
              >
                <img src="/ipin-celebrate-sprite.png" alt="Ipin" className="w-24 h-24 sm:w-28 sm:h-28 object-contain character-sprite"
                  onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; }}
                />
              </motion.div>
            </motion.div>
            {/* Success check overlay */}
            <div className="absolute -bottom-1 -right-1 w-10 h-10 rounded-full bg-[#4CAF50] border-3 border-[#111] flex items-center justify-center shadow-[2px_2px_0px_#111]">
              <CheckCircle2 className="w-5 h-5 text-white" />
            </div>
            {/* Sparkle decorations */}
            <motion.div animate={{ rotate: [0, 360] }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="absolute -top-2 -right-2"
            >
              <Sparkles className="w-5 h-5 text-[#FFD93D]" />
            </motion.div>
          </div>

          <motion.h2 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }}
            className="font-baloo text-2xl sm:text-3xl font-bold text-[#4CAF50] mt-4 text-center">
            PEMBAYARAN BERHASIL! 🎉
          </motion.h2>
          <motion.p initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.8 }}
            className="font-poppins text-sm text-gray-500 text-center mt-1">Transaksi kamu telah berhasil diproses</motion.p>

          {/* Fun speech bubble */}
          <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1 }}
            className="mt-3 neo-card-sm bg-[#FFD93D] px-4 py-2"
          >
            <p className="font-baloo text-sm font-bold text-[#111]">Terima kasih ye! 😄👍</p>
          </motion.div>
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
                <span className="font-poppins text-xs text-gray-500">WhatsApp</span>
                <span className="font-poppins text-sm font-semibold text-[#111]">{customerInfo.phone}</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="font-poppins text-xs text-gray-500">Nominal</span>
                <span className="font-baloo text-lg font-bold text-[#4CAF50]">{formatCurrency(paymentData.totalAmount)}</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="font-poppins text-xs text-gray-500">Invoice</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-xs font-semibold text-[#111] max-w-[140px] truncate">{paymentData.transactionId}</span>
                  <CopyButton text={paymentData.transactionId} />
                </div>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="font-poppins text-xs text-gray-500">Metode</span>
                <span className="font-poppins text-sm font-semibold text-[#111]">QRIS V1</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="font-poppins text-xs text-gray-500">Status</span>
                <StatusBadge status="paid" />
              </div>
            </div>
          </motion.div>
        )}
        <div className="space-y-3">
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => useUpinPayStore.getState().reset()}
            className="w-full neo-btn bg-gradient-to-r from-[#4CAF50] to-emerald-500 text-white py-3.5 font-baloo text-base font-bold flex items-center justify-center gap-2">
            <QrCode className="w-5 h-5" /> Bayar Lagi
          </motion.button>
          <motion.a href="https://wa.me/6283856801224" target="_blank" rel="noopener noreferrer"
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            className="w-full neo-btn bg-gradient-to-r from-green-500 to-green-600 text-white py-3.5 font-baloo text-base font-bold flex items-center justify-center gap-2 no-underline">
            <MessageCircle className="w-5 h-5" /> Chat Admin WA
          </motion.a>
        </div>
      </motion.section>
    </>
  );
}

/* ============================================================
   EXPIRED PAGE — WITH SAD UPIN IPIN CHARACTERS
   ============================================================ */

function ExpiredPage() {
  const { paymentData } = useUpinPayStore();
  return (
    <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-lg mx-auto px-4 py-8">
      <div className="flex flex-col items-center mb-6">
        {/* Animated Upin Ipin with sad expression */}
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="relative mb-4"
        >
          <motion.div
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="flex items-end justify-center gap-1"
          >
            <div className="relative">
              <img src="/upin-wave-sprite.png" alt="Upin" className="w-20 h-20 sm:w-24 sm:h-24 object-contain character-sprite-muted"
                onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; }}
              />
            </div>
            <div className="relative">
              <img src="/ipin-point-sprite.png" alt="Ipin" className="w-20 h-20 sm:w-24 sm:h-24 object-contain character-sprite-muted"
                onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; }}
              />
            </div>
          </motion.div>
          {/* Expired X overlay */}
          <div className="absolute -bottom-1 -right-1 w-10 h-10 rounded-full bg-red-500 border-3 border-[#111] flex items-center justify-center shadow-[2px_2px_0px_#111]">
            <XCircle className="w-5 h-5 text-white" />
          </div>
        </motion.div>

        <motion.h2 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}
          className="font-baloo text-2xl font-bold text-red-500 text-center"
        >
          PEMBAYARAN EXPIRED ⌛
        </motion.h2>
        <motion.p initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}
          className="font-poppins text-sm text-gray-500 text-center mt-1"
        >
          Waktu pembayaran telah habis
        </motion.p>

        {/* Sad speech bubble */}
        <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.7 }}
          className="mt-3 neo-card-sm bg-red-50 px-4 py-2"
        >
          <p className="font-baloo text-sm font-bold text-red-600">Yah... kehabisan waktu 😢</p>
        </motion.div>
      </div>

      {paymentData && (
        <div className="neo-card bg-white p-5 space-y-3 mb-6">
          <div className="flex items-center justify-between py-1.5">
            <span className="font-poppins text-xs text-gray-500">Invoice</span>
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
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showTapOverlay, setShowTapOverlay] = useState(true);
  const hasPlayedRef = useRef(false);

  // Try to play welcome sound on first user interaction
  const handleFirstInteraction = useCallback(() => {
    if (hasPlayedRef.current) return;
    hasPlayedRef.current = true;
    if (soundEnabled) {
      playWelcomeSound();
    }
    setShowTapOverlay(false);
  }, [soundEnabled]);

  // Also listen for any click/touch on the page to dismiss overlay
  useEffect(() => {
    const handler = () => {
      if (!hasPlayedRef.current) {
        hasPlayedRef.current = true;
        if (soundEnabled) {
          playWelcomeSound();
        }
        setShowTapOverlay(false);
      }
    };
    window.addEventListener("click", handler, { once: true });
    window.addEventListener("touchstart", handler, { once: true });
    return () => {
      window.removeEventListener("click", handler);
      window.removeEventListener("touchstart", handler);
    };
  }, [soundEnabled]);

  // Toggle sound
  const toggleSound = () => {
    setSoundEnabled((prev) => !prev);
  };

  // Replay welcome sound on toggle back on
  const handleSoundOn = () => {
    setSoundEnabled(true);
    resetWelcomeSound();
    hasPlayedRef.current = false;
    // Small delay then play
    setTimeout(() => {
      hasPlayedRef.current = true;
      playWelcomeSound();
    }, 100);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF6E9]">
      {/* Welcome Tap Overlay — shows on first load, plays sound on interaction */}
      <AnimatePresence>
        {showTapOverlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-[100] bg-[#FFF6E9]/95 backdrop-blur-sm flex flex-col items-center justify-center cursor-pointer"
            onClick={handleFirstInteraction}
            onTouchStart={handleFirstInteraction}
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="flex flex-col items-center gap-6"
            >
              {/* Animated Upin Ipin characters */}
              <div className="flex items-end gap-2">
                <motion.div
                  animate={{ y: [0, -8, 0], rotate: [0, -5, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                >
                  <img src="/upin-wave-sprite.png" alt="Upin" className="w-24 h-24 sm:w-32 sm:h-32 object-contain character-sprite"
                    onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; }}
                  />
                </motion.div>
                <motion.div
                  animate={{ y: [0, -10, 0], rotate: [0, 5, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
                >
                  <img src="/ipin-point-sprite.png" alt="Ipin" className="w-24 h-24 sm:w-32 sm:h-32 object-contain character-sprite"
                    onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; }}
                  />
                </motion.div>
              </div>

              {/* Logo */}
              <motion.div
                animate={{ scale: [1, 1.03, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className="flex flex-col items-center"
              >
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-[3px] border-[#111] bg-[#FFD93D] overflow-hidden shadow-[4px_4px_0px_#111] flex items-center justify-center mb-3">
                  <img src="/upinpay-logo.png" alt="UpinPay" className="w-14 h-14 sm:w-18 sm:h-18 object-contain"
                    onError={(e) => { const t = e.target as HTMLImageElement; t.style.display="none"; if(t.parentElement) t.parentElement.innerHTML='<span class="font-baloo text-3xl font-bold text-[#111]">U</span>'; }}
                  />
                </div>
                <h1 className="font-baloo text-3xl sm:text-4xl font-bold text-[#111]">UpinPay</h1>
                <p className="font-poppins text-xs sm:text-sm text-gray-500 mt-1">QRIS Payment Gateway</p>
              </motion.div>

              {/* Tap to start CTA */}
              <motion.button
                animate={{ scale: [1, 1.08, 1], boxShadow: ["3px 3px 0px #111", "5px 5px 0px #111", "3px 3px 0px #111"] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                className="neo-btn bg-gradient-to-r from-[#FFD93D] to-amber-400 text-[#111] px-8 py-4 font-baloo text-lg font-bold flex items-center gap-3 mt-2"
              >
                <Volume2 className="w-6 h-6" />
                Tap untuk Mulai! 🔊
              </motion.button>

              <motion.p
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className="font-poppins text-[10px] text-gray-400"
              >
                Sound akan diputar saat membuka app
              </motion.p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sound Toggle — floating button */}
      {!showTapOverlay && (
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5, type: "spring" }}
          onClick={soundEnabled ? toggleSound : handleSoundOn}
          className="fixed bottom-4 right-4 z-50 w-10 h-10 rounded-full border-2 border-[#111] bg-white flex items-center justify-center shadow-[2px_2px_0px_#111] hover:bg-[#FFD93D]/20 transition-colors"
          aria-label={soundEnabled ? "Matikan suara" : "Nyalakan suara"}
          title={soundEnabled ? "Matikan suara" : "Nyalakan suara"}
        >
          {soundEnabled ? (
            <Volume2 className="w-4 h-4 text-[#4CAF50]" />
          ) : (
            <VolumeX className="w-4 h-4 text-gray-400" />
          )}
        </motion.button>
      )}

      <Header />
      {(view === "form" || view === "check") && <Hero />}
      <ErrorBanner />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          {view === "form" && (
            <motion.div key="form" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }}>
              <PaymentForm />
            </motion.div>
          )}
          {view === "check" && (
            <motion.div key="check" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }}>
              <CheckTransactionPage />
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
      {/* Bottom Navigation — Always visible */}
      <footer className="mt-auto py-3 text-center">
        <p className="font-baloo text-[10px] text-[#111]/40">Powered by UpinPay</p>
      </footer>
    </div>
  );
}

import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Baloo_2, Poppins } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const baloo2 = Baloo_2({
  variable: "--font-baloo",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#FFD93D",
};

export const metadata: Metadata = {
  title: "UpinPay - Bayar Apa-Apa, Senang Je!",
  description:
    "Payment gateway terpercaya dengan QRIS. Bayar mudah, cepat, dan aman bersama UpinPay!",
  keywords: [
    "UpinPay",
    "payment gateway",
    "QRIS",
    "fintech",
    "pembayaran",
    "Indonesia",
  ],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "UpinPay - Bayar Apa-Apa, Senang Je!",
    description:
      "Payment gateway terpercaya dengan QRIS. Bayar mudah, cepat, dan aman!",
    type: "website",
    locale: "id_ID",
    siteName: "UpinPay",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${plusJakarta.variable} ${baloo2.variable} ${poppins.variable} antialiased`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}

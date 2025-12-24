import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "ChainVision AI - On-Chain Analysis Platform",
  description: "AI-powered on-chain analysis for Ethereum, BSC, and Solana. Analyze wallets, tokens, and market trends with advanced AI insights.",
  keywords: ["crypto", "blockchain", "on-chain analysis", "AI", "ethereum", "defi"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-[var(--bg-primary)]">
        <Header />
        <main>{children}</main>
      </body>
    </html>
  );
}

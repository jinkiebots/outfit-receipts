import type { Metadata } from "next";
import { Geist, Geist_Mono, VT323 } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/Toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const vt323 = VT323({
  variable: "--font-receipt",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Outfit Receipts",
  description: "Turn your daily outfits into stylish receipt-style cards",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${vt323.variable} antialiased min-h-screen bg-background`}
      >
        <main className="max-w-6xl mx-auto px-4 pb-20 pt-6">{children}</main>
        <Toaster />
      </body>
    </html>
  );
}

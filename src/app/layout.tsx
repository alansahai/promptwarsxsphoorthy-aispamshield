import type { Metadata } from "next";
import Script from "next/script";
import React from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Scam Shield — Detect, Explain & Prevent Digital Scams",
  description:
    "Check suspicious SMS, WhatsApp messages, emails, links, and screenshots for digital scams with plain-language explanations and India cyber safety guidance.",
  applicationName: "AI Scam Shield",
  keywords: [
    "scam detector",
    "phishing checker",
    "UPI fraud",
    "cybercrime 1930",
    "digital safety",
    "AI Scam Shield",
  ],
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.JSX.Element {
  return (
    <html lang="en">
      <head>
        <meta name="color-scheme" content="light dark" />
        <Script src="/theme-init.js" strategy="beforeInteractive" />
      </head>
      <body className="min-h-screen bg-bg-page text-text-primary">{children}</body>
    </html>
  );
}

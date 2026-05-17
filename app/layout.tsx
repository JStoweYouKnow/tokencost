import type { Metadata } from "next";
import { Bebas_Neue, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";

import { PricingProvider } from "@/components/PricingProvider";

import "./globals.css";

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

const bebas = Bebas_Neue({
  variable: "--font-bebas",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "TokenCost — AI Spend Tracker",
  description: "LLM, video, and image AI cost calculator",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plexSans.variable} ${plexMono.variable} ${bebas.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#f5f2ec] font-[family-name:var(--font-plex-sans)] text-[#1a1a1a]">
        <PricingProvider>{children}</PricingProvider>
      </body>
    </html>
  );
}

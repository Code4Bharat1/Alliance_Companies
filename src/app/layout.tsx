import type { Metadata } from "next";
import { Barlow_Condensed, Instrument_Serif, Montserrat } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { siteContent } from "@/data/content";
import { ScrollReset } from "@/components/layout/ScrollReset";

// Satoshi (Fontshare, ITF Free Font License) — variable, weights 300–900
const satoshi = localFont({
  src: "./fonts/Satoshi-Variable.woff2",
  variable: "--font-satoshi",
  weight: "300 900",
  display: "block",
  preload: true,
  adjustFontFallback: "Arial",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "block",
  preload: true,
  adjustFontFallback: true,
});

const montserrat = Montserrat({
  variable: "--font-logo",
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "block",
  preload: true,
  adjustFontFallback: true,
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-editorial-display",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "block",
  preload: true,
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  title: siteContent.meta.title,
  description: siteContent.meta.description,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${satoshi.variable} ${instrumentSerif.variable} ${montserrat.variable} ${barlowCondensed.variable}`}
    >
      <body className="min-h-screen supports-[min-height:100svh]:min-h-[100svh] text-[var(--color-navy)] font-sans antialiased">
        <ScrollReset />
        {children}
      </body>
    </html>
  );
}

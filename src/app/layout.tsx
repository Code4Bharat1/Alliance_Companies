import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Instrument_Serif, Lora, Montserrat } from "next/font/google";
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
  weight: ["500", "600", "700"],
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

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
  display: "block",
  preload: true,
  adjustFontFallback: true,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: siteContent.meta.title,
  description: siteContent.meta.description,
  formatDetection: {
    telephone: false,
    date: false,
    address: false,
    email: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${satoshi.variable} ${instrumentSerif.variable} ${montserrat.variable} ${barlowCondensed.variable} ${lora.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen supports-[min-height:100svh]:min-h-[100svh] text-[var(--color-navy)] font-sans antialiased"
      >
        <ScrollReset />
        {children}
      </body>
    </html>
  );
}

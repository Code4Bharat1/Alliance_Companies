import type { Metadata } from "next";
import { Inter_Tight, Instrument_Serif, Montserrat } from "next/font/google";
import "./globals.css";
import { siteContent } from "@/data/content";
import { ScrollReset } from "@/components/layout/ScrollReset";

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-logo",
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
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
      className={`${interTight.variable} ${instrumentSerif.variable} ${montserrat.variable}`}
    >
      <body className="min-h-screen text-[var(--color-navy)] font-sans antialiased">
        <ScrollReset />
        {children}
      </body>
    </html>
  );
}

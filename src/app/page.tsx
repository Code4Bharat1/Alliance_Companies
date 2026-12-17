import type { Metadata } from "next";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { BackgroundLayer } from "@/components/layout/BackgroundLayer";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { Statement } from "@/components/sections/Statement";
import { JourneyGallery } from "@/components/sections/JourneyGallery";
import { CompaniesStack } from "@/components/sections/CompaniesStack";
import { siteContent } from "@/data/content";

export const metadata: Metadata = {
  title: siteContent.meta.title,
  description: siteContent.meta.description,
  alternates: {
    canonical: "https://alliancecompanies.in/",
  },
  openGraph: {
    title: siteContent.meta.title,
    description: siteContent.meta.description,
    url: "https://alliancecompanies.in/",
    siteName: "Alliance Group of Companies",
    images: [
      {
        url: "https://alliancecompanies.in/og-image.png",
        width: 1200,
        height: 630,
        alt: "Alliance Group of Companies — Since 2011",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
};

export default function HomePage() {
  return (
    <SmoothScroll>
      <BackgroundLayer />
      <Navbar />
      <main id="main-content" className="relative bg-transparent">
        <Hero />
        <Statement />
        <JourneyGallery />
        <CompaniesStack />
      </main>
      <Footer />
    </SmoothScroll>
  );
}

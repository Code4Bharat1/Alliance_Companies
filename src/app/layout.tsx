import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Barlow_Condensed, Instrument_Serif, Lora, Montserrat } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { siteContent } from "@/data/content";
import { ScrollReset } from "@/components/layout/ScrollReset";
import GoogleAnalytics from "@/components/GoogleAnalytics";

// Satoshi (Fontshare, ITF Free Font License) — variable, weights 300–900
const satoshi = localFont({
  src: "./fonts/Satoshi-Variable.woff2",
  variable: "--font-satoshi",
  weight: "300 900",
  display: "swap",
  preload: true,
  adjustFontFallback: "Arial",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

const montserrat = Montserrat({
  variable: "--font-logo",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-editorial-display",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://alliancecompanies.in/"),
  title: {
    default: siteContent.meta.title,
    template: "%s | Alliance Group of Companies",
  },
  description: siteContent.meta.description,
  keywords: [
    "Alliance Group of Companies",
    "Alliance Group India",
    "Nexcore Institute of Technology",
    "Nexcore Alliance",
    "Student Alliance LLP",
    "EduMomentum",
    "education ecosystem India",
    "career acceleration",
    "student empowerment",
    "institutional growth",
    "higher education India",
    "technical skilling",
    "edtech India",
    "Alliance Group since 2011",
  ],
  authors: [{ name: "Alliance Group of Companies", url: "https://alliancecompanies.in/" }],
  creator: "Alliance Group of Companies",
  publisher: "Alliance Group of Companies",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-icon.png",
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
  twitter: {
    card: "summary_large_image",
    title: siteContent.meta.title,
    description: siteContent.meta.description,
    images: ["https://alliancecompanies.in/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "https://alliancecompanies.in/",
  },
  formatDetection: {
    telephone: false,
    date: false,
    address: false,
    email: false,
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://alliancecompanies.in/#organization",
      name: "Alliance Group of Companies",
      url: "https://alliancecompanies.in/",
      foundingDate: "2011",
      description: siteContent.meta.description,
      subOrganization: [
        {
          "@type": "EducationalOrganization",
          name: "Nexcore Institute of Technology",
          url: "https://nexcoreinstitute.org",
        },
        {
          "@type": "Organization",
          name: "Nexcore Alliance",
          url: "https://nexcorealliance.com",
        },
        {
          "@type": "Organization",
          name: "Student Alliance LLP",
          url: "https://studentalliancellp.com",
        },
        {
          "@type": "Organization",
          name: "EduMomentum",
          url: "https://www.edumomentum.com",
        },
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://alliancecompanies.in/#website",
      url: "https://alliancecompanies.in/",
      name: "Alliance Group of Companies",
      publisher: { "@id": "https://alliancecompanies.in/#organization" },
      inLanguage: "en-IN",
    },
    {
      "@type": "FAQPage",
      "@id": "https://alliancecompanies.in/#faq",
      mainEntity: [
        {
          "@type": "Question",
          name: "What is Alliance Group of Companies?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Alliance Group of Companies is an Indian education and career ecosystem founded in 2011, dedicated to building enduring institutions across education, career acceleration, student empowerment, and institutional growth.",
          },
        },
        {
          "@type": "Question",
          name: "Which companies are part of Alliance Group of Companies?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "The Alliance Group ecosystem includes four specialized organizations: Nexcore Institute of Technology, Nexcore Alliance, Student Alliance LLP, and EduMomentum.",
          },
        },
        {
          "@type": "Question",
          name: "When was Alliance Group of Companies founded?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Alliance Group of Companies was founded in 2011.",
          },
        },
      ],
    },
  ],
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
        <GoogleAnalytics />
        <Script
          id="schema-organization"
          type="application/ld+json"
          strategy="afterInteractive"
        >
          {JSON.stringify(organizationSchema)}
        </Script>
      </body>
    </html>
  );
}

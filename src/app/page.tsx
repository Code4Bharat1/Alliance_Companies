import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { BackgroundLayer } from "@/components/layout/BackgroundLayer";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { Statement } from "@/components/sections/Statement";
import { JourneyGallery } from "@/components/sections/JourneyGallery";
import { CompaniesStack } from "@/components/sections/CompaniesStack";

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

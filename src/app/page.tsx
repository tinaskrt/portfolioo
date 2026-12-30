"use client";

import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { PortfolioProvider } from "@/components/providers/PortfolioContext";
import { Navbar } from "@/components/ui/Navbar";
import { CvModal } from "@/components/ui/CvModal";
import { Footer } from "@/components/ui/Footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { PortfolioSection } from "@/components/sections/PortfolioSection";
import { ContactSection } from "@/components/sections/ContactSection";

export default function HomePage() {
  return (
    <SmoothScrollProvider>
      <PortfolioProvider>
        <div className="min-h-screen bg-[#05080f] text-[#f8fafc]">
          <a
            href="#main-content"
            className="skip-link"
          >
            Skip to main content
          </a>
          <Navbar />
          <main id="main-content">
            <HeroSection />
            <AboutSection />
            <PortfolioSection />
            <ContactSection />
          </main>
          <Footer />
          <CvModal />
        </div>
      </PortfolioProvider>
    </SmoothScrollProvider>
  );
}

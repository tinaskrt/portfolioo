"use client";

import { ChevronDown } from "lucide-react";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

export function HeroSection() {
  const { scrollToSection } = useSmoothScroll();

  return (
    <section
      id="home"
      aria-label="Hero — My Portfolio"
      className="relative h-screen min-h-[640px] overflow-hidden bg-[#05080f]"
    >
      {/* The supplied photograph includes its own figure; don't add a second silhouette. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/home-hero.png"
        alt="A silhouetted figure looking toward a mountain above a misty forest at dusk"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#05080f]/25 via-transparent to-[#05080f]/90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_38%,rgba(5,8,15,0.55)_100%)]"
      />

      <div className="absolute inset-x-0 top-[22%] z-10 px-5 text-center sm:top-[18%]">
        <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.42em] text-[#bfdbfe] drop-shadow-md sm:text-xs">
          Maria Cristina Florida
        </p>
        <h1 className="font-display text-5xl font-extrabold leading-[0.9] tracking-[0.02em] text-white drop-shadow-[0_12px_40px_rgba(0,0,0,0.75)] sm:text-7xl md:text-8xl">
          MY PORTFOLIO
        </h1>
      </div>

      <div className="absolute inset-x-0 bottom-7 z-10 flex flex-col items-center px-6 text-center sm:bottom-9">
        <p className="eyebrow-mono mb-1.5">Interactive Digital Story</p>
        <p className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
          Maria Cristina Florida
        </p>
        <button
          type="button"
          onClick={() => scrollToSection("about")}
          className="group mt-4 flex flex-col items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.28em] text-slate-200/80 transition-colors hover:text-[#60a5fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60a5fa]"
          aria-label="Scroll to About section"
        >
          <span>Scroll to explore</span>
          <ChevronDown className="h-4 w-4 animate-bounce text-[#60a5fa]" />
        </button>
      </div>
    </section>
  );
}

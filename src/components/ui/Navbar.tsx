"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Lock } from "lucide-react";
import Link from "next/link";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "portfolio", label: "Portfolio" },
  { id: "contact", label: "Contact" },
] as const;

type NavId = (typeof NAV_ITEMS)[number]["id"];

export function Navbar() {
  const { scrollToSection } = useSmoothScroll();
  const [active, setActive] = useState<NavId>("home");
  const [onLightSection, setOnLightSection] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      const probeY = y + window.innerHeight * 0.35;
      let current: NavId = "home";
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= probeY) {
          current = item.id;
        }
      }
      setActive(current);

      // Flip floating glass navbar to crisp frosted white when hovering over light Portfolio section
      const portfolioEl = document.getElementById("portfolio");
      if (portfolioEl) {
        const rect = portfolioEl.getBoundingClientRect();
        setOnLightSection(rect.top <= 76 && rect.bottom >= 76);
      } else {
        setOnLightSection(false);
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const handleNavigate = (id: NavId) => {
    setActive(id);
    setMobileOpen(false);
    scrollToSection(id, id === "home" ? 0 : -12);
  };

  return (
    <>
      <header className="fixed top-5 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
        <motion.nav
          initial={{ y: -22, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Primary Navigation"
          className={cn(
            "pointer-events-auto flex items-center gap-1 rounded-full px-2.5 py-2 transition-all duration-500 max-w-full",
            onLightSection ? "glass-nav-light" : "glass-nav"
          )}
        >
          {/* Desktop nav items — centered, clean, matching reference pill */}
          <ul className="hidden md:flex items-center gap-1" role="menubar">
            {NAV_ITEMS.map((item) => {
              const isActive = active === item.id;
              return (
                <li key={item.id} role="none">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleNavigate(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "relative rounded-full px-5 py-2 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6]",
                      isActive
                        ? "text-white"
                        : onLightSection
                        ? "text-slate-700 hover:text-slate-950"
                        : "text-white/85 hover:text-white"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="primary-nav-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-b from-[#3b82f6] to-[#2563eb] shadow-[0_8px_22px_-6px_rgba(37,99,235,0.75)]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Subtle admin icon */}
          <Link
            href="/admin"
            title="Admin Dashboard"
            aria-label="Open Admin Dashboard"
            className={cn(
              "hidden md:flex ml-1 h-8 w-8 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6]",
              onLightSection
                ? "text-slate-500 hover:bg-slate-900/5 hover:text-[#2563eb]"
                : "text-white/60 hover:bg-white/10 hover:text-[#60a5fa]"
            )}
          >
            <Lock className="h-3.5 w-3.5" />
          </Link>

          {/* Mobile brand + toggle */}
          <div className="flex md:hidden items-center gap-3 px-2">
            <button
              type="button"
              onClick={() => handleNavigate("home")}
              className={cn(
                "text-xs font-display font-bold tracking-wider uppercase",
                onLightSection ? "text-slate-900" : "text-white"
              )}
            >
              MCF
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full transition-colors",
                onLightSection
                  ? "text-slate-800 hover:bg-slate-900/8"
                  : "text-white hover:bg-white/10"
              )}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </motion.nav>
      </header>

      {/* Mobile Dropdown Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "fixed top-20 left-4 right-4 z-50 md:hidden rounded-3xl p-3",
              onLightSection ? "glass-nav-light" : "glass-nav"
            )}
          >
            <ul className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = active === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      className={cn(
                        "w-full rounded-2xl px-4 py-3 text-left text-sm font-semibold transition-colors",
                        isActive
                          ? "bg-[#2563eb] text-white"
                          : onLightSection
                          ? "text-slate-700 hover:bg-slate-900/5"
                          : "text-white/90 hover:bg-white/10"
                      )}
                    >
                      {item.label}
                    </button>
                  </li>
                );
              })}
              <li className="mt-1 pt-2 border-t border-white/10">
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-medium uppercase tracking-[0.12em]",
                    onLightSection
                      ? "text-slate-500 hover:bg-slate-900/5 hover:text-[#2563eb]"
                      : "text-slate-400 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Lock className="h-3.5 w-3.5" />
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

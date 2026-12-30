"use client";

import { useState, useRef, type MouseEvent } from "react";
import { motion } from "framer-motion";
import { MoreHorizontal } from "lucide-react";
import { usePortfolio } from "@/components/providers/PortfolioContext";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import type { PortfolioTab } from "@/types/portfolio";

interface FolderProps {
  id: PortfolioTab;
  title: string;
  count: number;
  previews: Array<{ title: string; imageUrl?: string }>;
  onSelect: () => void;
}

/**
 * Curved dark-frosted translucent glass folder inspired by modern OS glass folders:
 * - Curved top-right tab silhouette
 * - Recessed translucent U-notch front pocket lip
 * - Stacked preview cards inside that fan UP out of the pocket on hover
 * - Bold count + small label bottom-left, subtle `•••` pill bottom-right
 */
function CurvedGlassFolder({ title, count, previews, onSelect }: FolderProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 12,
      ry: (x - 0.5) * 14,
    });
  };

  const handleLeave = () => {
    setHovered(false);
    setTilt({ rx: 0, ry: 0 });
  };

  // Fill up to 3 preview sheets cleanly (real images when uploaded, sleek UI mock cards when empty)
  const sheets = [0, 1, 2].map((i) => previews[i] ?? null);

  return (
    <button
      ref={ref}
      type="button"
      onClick={onSelect}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      aria-label={`Open ${title} (${count} items)`}
      className="group relative block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6] focus-visible:ring-offset-4 focus-visible:ring-offset-[#05080f] rounded-[28px]"
      style={{ perspective: "1300px" }}
    >
      {/* Ambient glow shadow beneath folder */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-4 left-[10%] right-[10%] h-10 rounded-full blur-2xl transition-all duration-500"
        style={{
          background: hovered
            ? "radial-gradient(ellipse, rgba(59,130,246,0.34), transparent 72%)"
            : "radial-gradient(ellipse, rgba(0,0,0,0.85), transparent 72%)",
        }}
      />

      <div
        className="relative aspect-[16/11.4] w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
        style={{
          transformStyle: "preserve-3d",
          transform: hovered
            ? `rotateX(${tilt.rx + 3}deg) rotateY(${tilt.ry}deg) translateY(-8px)`
            : "rotateX(0deg) rotateY(0deg) translateY(0px)",
        }}
      >
        {/* === 1. BACK WALL SVG (with iconic curved top-right folder tab) === */}
        <svg
          viewBox="0 0 320 228"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full drop-shadow-[0_24px_48px_rgba(0,0,0,0.75)]"
          style={{ transform: "translateZ(-20px)" }}
        >
          <defs>
            <linearGradient id={`back-${title}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#0f172a" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#090d16" stopOpacity="0.98" />
            </linearGradient>
          </defs>
          <path
            d="M 28 34 L 122 34 C 142 34 148 8 170 8 L 292 8 C 308 8 318 18 318 34 L 318 200 C 318 215 307 226 292 226 L 28 226 C 13 226 2 215 2 200 L 2 60 C 2 45 13 34 28 34 Z"
            fill={`url(#back-${title})`}
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1.2"
          />
        </svg>

        {/* === 2. INTERNAL PREVIEW SHEETS (fan UP & outward on hover like Reference 4) === */}
        {[
          { idx: 0, restY: 22, hoverY: -44, hoverX: -20, hoverRot: -9, z: -12 },
          { idx: 1, restY: 16, hoverY: -58, hoverX: 0, hoverRot: 0, z: -6 },
          { idx: 2, restY: 12, hoverY: -38, hoverX: 22, hoverRot: 9, z: 0 },
        ].map((pos) => {
          const item = sheets[pos.idx];
          return (
            <div
              key={pos.idx}
              aria-hidden="true"
              className="absolute left-[8%] right-[8%] top-[16%] h-[58%] overflow-hidden rounded-xl border border-white/25 bg-[#0f172a] shadow-[0_14px_30px_rgba(0,0,0,0.55)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: hovered
                  ? `translate3d(${pos.hoverX}px, ${pos.hoverY}px, ${pos.z}px) rotate(${pos.hoverRot}deg) scale(1.03)`
                  : `translate3d(0px, ${pos.restY}px, ${pos.z}px) rotate(${(pos.idx - 1) * 1.2}deg)`,
                opacity: hovered ? 1 : 0.72,
              }}
            >
              {item?.imageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={item.imageUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                /* Minimal refined card skeleton matching dark/light UI cards peeking out */
                <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#f1f5f9] via-[#e2e8f0] to-[#cbd5e1] p-3 text-slate-900">
                  <div className="flex items-center justify-between">
                    <span className="h-2 w-12 rounded-full bg-[#2563eb]/85" />
                    <span className="flex gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 my-1">
                    <div className="h-10 rounded-lg bg-[#2563eb]/15 border border-[#2563eb]/20" />
                    <div className="h-10 rounded-lg bg-slate-300/70" />
                  </div>
                  <div className="space-y-1">
                    <div className="h-1.5 w-3/4 rounded-full bg-slate-500/50" />
                    <div className="h-1.5 w-1/2 rounded-full bg-slate-400/50" />
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* === 3. FRONT TRANSLUCENT GLASS POCKET (curved recessed U-notch lip) === */}
        <div
          className="absolute inset-0 origin-bottom transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: hovered
              ? "translateZ(18px) rotateX(-24deg)"
              : "translateZ(8px) rotateX(0deg)",
          }}
        >
          <svg
            viewBox="0 0 320 228"
            aria-hidden="true"
            className="h-full w-full"
            style={{
              filter: "drop-shadow(0 18px 34px rgba(0,0,0,0.65))",
            }}
          >
            <defs>
              <linearGradient id={`front-${title}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgba(148,163,184,0.32)" />
                <stop offset="40%" stopColor="rgba(30,41,59,0.52)" />
                <stop offset="100%" stopColor="rgba(9,13,22,0.82)" />
              </linearGradient>
              <linearGradient id={`rim-${title}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
                <stop offset="50%" stopColor="rgba(255,255,255,0.12)" />
                <stop offset="100%" stopColor="rgba(59,130,246,0.32)" />
              </linearGradient>
            </defs>
            {/* Front pocket path with curved left ear stepping down across center */}
            <path
              d="M 28 54 L 116 54 C 138 54 146 80 168 80 L 292 80 C 308 80 318 92 318 106 L 318 200 C 318 215 307 226 292 226 L 28 226 C 13 226 2 215 2 200 L 2 80 C 2 65 13 54 28 54 Z"
              fill={`url(#front-${title})`}
              stroke={`url(#rim-${title})`}
              strokeWidth="1.25"
            />
          </svg>

          {/* Subtle glass frost layer clipped smoothly inside bottom front region */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[35%] flex items-end justify-between px-7 pb-6">
            <div>
              <p className="font-display text-3xl sm:text-4xl font-bold leading-none text-white">
                {count}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-300/90">{title}</p>
            </div>

            <span className="flex h-8 w-12 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/85 backdrop-blur-md transition-all duration-300 group-hover:border-[#3b82f6]/60 group-hover:bg-[#2563eb] group-hover:text-white">
              <MoreHorizontal className="h-4 w-4" />
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}

export function PortfolioFolders() {
  const { data, setActivePortfolioTab } = usePortfolio();
  const { scrollToSection } = useSmoothScroll();

  const handleOpenFolder = (tab: PortfolioTab) => {
    setActivePortfolioTab(tab);
    scrollToSection("portfolio", -16);
  };

  const folders: Array<Omit<FolderProps, "onSelect">> = [
    {
      id: "projects",
      title: "Projects",
      count: data.projects.length,
      previews: data.projects.slice(0, 3).map((p) => ({
        title: p.title,
        imageUrl: p.thumbnailUrl || undefined,
      })),
    },
    {
      id: "certificates",
      title: "Certificates",
      count: data.certificates.length,
      previews: data.certificates.slice(0, 3).map((c) => ({
        title: c.title,
        imageUrl: c.imageUrl || undefined,
      })),
    },
    {
      id: "awards",
      title: "Awards",
      count: data.awards.length,
      previews: data.awards.slice(0, 3).map((a) => ({
        title: a.title,
        imageUrl: a.imageUrl || undefined,
      })),
    },
  ];

  return (
    <div className="mt-28 sm:mt-36">
      <div className="grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-8 lg:gap-10">
        {folders.map((folder, index) => (
          <motion.div
            key={folder.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{
              duration: 0.65,
              delay: index * 0.1,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <CurvedGlassFolder
              {...folder}
              onSelect={() => handleOpenFolder(folder.id)}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

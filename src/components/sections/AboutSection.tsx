"use client";

import { motion } from "framer-motion";
import {
  FileText,
  Code2,
  GraduationCap,
  Briefcase,
  ArrowRight,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import { usePortfolio } from "@/components/providers/PortfolioContext";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { PortfolioFolders } from "./PortfolioFolders";
import { formatYearRange, cn } from "@/lib/utils";

const EXPERIENCE_LABELS: Record<string, string> = {
  work: "Work",
  internship: "Internship",
  activity: "Activity",
};

export function AboutSection() {
  const { data, setCvModalOpen, setActivePortfolioTab } = usePortfolio();
  const { scrollToSection } = useSmoothScroll();
  const { profile, education, experience } = data;
  const isPlaceholderPortrait =
    !profile.profileImageUrl || profile.profileImageUrl.includes("portrait-placeholder");
  const portraitUrl = isPlaceholderPortrait
    ? "/images/maria-cristina-portrait.png"
    : profile.profileImageUrl;

  const nameParts = profile.fullName.trim().split(/\s+/);
  const firstLine = nameParts.length > 2 ? nameParts.slice(0, 2).join(" ") : nameParts[0] || "";
  const secondLine = nameParts.length > 2 ? nameParts.slice(2).join(" ") : nameParts.slice(1).join(" ");

  const handleViewProjects = () => {
    setActivePortfolioTab("projects");
    scrollToSection("portfolio", -16);
  };

  return (
    <section
      id="about"
      aria-label="About Maria Cristina Florida"
      className="topo-dark relative overflow-x-clip py-24 sm:py-32"
    >
      {/* Subtle cobalt ambient radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[#2563eb]/[0.07] blur-[140px]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        {/* Centered Bold Heading matching Screenshot 2 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="mb-14 sm:mb-20 text-center"
        >
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white">
            About Me
          </h2>
        </motion.div>

        {/* === PART A: PERSONAL INTRODUCTION (3-Column Layout matching Screenshot 2) === */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* LEFT SIDE: Blue "Hi, I'm" + Stacked Bold White Name + Blue "View CV" Button */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="order-2 lg:order-1 lg:col-span-4 space-y-5 text-center lg:text-left"
          >
            <div>
              <p className="font-display text-3xl sm:text-4xl md:text-[2.6rem] font-extrabold leading-[1.08] text-[#3b82f6]">
                Hi, I&rsquo;m
              </p>
              <h3 className="mt-1 font-display text-4xl sm:text-5xl font-extrabold leading-[1.06] text-white">
                {firstLine}
                {secondLine && (
                  <>
                    <br />
                    {secondLine}
                  </>
                )}
              </h3>
              {profile.tagline && (
                <p className="mt-3 text-xs font-mono uppercase tracking-[0.16em] text-slate-400">
                  {profile.tagline}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
              <button
                type="button"
                onClick={() => setCvModalOpen(true)}
                className="btn-primary-blue inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
              >
                <FileText className="h-4 w-4" />
                View CV
              </button>
              {profile.location && (
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-[#3b82f6]" />
                  {profile.location}
                </span>
              )}
            </div>
          </motion.div>

          {/* CENTER: Large Seamless Portrait blending naturally into dark canvas */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="order-1 lg:order-2 lg:col-span-4 mx-auto w-full max-w-[340px] lg:max-w-[380px]"
          >
            <div className="relative">
              {/* Soft cobalt halo behind portrait */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-10 bottom-10 rounded-full bg-[#2563eb]/15 blur-[64px]"
              />
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[28px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={portraitUrl}
                  alt={`${profile.fullName} portrait`}
                  className="h-full w-full object-cover object-top"
                />
                {/* Seamless dark bottom fade into topographic canvas like Reference 2 */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#05080f] via-[#05080f]/60 to-transparent"
                />

              </div>
            </div>
          </motion.div>

          {/* RIGHT SIDE: Clean bio copy + Cobalt-Blue "View Projects" Button */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="order-3 lg:col-span-4 space-y-5 text-center lg:text-left"
          >
            <p className="text-sm sm:text-[15px] leading-[1.75] text-slate-300">
              {profile.bio || profile.intro}
            </p>
            {profile.interests && (
              <p className="text-xs sm:text-sm leading-relaxed text-slate-400">
                {profile.interests}
              </p>
            )}
            <div className="pt-1 flex justify-center lg:justify-start">
              <button
                type="button"
                onClick={handleViewProjects}
                className="btn-primary-blue inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
              >
                <Code2 className="h-4 w-4" />
                View Projects
              </button>
            </div>
          </motion.div>
        </div>

        {/* === PART B: EDUCATION & EXPERIENCE (Numbered Circular Timelines matching Screenshot 3) === */}
        <div className="mt-28 sm:mt-36 grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-14">
          {/* LEFT: EDUCATION */}
          <div>
            <motion.h3
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6 }}
              className="mb-10 font-display text-2xl sm:text-3xl font-bold text-white"
            >
              Education
            </motion.h3>

            {education.length > 0 ? (
              <div className="relative space-y-9 before:absolute before:left-[17px] before:top-2 before:bottom-2 before:w-px before:bg-white/12">
                {education.map((edu, idx) => (
                  <motion.article
                    key={edu.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.55, delay: idx * 0.08 }}
                    className="group relative flex items-start gap-5"
                  >
                    {/* Numbered circular timeline node (active/first bright white, others muted dark) */}
                    <span
                      className={cn(
                        "relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all duration-300",
                        idx === 0
                          ? "bg-white text-[#05080f] shadow-[0_0_24px_rgba(255,255,255,0.45)]"
                          : "border border-white/15 bg-[#0d1424] text-slate-400 group-hover:bg-white group-hover:text-[#05080f] group-hover:shadow-[0_0_20px_rgba(255,255,255,0.35)]"
                      )}
                    >
                      {idx + 1}
                    </span>

                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-[#60a5fa]">
                            <GraduationCap className="h-3.5 w-3.5" />
                          </span>
                          <p className="truncate text-sm font-semibold text-slate-200">
                            {edu.school}
                          </p>
                        </div>
                        <span className="rounded-md bg-white/[0.07] px-2.5 py-1 font-mono text-[10px] text-slate-300">
                          {formatYearRange(edu.startYear, edu.endYear)}
                        </span>
                      </div>

                      <h4 className="mt-2 font-display text-lg sm:text-xl font-bold text-white">
                        {edu.degree}
                      </h4>

                      {edu.description && (
                        <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-400">
                          {edu.description}
                        </p>
                      )}

                      {edu.highlights?.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {edu.highlights.map((h, i) => (
                            <span
                              key={i}
                              className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-slate-300"
                            >
                              {h}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.article>
                ))}
              </div>
            ) : (
              <div className="relative flex items-start gap-5 before:hidden">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-[#05080f]">
                  1
                </span>
                <div className="flex-1 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#60a5fa]">
                    Editable Placeholder
                  </p>
                  <h4 className="mt-1 font-display text-lg font-bold text-white">
                    Add your educational background
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    Manage schools, degrees, years attended, and highlights inside the Admin
                    Dashboard.
                  </p>
                  <Link
                    href="/admin"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#60a5fa] hover:underline"
                  >
                    Open Admin <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: EXPERIENCE */}
          <div>
            <motion.h3
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6 }}
              className="mb-10 font-display text-2xl sm:text-3xl font-bold text-white"
            >
              Experience
            </motion.h3>

            {experience.length > 0 ? (
              <div className="relative space-y-9 before:absolute before:left-[17px] before:top-2 before:bottom-2 before:w-px before:bg-white/12">
                {experience.map((exp, idx) => (
                  <motion.article
                    key={exp.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.55, delay: idx * 0.08 }}
                    className="group relative flex items-start gap-5"
                  >
                    <span
                      className={cn(
                        "relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all duration-300",
                        idx === 0
                          ? "bg-white text-[#05080f] shadow-[0_0_24px_rgba(255,255,255,0.45)]"
                          : "border border-white/15 bg-[#0d1424] text-slate-400 group-hover:bg-white group-hover:text-[#05080f] group-hover:shadow-[0_0_20px_rgba(255,255,255,0.35)]"
                      )}
                    >
                      {idx + 1}
                    </span>

                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-[#60a5fa]">
                            <Briefcase className="h-3.5 w-3.5" />
                          </span>
                          <p className="truncate text-sm font-semibold text-slate-200">
                            {exp.organization}
                          </p>
                        </div>
                        <span className="rounded-md bg-white/[0.07] px-2.5 py-1 font-mono text-[10px] text-slate-300">
                          {formatYearRange(exp.startDate, exp.endDate)}
                        </span>
                      </div>

                      <h4 className="mt-2 font-display text-lg sm:text-xl font-bold text-white">
                        {exp.position}
                      </h4>

                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        {exp.location && <span>{exp.location}</span>}
                        {exp.location && <span>·</span>}
                        <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-300">
                          {EXPERIENCE_LABELS[exp.type] ?? exp.type}
                        </span>
                      </div>

                      {exp.description && (
                        <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-400">
                          {exp.description}
                        </p>
                      )}
                    </div>
                  </motion.article>
                ))}
              </div>
            ) : (
              <div className="relative flex items-start gap-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-[#05080f]">
                  1
                </span>
                <div className="flex-1 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#60a5fa]">
                    Editable Placeholder
                  </p>
                  <h4 className="mt-1 font-display text-lg font-bold text-white">
                    Add your experience &amp; activities
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    Manage work experience, internships, and organizations inside the Admin
                    Dashboard.
                  </p>
                  <Link
                    href="/admin"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#60a5fa] hover:underline"
                  >
                    Open Admin <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* === PART C: INTERACTIVE 3D GLASS FOLDERS (Screenshot 4) === */}
        <PortfolioFolders />
      </div>
    </section>
  );
}

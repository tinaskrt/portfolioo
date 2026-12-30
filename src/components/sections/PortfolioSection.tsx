"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Code2,
  Award,
  Trophy,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  Lock,
  CheckCircle2,
  Layers,
} from "lucide-react";
import Link from "next/link";
import { usePortfolio } from "@/components/providers/PortfolioContext";
import { ModalShell } from "@/components/ui/ModalShell";
import { GithubIcon } from "@/components/ui/BrandIcons";
import type {
  PortfolioTab,
  ProjectItem,
  CertificateItem,
  AwardItem,
} from "@/types/portfolio";
import { cn, safeHref } from "@/lib/utils";

const TABS: Array<{ id: PortfolioTab; label: string; icon: typeof Code2 }> = [
  { id: "projects", label: "Projects", icon: Code2 },
  { id: "certificates", label: "Certificates", icon: Award },
  { id: "awards", label: "Awards", icon: Trophy },
];

export function PortfolioSection() {
  const { data, activePortfolioTab, setActivePortfolioTab, loading } = usePortfolio();
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const [selectedCertificate, setSelectedCertificate] = useState<CertificateItem | null>(null);
  const [selectedAward, setSelectedAward] = useState<AwardItem | null>(null);
  const [projectPage, setProjectPage] = useState(0);

  const pageSize = 3;
  const totalProjectPages = Math.max(1, Math.ceil(data.projects.length / pageSize));
  const safePage = Math.min(projectPage, totalProjectPages - 1);
  const visibleProjects = data.projects.slice(
    safePage * pageSize,
    safePage * pageSize + pageSize
  );

  const openProject = (project: ProjectItem) => {
    setActiveGalleryIdx(0);
    setSelectedProject(project);
  };

  const projectImages = selectedProject
    ? [selectedProject.thumbnailUrl, ...(selectedProject.galleryUrls ?? [])].filter(Boolean)
    : [];

  return (
    <section
      id="portfolio"
      aria-label="Portfolio Showcase"
      className="topo-light relative overflow-x-clip py-24 sm:py-32 text-slate-900"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        {/* Bold Section Watermark Header matching Screenshot 5 */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mb-8 text-center"
        >
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900/85">
            Portfolio
          </h2>
        </motion.div>

        {/* Secondary Rectangular Elevated White Navigation Bar (Screenshot 5) */}
        <div className="sticky top-[82px] z-40 mb-14 flex justify-center">
          <div
            role="tablist"
            aria-label="Portfolio Categories"
            className="grid w-full max-w-3xl grid-cols-3 items-stretch overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 shadow-[0_14px_40px_-14px_rgba(15,23,42,0.16)] backdrop-blur-xl"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activePortfolioTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActivePortfolioTab(tab.id);
                    setProjectPage(0);
                  }}
                  className={cn(
                    "relative flex flex-col items-center justify-center gap-1 px-3 py-3.5 sm:py-4 text-xs sm:text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563eb]",
                    isActive ? "text-white" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="portfolio-subnav-bar"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      className="absolute inset-0 bg-gradient-to-b from-[#3b82f6] to-[#2563eb]"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Category Content */}
        {loading ? (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-[390px] animate-pulse rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="h-48 w-full rounded-2xl bg-slate-200" />
                <div className="mt-5 h-5 w-2/3 rounded-lg bg-slate-200" />
                <div className="mt-3 h-3 w-full rounded-lg bg-slate-100" />
                <div className="mt-2 h-3 w-4/5 rounded-lg bg-slate-100" />
              </div>
            ))}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {/* === PROJECTS (Crisp White Cards + Blue Details → + Blue < > Arrows) === */}
            {activePortfolioTab === "projects" && (
              <motion.div
                key="projects-panel"
                role="tabpanel"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="relative"
              >
                {data.projects.length > 0 ? (
                  <>
                    {/* Left Carousel Arrow */}
                    {totalProjectPages > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setProjectPage((prev) =>
                            prev === 0 ? totalProjectPages - 1 : prev - 1
                          )
                        }
                        aria-label="Previous projects"
                        className="hidden md:flex absolute -left-5 top-1/2 z-20 h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#2563eb] text-white shadow-[0_10px_24px_rgba(37,99,235,0.45)] transition hover:scale-105 hover:bg-[#1d4ed8]"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                    )}

                    {/* Right Carousel Arrow */}
                    {totalProjectPages > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setProjectPage((prev) => (prev + 1) % totalProjectPages)
                        }
                        aria-label="Next projects"
                        className="hidden md:flex absolute -right-5 top-1/2 z-20 h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#2563eb] text-white shadow-[0_10px_24px_rgba(37,99,235,0.45)] transition hover:scale-105 hover:bg-[#1d4ed8]"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    )}

                    <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
                      {visibleProjects.map((project) => (
                        <article
                          key={project.id}
                          className="group flex h-full flex-col overflow-hidden rounded-[26px] border border-slate-200/80 bg-white p-4 shadow-[0_14px_40px_-18px_rgba(15,23,42,0.14)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_54px_-20px_rgba(37,99,235,0.24)]"
                        >
                          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-slate-100">
                            {project.thumbnailUrl ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={project.thumbnailUrl}
                                alt={project.title}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-blue-50 text-blue-400">
                                <Layers className="h-10 w-10 opacity-70" />
                              </div>
                            )}
                          </div>

                          <div className="flex flex-1 flex-col px-2 pt-5 pb-1">
                            <h3 className="font-display text-xl font-extrabold text-slate-900">
                              {project.title}
                            </h3>
                            <p className="mt-2 line-clamp-2 text-xs sm:text-sm leading-relaxed text-slate-500">
                              {project.shortDescription}
                            </p>

                            {project.technologies?.length > 0 && (
                              <div className="mt-3.5 flex flex-wrap gap-1.5">
                                {project.technologies.slice(0, 3).map((tech, idx) => (
                                  <span
                                    key={idx}
                                    className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-600"
                                  >
                                    {tech}
                                  </span>
                                ))}
                              </div>
                            )}

                            <div className="mt-auto pt-5">
                              <button
                                type="button"
                                onClick={() => openProject(project)}
                                className="btn-primary-blue inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold"
                              >
                                Details
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>

                    {/* Mobile / Pagination controls */}
                    {totalProjectPages > 1 && (
                      <div className="mt-8 flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setProjectPage((prev) =>
                              prev === 0 ? totalProjectPages - 1 : prev - 1
                            )
                          }
                          className="md:hidden flex h-9 w-9 items-center justify-center rounded-full bg-[#2563eb] text-white"
                          aria-label="Previous page"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <div className="flex gap-1.5">
                          {Array.from({ length: totalProjectPages }, (_, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setProjectPage(idx)}
                              aria-label={`Page ${idx + 1}`}
                              className={cn(
                                "h-2 rounded-full transition-all",
                                idx === safePage
                                  ? "w-7 bg-[#2563eb]"
                                  : "w-2 bg-slate-300 hover:bg-slate-400"
                              )}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setProjectPage((prev) => (prev + 1) % totalProjectPages)
                          }
                          className="md:hidden flex h-9 w-9 items-center justify-center rounded-full bg-[#2563eb] text-white"
                          aria-label="Next page"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <EmptyLightState
                    icon={Code2}
                    title="Projects Collection Ready"
                    description="No projects have been published yet. Add your first project—with screenshots, tech stack, role, overview, and links—inside the Admin Dashboard."
                    actionLabel="Add Projects in Admin"
                  />
                )}
              </motion.div>
            )}

            {/* === CERTIFICATES === */}
            {activePortfolioTab === "certificates" && (
              <motion.div
                key="certificates-panel"
                role="tabpanel"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                {data.certificates.length > 0 ? (
                  <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
                    {data.certificates.map((cert) => (
                      <article
                        key={cert.id}
                        className="group relative aspect-[4/3] overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_14px_38px_-18px_rgba(15,23,42,0.16)] transition-all duration-300 hover:-translate-y-1.5"
                      >
                        {cert.imageUrl ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={cert.imageUrl}
                            alt={cert.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 p-6 text-center">
                            <Award className="mb-3 h-10 w-10 text-[#2563eb]/70" />
                            <p className="font-display text-lg font-bold text-slate-900">
                              {cert.title}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">{cert.issuer}</p>
                          </div>
                        )}

                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-slate-950/70 p-6 text-center opacity-0 backdrop-blur-md transition-all duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
                          <div>
                            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#60a5fa]">
                              {cert.issuer}
                            </p>
                            <h3 className="mt-1 font-display text-xl font-bold text-white">
                              {cert.title}
                            </h3>
                            {cert.issueDate && (
                              <p className="mt-1 font-mono text-[10px] text-slate-300">
                                {cert.issueDate}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedCertificate(cert)}
                            className="btn-primary-blue inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View Certificate
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <EmptyLightState
                    icon={Award}
                    title="Certificates Showcase Ready"
                    description="Upload images or PDFs of your earned certificates in the Admin Dashboard. Visitors will see crisp previews with an interactive viewer."
                    actionLabel="Upload Certificates in Admin"
                  />
                )}
              </motion.div>
            )}

            {/* === AWARDS === */}
            {activePortfolioTab === "awards" && (
              <motion.div
                key="awards-panel"
                role="tabpanel"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                {data.awards.length > 0 ? (
                  <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
                    {data.awards.map((award) => (
                      <article
                        key={award.id}
                        className="group relative aspect-[4/3] overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_14px_38px_-18px_rgba(15,23,42,0.16)] transition-all duration-300 hover:-translate-y-1.5"
                      >
                        {award.imageUrl ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={award.imageUrl}
                            alt={award.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 p-6 text-center">
                            <Trophy className="mb-3 h-10 w-10 text-[#2563eb]/70" />
                            <p className="font-display text-lg font-bold text-slate-900">
                              {award.title}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">{award.organization}</p>
                          </div>
                        )}

                        {award.imageUrl && (
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-4 transition-opacity duration-300 group-hover:opacity-0">
                            <p className="truncate font-display text-base font-bold text-white">
                              {award.title}
                            </p>
                          </div>
                        )}

                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-slate-950/72 p-6 text-center opacity-0 backdrop-blur-md transition-all duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
                          <div>
                            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#60a5fa]">
                              {award.organization}
                            </p>
                            <h3 className="mt-1 font-display text-xl font-bold text-white">
                              {award.title}
                            </h3>
                            {award.date && (
                              <p className="mt-1 font-mono text-[10px] text-slate-300">
                                {award.date}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedAward(award)}
                            className="btn-primary-blue inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View Award
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <EmptyLightState
                    icon={Trophy}
                    title="Awards Gallery Ready"
                    description="Showcase honors, recognitions, and commendations by uploading them inside the Admin Dashboard."
                    actionLabel="Add Awards in Admin"
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* === PROJECT DETAILS MODAL === */}
      <ModalShell
        open={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={selectedProject?.title ?? ""}
        subtitle={
          selectedProject
            ? [selectedProject.category, selectedProject.year].filter(Boolean).join(" · ")
            : undefined
        }
        maxWidthClass="max-w-4xl"
      >
        {selectedProject && (
          <div className="space-y-7 text-slate-200">
            {projectImages.length > 0 && (
              <div className="space-y-3">
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/10 bg-black/40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={projectImages[activeGalleryIdx] ?? projectImages[0]}
                    alt={`${selectedProject.title} screenshot ${activeGalleryIdx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>
                {projectImages.length > 1 && (
                  <div className="flex gap-2.5 overflow-x-auto pb-1">
                    {projectImages.map((imgUrl, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveGalleryIdx(idx)}
                        className={cn(
                          "relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border transition",
                          idx === activeGalleryIdx
                            ? "border-[#3b82f6] ring-2 ring-[#3b82f6]/40"
                            : "border-white/10 opacity-65 hover:opacity-100"
                        )}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imgUrl} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div>
              <h4 className="eyebrow-mono mb-2">Overview</h4>
              <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                {selectedProject.overview || selectedProject.shortDescription}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {selectedProject.objectives && (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <h4 className="eyebrow-mono mb-2">Purpose &amp; Objectives</h4>
                  <p className="text-sm leading-relaxed text-slate-400">
                    {selectedProject.objectives}
                  </p>
                </div>
              )}
              {selectedProject.role && (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <h4 className="eyebrow-mono mb-2">My Role &amp; Contributions</h4>
                  <p className="text-sm leading-relaxed text-slate-400">{selectedProject.role}</p>
                </div>
              )}
            </div>

            {selectedProject.features?.length > 0 && (
              <div>
                <h4 className="eyebrow-mono mb-3">Main Features</h4>
                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {selectedProject.features.map((feat, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-slate-200"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3b82f6]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selectedProject.technologies?.length > 0 && (
              <div>
                <h4 className="eyebrow-mono mb-3">Technologies Used</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedProject.technologies.map((tech, idx) => (
                    <span
                      key={idx}
                      className="rounded-xl border border-[#3b82f6]/30 bg-[#2563eb]/15 px-3 py-1.5 font-mono text-xs text-blue-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {(safeHref(selectedProject.liveUrl) || safeHref(selectedProject.repoUrl)) && (
              <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
                {safeHref(selectedProject.liveUrl) && (
                  <a
                    href={safeHref(selectedProject.liveUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary-blue inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Live Project
                  </a>
                )}
                {safeHref(selectedProject.repoUrl) && (
                  <a
                    href={safeHref(selectedProject.repoUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-button inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-white"
                  >
                    <GithubIcon className="h-3.5 w-3.5" />
                    Source Code
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </ModalShell>

      {/* === CERTIFICATE LIGHTBOX MODAL === */}
      <ModalShell
        open={Boolean(selectedCertificate)}
        onClose={() => setSelectedCertificate(null)}
        title={selectedCertificate?.title ?? ""}
        subtitle={
          selectedCertificate
            ? [selectedCertificate.issuer, selectedCertificate.issueDate].filter(Boolean).join(" · ")
            : undefined
        }
        maxWidthClass="max-w-5xl"
      >
        {selectedCertificate && (
          <div className="space-y-5">
            {selectedCertificate.imageUrl && (
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedCertificate.imageUrl}
                  alt={selectedCertificate.title}
                  className="mx-auto max-h-[70vh] w-auto object-contain"
                />
              </div>
            )}
            {selectedCertificate.description && (
              <p className="text-sm leading-relaxed text-slate-300">
                {selectedCertificate.description}
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              {safeHref(selectedCertificate.fileUrl) && (
                <a
                  href={safeHref(selectedCertificate.fileUrl)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary-blue inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open Full Document
                </a>
              )}
              {safeHref(selectedCertificate.credentialUrl) && (
                <a
                  href={safeHref(selectedCertificate.credentialUrl)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-button inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-white"
                >
                  Verify Credential
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        )}
      </ModalShell>

      {/* === AWARD LIGHTBOX MODAL === */}
      <ModalShell
        open={Boolean(selectedAward)}
        onClose={() => setSelectedAward(null)}
        title={selectedAward?.title ?? ""}
        subtitle={
          selectedAward
            ? [selectedAward.organization, selectedAward.date].filter(Boolean).join(" · ")
            : undefined
        }
        maxWidthClass="max-w-5xl"
      >
        {selectedAward && (
          <div className="space-y-5">
            {selectedAward.imageUrl && (
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedAward.imageUrl}
                  alt={selectedAward.title}
                  className="mx-auto max-h-[70vh] w-auto object-contain"
                />
              </div>
            )}
            {selectedAward.description && (
              <p className="text-sm leading-relaxed text-slate-300">{selectedAward.description}</p>
            )}
          </div>
        )}
      </ModalShell>
    </section>
  );
}

function EmptyLightState({
  icon: Icon,
  title,
  description,
  actionLabel,
}: {
  icon: typeof Code2;
  title: string;
  description: string;
  actionLabel: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[28px] border border-dashed border-slate-300 bg-white/80 px-6 py-20 text-center shadow-sm">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-[#2563eb]">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">{title}</h3>
      <p className="mt-2.5 max-w-md text-sm leading-relaxed text-slate-500">{description}</p>
      <Link
        href="/admin"
        className="btn-primary-blue mt-7 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em]"
      >
        <Lock className="h-3.5 w-3.5" />
        {actionLabel}
      </Link>
    </div>
  );
}

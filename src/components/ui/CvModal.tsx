"use client";

import Link from "next/link";
import { Download, ExternalLink, FileText, Lock } from "lucide-react";
import { ModalShell } from "./ModalShell";
import { usePortfolio } from "@/components/providers/PortfolioContext";
import { isPdfUrl, safeHref } from "@/lib/utils";

export function CvModal() {
  const { data, cvModalOpen, setCvModalOpen } = usePortfolio();
  const cvHref = safeHref(data.profile.cvUrl);
  const pdf = isPdfUrl(cvHref ?? undefined);

  return (
    <ModalShell
      open={cvModalOpen}
      onClose={() => setCvModalOpen(false)}
      title="Curriculum Vitae"
      subtitle={data.profile.fullName}
      maxWidthClass="max-w-5xl"
    >
      {cvHref ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
            <span className="text-xs font-mono uppercase tracking-[0.16em] text-[#98aaa1]">
              {pdf ? "PDF Document" : "Uploaded Résumé"}
            </span>
            <div className="flex items-center gap-2">
              <a
                href={cvHref}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-button inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#f0f4f1]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open Tab
              </a>
              <a
                href={cvHref}
                download
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563eb] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-white transition hover:bg-[#1d4ed8]"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </a>
            </div>
          </div>

          {pdf ? (
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/40">
              <iframe
                src={cvHref}
                title={`${data.profile.fullName} CV`}
                className="h-[68vh] w-full"
              />
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cvHref}
                alt={`${data.profile.fullName} CV`}
                className="mx-auto max-h-[70vh] w-auto object-contain"
              />
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-16 text-center">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#3b82f6]/30 bg-[#2563eb]/15 text-[#60a5fa]">
            <FileText className="h-7 w-7" />
          </div>
          <h4 className="font-display text-2xl text-[#f0f4f1]">No CV Uploaded Yet</h4>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#98aaa1]">
            Upload your latest PDF résumé or image CV inside the Admin Dashboard under Profile
            Information. Once uploaded, clicking &ldquo;View CV&rdquo; will display it right here.
          </p>
          <Link
            href="/admin"
            onClick={() => setCvModalOpen(false)}
            className="glass-button mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#60a5fa]"
          >
            <Lock className="h-3.5 w-3.5" />
            Upload via Admin
          </Link>
        </div>
      )}
    </ModalShell>
  );
}

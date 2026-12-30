"use client";

import Link from "next/link";
import { Lock } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#04070d] py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 text-center sm:flex-row sm:px-8 sm:text-left">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">
          © {new Date().getFullYear()} Maria Cristina Florida
        </p>
        <div className="flex items-center gap-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
            Portfolio
          </span>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400 transition hover:text-[#60a5fa]"
          >
            <Lock className="h-3 w-3" />
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}

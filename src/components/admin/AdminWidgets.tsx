"use client";

import { useState, useRef, type ReactNode } from "react";
import { Upload, CheckCircle2, AlertCircle, X, Trash2, Loader2 } from "lucide-react";
import { uploadToCloudinary } from "@/lib/cloudinary/upload";
import { cn } from "@/lib/utils";

export function ToastBanner({
  toast,
  onClose,
}: {
  toast: { type: "success" | "error"; message: string } | null;
  onClose: () => void;
}) {
  if (!toast) return null;
  return (
    <div
      role="status"
      className={cn(
        "fixed bottom-5 right-5 z-[100] flex max-w-md items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm shadow-2xl backdrop-blur-xl",
        toast.type === "success"
          ? "border-emerald-400/35 bg-[#0b1f17]/95 text-emerald-100"
          : "border-rose-400/35 bg-[#220d11]/95 text-rose-100"
      )}
    >
      {toast.type === "success" ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
      ) : (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
      )}
      <span className="leading-snug">{toast.message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="ml-auto text-white/60 hover:text-white"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  onConfirm,
  onCancel,
  loading,
}: {
  open: boolean;
  title: string;
  description: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}) {
  if (!open) return null;
  return (
    <div
      role="alertdialog"
      aria-modal="true"
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
    >
      <div className="glass-panel w-full max-w-md rounded-3xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-400/35 bg-rose-500/15 text-rose-200">
            <Trash2 className="h-4 w-4" />
          </span>
          <div>
            <h4 className="font-display text-2xl text-[#f4f7f4]">{title}</h4>
            <p className="mt-1 text-sm text-[#9fb1a8]">{description}</p>
          </div>
        </div>
        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="glass-button rounded-xl px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#d5e0da]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-rose-500 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminField({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#c8d5ce]">
        {label}
      </span>
      {children}
      {hint && !error && <span className="block text-[11px] text-[#7c9086]">{hint}</span>}
      {error && <span className="block text-xs text-rose-300">{error}</span>}
    </label>
  );
}

export function AssetUploader({
  label,
  folderPath,
  accept,
  currentUrl,
  onUploaded,
  onError,
  previewKind = "image",
}: {
  label: string;
  folderPath: string;
  accept: string;
  currentUrl?: string;
  onUploaded: (url: string) => void;
  onError: (msg: string) => void;
  previewKind?: "image" | "file";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);

  const handleFile = async (file?: File) => {
    if (!file) return;
    setProgress(0);
    try {
      const result = await uploadToCloudinary(file, folderPath, {
        previousUrl: previewKind === "image" || previewKind === "file" ? currentUrl : undefined,
        onProgress: (pct) => setProgress(pct),
      });
      onUploaded(result.url);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setTimeout(() => setProgress(null), 500);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#60a5fa]">
          {label}
        </span>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={progress !== null}
          className="glass-button inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#f0f4f1] disabled:opacity-60"
        >
          <Upload className="h-3.5 w-3.5 text-[#60a5fa]" />
          {progress !== null
            ? `Uploading ${progress}%`
            : currentUrl
            ? "Replace File"
            : "Upload File"}
        </button>
      </div>

      {progress !== null && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-[#2563eb] transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {currentUrl && previewKind === "image" && (
        <div className="relative h-28 w-40 overflow-hidden rounded-xl border border-white/10 bg-black/40">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={currentUrl} alt={label} className="h-full w-full object-cover" />
        </div>
      )}

      {currentUrl && previewKind === "file" && (
        <p className="truncate rounded-xl border border-white/8 bg-black/25 px-3 py-2 font-mono text-[11px] text-[#b4c4bc]">
          {currentUrl}
        </p>
      )}
    </div>
  );
}

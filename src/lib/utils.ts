export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatYearRange(start?: string, end?: string): string {
  if (!start && !end) return "Dates TBD";
  if (start && !end) return `${start} — Present`;
  if (!start && end) return end;
  return `${start} — ${end}`;
}

export function safeHref(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:" || parsed.protocol === "mailto:") {
      return trimmed;
    }
    return null;
  } catch {
    return null;
  }
}

export function isPdfUrl(url?: string): boolean {
  if (!url) return false;
  const lower = url.toLowerCase();
  return (
    /\.pdf(\?|$)/i.test(url) ||
    lower.includes("application%2fpdf") ||
    (lower.includes("res.cloudinary.com") && lower.includes("/raw/upload/"))
  );
}

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Standard utility function for merging Tailwind classes safely.
 * This is widely used by UI libraries (Aceternity, MagicUI, Shadcn)
 * to handle conditional classnames alongside Tailwind's class conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Allows only relative app paths (blocking protocol-relative '//'), https, http, and mailto URLs.
 */
export function sanitizeSafeUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:" ||
      parsed.protocol === "mailto:"
    ) {
      return trimmed;
    }
  } catch {
    return undefined;
  }

  return undefined;
}

const ISO_DATE_PREFIX_RE = /^(\d{4})-(\d{2})-(\d{2})(?:$|[T\s])/;

function formatSingleDate(value: string, pattern: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";

  const match = ISO_DATE_PREFIX_RE.exec(trimmed);
  if (!match) return trimmed;

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const parsed = new Date(year, monthIndex, day);

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== monthIndex ||
    parsed.getDate() !== day
  ) {
    return trimmed;
  }

  const useLongMonth = pattern.includes("MMMM");
  return new Intl.DateTimeFormat("en-US", {
    month: useLongMonth ? "long" : "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

/**
 * Formats ISO dates (`YYYY-MM-DD`) while keeping freeform date strings intact.
 */
export function formatDisplayDate(
  dateStr?: string | null,
  endDateStr?: string | null,
  pattern = "MMM d, yyyy"
): string {
  const start = (dateStr || "").trim();
  if (!start) return "Date TBA";

  const formattedStart = formatSingleDate(start, pattern);
  const end = (endDateStr || "").trim();
  if (!end) return formattedStart;

  const formattedEnd = formatSingleDate(end, pattern);
  if (!formattedEnd || formattedEnd === formattedStart) {
    return formattedStart;
  }
  return `${formattedStart} \u2013 ${formattedEnd}`;
}

export function validateOptionalUrl(url?: string | null): boolean {
  if (!url || !url.trim()) return true;
  const trimmed = url.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  return /^https?:\/\/.+/i.test(trimmed);
}

export function getErrorMessage(err: unknown, fallback = "Unexpected error"): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === "string" && err) return err;
  return fallback;
}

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

/**
 * Validates standard email addresses (including multi-level domains like
 * @acpce.ac.in, dots, hyphens, and + aliases) in linear time while rejecting
 * unsafe URI delimiters and control characters.
 */
export function isValidEmail(email?: string | null): boolean {
  if (!email) return false;
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 254) return false;

  const atIndex = trimmed.indexOf("@");
  if (atIndex <= 0 || atIndex !== trimmed.lastIndexOf("@")) return false;

  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);
  if (local.length > 64 || domain.length < 3 || domain.length > 253) return false;
  if (
    /[\s<>?&#/\\,;:"'()]/.test(local) ||
    local.startsWith(".") ||
    local.endsWith(".") ||
    local.includes("..")
  ) {
    return false;
  }

  const labels = domain.split(".");
  if (labels.length < 2) return false;
  const validLabels = labels.every(
    (label) =>
      label.length >= 1 &&
      label.length <= 63 &&
      /^[a-zA-Z0-9-]+$/.test(label) &&
      !label.startsWith("-") &&
      !label.endsWith("-")
  );
  return validLabels && labels[labels.length - 1].length >= 2;
}

/**
 * Validates a plain email address and returns a safe `mailto:` href without header/query injection.
 */
export function buildSafeMailto(email?: string | null): string | undefined {
  if (!email) return undefined;
  const trimmed = email.trim().replace(/^mailto:/i, "");
  if (!isValidEmail(trimmed)) {
    return undefined;
  }
  return `mailto:${trimmed}`;
}

export const FIRST_COMMITTEE_START_YEAR = 2025;
export const DEFAULT_ACADEMIC_YEAR = "2026-27";

const ACADEMIC_YEAR_RE = /^(\d{4})[-–](\d{2}|\d{4})$/;

/**
 * Formats a starting calendar year (e.g. 2025) as `"2025-26"`.
 */
export function formatAcademicYearLabel(startYear: number): string {
  const safeStart = Math.max(FIRST_COMMITTEE_START_YEAR, startYear);
  const nextSuffix = String((safeStart + 1) % 100).padStart(2, "0");
  return `${safeStart}-${nextSuffix}`;
}

/**
 * Extracts the starting year (>= 2025) from strings like `"2025-26"` or `"2025–2026"`.
 */
export function parseAcademicYearStart(value?: string | null): number | null {
  if (!value) return null;
  const match = ACADEMIC_YEAR_RE.exec(value.trim());
  if (!match) return null;
  const startYear = Number(match[1]);
  if (!Number.isInteger(startYear) || startYear < FIRST_COMMITTEE_START_YEAR) {
    return null;
  }
  return startYear;
}

/**
 * Normalizes any academic-year input to canonical `"YYYY-YY"` (>= 2025-26), returning fallback otherwise.
 */
export function normalizeAcademicYear(
  value?: string | null,
  fallback = DEFAULT_ACADEMIC_YEAR
): string {
  const startYear = parseAcademicYearStart(value);
  if (startYear === null) {
    const fallbackStart = parseAcademicYearStart(fallback) ?? FIRST_COMMITTEE_START_YEAR;
    return formatAcademicYearLabel(fallbackStart);
  }
  return formatAcademicYearLabel(startYear);
}

/**
 * Computes the active academic session with a June 1 rollover (`month >= 5` => new cycle).
 */
export function getCurrentAcademicYear(now: Date = new Date()): string {
  const startYear = now.getMonth() >= 5 ? now.getFullYear() : now.getFullYear() - 1;
  return formatAcademicYearLabel(Math.max(FIRST_COMMITTEE_START_YEAR, startYear));
}

/**
 * Builds pure ascending `"YYYY-YY"` options from 2025-26 through `currentYear + 1` plus populated DB years.
 */
export function buildCommitteeYears(
  currentYear: string = getCurrentAcademicYear(),
  extraYears: Array<string | undefined | null> = [],
  includeNextYear: boolean = true
): string[] {
  const currentStart = parseAcademicYearStart(currentYear) ?? FIRST_COMMITTEE_START_YEAR;
  const maxDefaultStart = includeNextYear ? currentStart + 1 : currentStart;
  const starts = new Set<number>();

  for (let yr = FIRST_COMMITTEE_START_YEAR; yr <= maxDefaultStart; yr++) {
    starts.add(yr);
  }

  for (const extra of extraYears) {
    const parsed = parseAcademicYearStart(extra);
    if (parsed !== null) {
      starts.add(parsed);
    }
  }

  return Array.from(starts)
    .sort((a, b) => a - b)
    .map((yr) => formatAcademicYearLabel(yr));
}

/**
 * Finds the most recent academic year >= 2026-27 with at least one matching record.
 */
export function resolveLatestPopulatedAcademicYear<T extends { academicYear?: string }>(
  items: readonly T[],
  fallback: string = DEFAULT_ACADEMIC_YEAR
): string {
  let latestStart: number | null = null;
  for (const item of items) {
    const start = parseAcademicYearStart(item.academicYear);
    if (start !== null && (latestStart === null || start > latestStart)) {
      latestStart = start;
    }
  }
  return latestStart !== null
    ? formatAcademicYearLabel(latestStart)
    : normalizeAcademicYear(fallback);
}

/**
 * Selects `currentYear` when populated; otherwise falls back to `latestPopulatedYear`.
 */
export function resolveDefaultAcademicYear<T extends { academicYear?: string }>(
  items: readonly T[],
  currentYear: string = getCurrentAcademicYear()
): string {
  const normalizedCurrent = normalizeAcademicYear(currentYear);
  const hasCurrent = items.some((item) => {
    const start = parseAcademicYearStart(item.academicYear);
    return start !== null && formatAcademicYearLabel(start) === normalizedCurrent;
  });
  if (hasCurrent) return normalizedCurrent;
  return resolveLatestPopulatedAcademicYear(items, normalizedCurrent);
}

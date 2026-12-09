"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_ACADEMIC_YEAR, getCurrentAcademicYear } from "./utils";

function subscribeAcademicYear(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onFocus = () => callback();
  window.addEventListener("focus", onFocus);
  return () => window.removeEventListener("focus", onFocus);
}

function getClientAcademicYearSnapshot(): string {
  return getCurrentAcademicYear();
}

function getServerAcademicYearSnapshot(): string {
  return DEFAULT_ACADEMIC_YEAR;
}

/**
 * SSR-hydration-safe hook returning the June-1-rolled academic year string (e.g. `"2026-27"`).
 */
export function useCurrentAcademicYear(): string {
  return useSyncExternalStore(
    subscribeAcademicYear,
    getClientAcademicYearSnapshot,
    getServerAcademicYearSnapshot
  );
}

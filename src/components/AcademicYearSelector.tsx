"use client";

import { Calendar } from "lucide-react";

interface AcademicYearSelectorProps {
  years: string[];
  selectedYear: string;
  onSelect: (year: string) => void;
  label?: string;
  theme?: "dark" | "light";
  accentColor?: string;
}

/**
 * Pure academic-year switcher (e.g. `2026-27`, `2027-28`) matching the v2.0 Sharplink bar style.
 */
export function AcademicYearSelector({
  years,
  selectedYear,
  onSelect,
  label = "ACADEMIC YEAR",
  theme = "dark",
  accentColor = "#0e76ff",
}: AcademicYearSelectorProps) {
  if (years.length === 0) return null;
  const isLight = theme === "light";

  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap items-center gap-[2px] max-w-full"
    >
      <span
        className={`h-[34px] px-3.5 backdrop-blur-md font-mono text-[13px] font-medium tracking-[1.04px] uppercase hidden sm:inline-flex items-center gap-1.5 shrink-0 select-none ${
          isLight
            ? "bg-[rgba(10,20,38,0.08)] text-[#0a1426]/80"
            : "bg-[rgba(238,238,240,0.07)] text-white/75"
        }`}
      >
        <Calendar
          className="w-3.5 h-3.5 shrink-0"
          style={{ color: accentColor }}
          aria-hidden="true"
        />
        {label}
      </span>
      {years.map((yr) => {
        const active = selectedYear === yr;
        return (
          <button
            key={yr}
            type="button"
            onClick={() => onSelect(yr)}
            aria-pressed={active}
            className="ui-button secondary allow-parent-hover shrink-0"
          >
            <div
              className={`content btn-secondary ${
                isLight
                  ? active
                    ? "theme-light !text-[#0a1426] !bg-[rgba(10,20,38,0.16)]"
                    : "theme-light !text-[#0a1426]/85"
                  : active
                    ? "theme-dark !text-white !bg-[rgba(238,238,240,0.16)]"
                    : "theme-dark !text-white/75"
              }`}
            >
              <div className="btn-content">
                <span className="flex items-center justify-center gap-1.5">
                  {active && (
                    <span
                      className="w-1.5 h-1.5 rounded-[1px] inline-block shrink-0"
                      style={{ backgroundColor: accentColor }}
                      aria-hidden="true"
                    />
                  )}
                  <span>{yr}</span>
                </span>
                <span className="flex items-center justify-center gap-1.5">
                  {active && (
                    <span
                      className="w-1.5 h-1.5 rounded-[1px] inline-block shrink-0"
                      style={{ backgroundColor: accentColor }}
                      aria-hidden="true"
                    />
                  )}
                  <span>{yr}</span>
                </span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Announcement banner shown when browsing a future academic year that has zero published items yet.
 */
export function FutureYearAnnouncement({
  selectedYear,
  latestPopulatedYear,
  itemLabel = "records",
  onJumpToLatest,
  theme = "dark",
  accentColor = "#0e76ff",
}: {
  selectedYear: string;
  latestPopulatedYear: string;
  itemLabel?: string;
  onJumpToLatest: (year: string) => void;
  theme?: "dark" | "light";
  accentColor?: string;
}) {
  const isLight = theme === "light";
  const isDefaultAccent = accentColor.toLowerCase() === "#0e76ff";
  return (
    <div
      className={`relative pt-8 pb-12 border-t border-dotted space-y-4 ${
        isLight ? "border-[#0a1426]/[0.16]" : "border-white/[0.16]"
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[-3px] left-0 w-[6px] h-[6px]"
        style={{ backgroundColor: accentColor }}
      />
      <p
        className={`font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] ${
          isLight
            ? "text-[#4a5d75]"
            : isDefaultAccent
              ? "text-[#9aa9bc]"
              : "text-white/75"
        }`}
      >
        Academic Session {selectedYear}
      </p>
      <p
        className={`text-[14px] font-sans max-w-xl leading-relaxed ${
          isLight
            ? "text-[#2c3f58]"
            : isDefaultAccent
              ? "text-[#b9cde6]/75"
              : "text-white/85"
        }`}
      >
        No {itemLabel} have been published for {selectedYear} yet. Incoming cohorts are added as
        the new academic session transitions.
      </p>
      {latestPopulatedYear !== selectedYear && (
        <button
          type="button"
          onClick={() => onJumpToLatest(latestPopulatedYear)}
          className={`inline-flex items-center gap-[2px] min-h-[34px] group/btn cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
            isDefaultAccent ? "focus-visible:ring-[#0e76ff]" : "focus-visible:ring-white/80"
          }`}
        >
          <span
            className={`h-[34px] px-4 transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] ${
              isLight
                ? isDefaultAccent
                  ? "bg-[#0a1426] text-white group-hover/btn:bg-[#0e76ff]"
                  : "bg-[#171717] text-white group-hover/btn:opacity-90"
                : isDefaultAccent
                  ? "bg-[#1a2029] text-white group-hover/btn:bg-[#0e76ff]"
                  : "bg-[#f3f3f3] text-[#0a0a0a] group-hover/btn:bg-white"
            }`}
          >
            View {latestPopulatedYear} Archive
          </span>
        </button>
      )}
    </div>
  );
}

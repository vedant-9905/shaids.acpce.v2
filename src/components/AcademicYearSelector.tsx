"use client";

import { Calendar } from "lucide-react";

interface AcademicYearSelectorProps {
  years: string[];
  selectedYear: string;
  onSelect: (year: string) => void;
  label?: string;
  theme?: "dark" | "light";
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
}: AcademicYearSelectorProps) {
  if (years.length === 0) return null;
  const isLight = theme === "light";

  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-nowrap overflow-x-auto no-scrollbar items-center gap-[2px] max-w-full"
    >
      <span
        className={`h-[34px] px-3.5 backdrop-blur-md font-mono text-[13px] font-medium tracking-[1.04px] uppercase hidden sm:inline-flex items-center gap-1.5 shrink-0 select-none ${
          isLight
            ? "bg-[rgba(10,20,38,0.06)] text-[#0a1426]/65"
            : "bg-[rgba(238,238,240,0.07)] text-white/65"
        }`}
      >
        <Calendar className="w-3.5 h-3.5 text-[#0e76ff] shrink-0" aria-hidden="true" />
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
                    : "theme-light !text-[#0a1426]/70"
                  : active
                    ? "theme-dark !text-white !bg-[rgba(238,238,240,0.16)]"
                    : "theme-dark !text-white/75"
              }`}
            >
              <div className="btn-content">
                <span className="flex items-center justify-center gap-1.5">
                  {active && (
                    <span
                      className="w-1.5 h-1.5 bg-[#0e76ff] rounded-[1px] inline-block shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span>{yr}</span>
                </span>
                <span className="flex items-center justify-center gap-1.5">
                  {active && (
                    <span
                      className="w-1.5 h-1.5 bg-[#0e76ff] rounded-[1px] inline-block shrink-0"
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
}: {
  selectedYear: string;
  latestPopulatedYear: string;
  itemLabel?: string;
  onJumpToLatest: (year: string) => void;
  theme?: "dark" | "light";
}) {
  const isLight = theme === "light";
  return (
    <div
      className={`relative pt-8 pb-12 border-t border-dotted space-y-4 ${
        isLight ? "border-[#0a1426]/[0.16]" : "border-white/[0.16]"
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[-3px] left-0 w-[6px] h-[6px] bg-[#0e76ff]"
      />
      <p
        className={`font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] ${
          isLight ? "text-[#4a5d75]" : "text-[#9aa9bc]"
        }`}
      >
        Academic Session {selectedYear}
      </p>
      <p
        className={`text-[14px] font-sans max-w-xl leading-relaxed ${
          isLight ? "text-[#2c3f58]" : "text-[#b9cde6]/75"
        }`}
      >
        No {itemLabel} have been published for {selectedYear} yet. Incoming cohorts are added as
        the new academic session transitions.
      </p>
      {latestPopulatedYear !== selectedYear && (
        <button
          type="button"
          onClick={() => onJumpToLatest(latestPopulatedYear)}
          className="inline-flex items-center gap-[2px] min-h-[34px] group/btn cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
        >
          <span
            className={`h-[34px] px-4 group-hover/btn:bg-[#0e76ff] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white ${
              isLight ? "bg-[#0a1426]" : "bg-[#1a2029]"
            }`}
          >
            View {latestPopulatedYear} Archive
          </span>
        </button>
      )}
    </div>
  );
}

"use client";

import { Calendar } from "lucide-react";

interface AcademicYearSelectorProps {
  years: string[];
  selectedYear: string;
  onSelect: (year: string) => void;
  label?: string;
}

/**
 * Pure academic-year switcher (e.g. `2026-27`, `2027-28`) matching the v2.0 Sharplink bar style.
 */
export function AcademicYearSelector({
  years,
  selectedYear,
  onSelect,
  label = "ACADEMIC YEAR",
}: AcademicYearSelectorProps) {
  if (years.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5 bg-[#080d1a] border border-[#262626] p-1 font-mono text-xs">
      <span className="px-2.5 py-1 text-[10px] text-[#a3a3a3] uppercase tracking-wider hidden sm:inline-flex items-center gap-1.5">
        <Calendar className="w-3 h-3 text-[#0e76ff]" />
        {label}
      </span>
      {years.map((yr) => (
        <button
          key={yr}
          type="button"
          onClick={() => onSelect(yr)}
          className={`px-3.5 py-1.5 transition-colors cursor-pointer ${
            selectedYear === yr
              ? "bg-[#0e76ff] text-white font-bold"
              : "text-[#a3a3a3] hover:text-white"
          }`}
        >
          {yr}
        </button>
      ))}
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
}: {
  selectedYear: string;
  latestPopulatedYear: string;
  itemLabel?: string;
  onJumpToLatest: (year: string) => void;
}) {
  return (
    <div className="card-frosted p-8 border border-[#0e76ff]/30 bg-[#061122] text-center space-y-4 font-mono text-xs">
      <div className="text-[#0e76ff] font-bold uppercase tracking-wider">
        Academic Session {selectedYear}
      </div>
      <p className="text-sm font-sans text-[#a3a3a3] max-w-xl mx-auto">
        No {itemLabel} have been published for {selectedYear} yet. Incoming cohorts are added as
        the new academic session transitions.
      </p>
      {latestPopulatedYear !== selectedYear && (
        <button
          type="button"
          onClick={() => onJumpToLatest(latestPopulatedYear)}
          className="px-4 py-2 bg-[#0e76ff] hover:bg-[#0062df] text-white font-bold transition-colors cursor-pointer"
        >
          VIEW {latestPopulatedYear} ARCHIVE
        </button>
      )}
    </div>
  );
}

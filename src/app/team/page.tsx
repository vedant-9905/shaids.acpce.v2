"use client";

import { useMemo, useState } from "react";
import { AcademicYearSelector, FutureYearAnnouncement } from "@/components/AcademicYearSelector";
import SharpLinkPersonCard from "@/components/SharpLinkPersonCard";
import ScrollTextReveal from "@/components/ScrollTextReveal";
import { useContent, type TeamMember } from "@/context/content-context";
import { isSupabaseConfigured } from "@/lib/supabase";
import { useCurrentAcademicYear } from "@/lib/use-academic-year";
import {
  buildCommitteeYears,
  normalizeAcademicYear,
  resolveDefaultAcademicYear,
  resolveLatestPopulatedAcademicYear,
} from "@/lib/utils";

const DEFAULT_TEAM: TeamMember[] = [
  {
    id: "tm-1",
    name: "Mihir Gosavi",
    role: "Student Committee President",
    category: "Core Committee",
    academicYear: "2026-27",
    image_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80",
    bio: "Leading SHAIDS technical initiatives, hackathons, and departmental symposiums.",
  },
  {
    id: "tm-2",
    name: "Tanay Kotian",
    role: "Vice President",
    category: "Core Committee",
    academicYear: "2026-27",
    image_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&q=80",
    bio: "Overseeing event operations, industry partnerships, and student welfare.",
  },
  {
    id: "tm-3",
    name: "Vedant Patil",
    role: "Technical Lead",
    category: "Tech Team",
    academicYear: "2026-27",
    image_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&q=80",
    bio: "Architecting web platforms, automated evaluation portals, and MLOps labs.",
  },
  {
    id: "tm-4",
    name: "Siddhi Kadam",
    role: "Documentation & Content Head",
    category: "Operations",
    academicYear: "2026-27",
    image_url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&q=80",
    bio: "Managing departmental publications, SIGMOID magazine, and research papers.",
  },
];

const CATEGORIES = ["All", "Core Committee", "Tech Team", "Operations"] as const;

export default function TeamPage() {
  const { team, loading, synced } = useContent();
  const currentYear = useCurrentAcademicYear();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [manualYear, setManualYear] = useState<string | null>(null);

  const activeTeam = useMemo(
    () => (team.length > 0 ? team : isSupabaseConfigured && synced ? [] : DEFAULT_TEAM),
    [team, synced]
  );

  const years = useMemo(
    () => buildCommitteeYears(currentYear, activeTeam.map((m) => m.academicYear)),
    [currentYear, activeTeam]
  );
  const latestPopulatedYear = useMemo(
    () => resolveLatestPopulatedAcademicYear(activeTeam, currentYear),
    [activeTeam, currentYear]
  );
  const effectiveYear = useMemo(
    () => manualYear ?? resolveDefaultAcademicYear(activeTeam, currentYear),
    [manualYear, activeTeam, currentYear]
  );

  const yearTeam = useMemo(
    () => activeTeam.filter((m) => normalizeAcademicYear(m.academicYear) === effectiveYear),
    [activeTeam, effectiveYear]
  );

  const filteredTeam = useMemo(
    () =>
      yearTeam.filter(
        (m) =>
          selectedCategory === "All" ||
          m.category === selectedCategory ||
          (!m.category && selectedCategory === "Core Committee")
      ),
    [yearTeam, selectedCategory]
  );

  const railLabel = selectedCategory === "All" ? "Student Committee" : selectedCategory;

  return (
    <div
      className="relative w-full min-h-dvh overflow-x-clip bg-[#000000] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-12 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-7"
      data-theme="dark"
    >
      <div className="relative z-10 w-full max-w-[1440px] mx-auto">
        {/* Top Editorial Heading Band (Pure Obsidian matching sharplink.com/about Leadership) */}
        <header className="pb-8 md:pb-10 border-b border-dotted border-white/[0.16]">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-5">
            <div>
              <h1
                className="font-sans font-normal tracking-[-0.04em] leading-[0.98] text-white"
                style={{ fontSize: "clamp(2.25rem, 6.2vw, 4.5rem)" }}
              >
                Student Team
              </h1>
              <p className="mt-4 text-[15.5px] md:text-[17px] text-[#a9b6c7] max-w-2xl leading-[1.5]">
                Working together to build a thriving ecosystem for the next generation of AI &amp;
                Data Science innovators.
              </p>
            </div>

            <AcademicYearSelector
              years={years}
              selectedYear={effectiveYear}
              onSelect={setManualYear}
            />
          </div>

          {/* SharpLink Joined Architectural Category Bar */}
          <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-[2px] mt-8 pt-6 border-t border-dotted border-white/[0.14] font-mono text-[11px] -mx-1 px-1">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 min-h-[40px] inline-flex items-center gap-2 shrink-0 uppercase tracking-[1.3px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] ${
                    active
                      ? "bg-[#f3f5f8] text-[#050a14] font-bold"
                      : "bg-white/[0.08] text-white/80 hover:bg-white/[0.14] hover:text-white"
                  }`}
                >
                  {active && (
                    <span className="w-[5px] h-[5px] bg-[#0e76ff] shrink-0" aria-hidden="true" />
                  )}
                  {cat}
                </button>
              );
            })}
          </div>
        </header>

        {/* Asymmetric Roster Grid: Left Title + Count | Right 4-Column Blue-Grid Portrait Cards */}
        <section className="py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-8">
          <div className="lg:col-span-3">
            <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-white">
              {railLabel}
            </h2>
            <p className="font-mono text-[13px] text-[#8a98ab] mt-1 tabular-nums">
              {filteredTeam.length}
            </p>
          </div>

          <div className="lg:col-span-9">
            {loading && !synced && activeTeam.length === 0 ? (
              <div className="py-16 border-t border-dotted border-white/[0.14] font-mono text-xs text-[#94a3b8]">
                Loading Student Committee...
              </div>
            ) : yearTeam.length === 0 && activeTeam.length > 0 ? (
              <FutureYearAnnouncement
                selectedYear={effectiveYear}
                latestPopulatedYear={latestPopulatedYear}
                itemLabel="student committee members"
                onJumpToLatest={setManualYear}
              />
            ) : filteredTeam.length === 0 ? (
              <div className="py-16 border-t border-dotted border-white/[0.14] font-mono text-xs text-[#94a3b8]">
                {activeTeam.length === 0
                  ? "Student Committee Updating"
                  : `No team members listed under "${selectedCategory}" for A.Y. ${effectiveYear}.`}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-12">
                {filteredTeam.map((m) => {
                  const imgSrc =
                    m.image_url ||
                    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&q=80";

                  return (
                    <SharpLinkPersonCard
                      key={m.id}
                      name={m.name}
                      role={m.role}
                      imageSrc={imgSrc}
                      href={`/team/${m.id}`}
                      tone="blue-grid"
                      buttonLabel="READ BIO"
                    />
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Closing Scroll-Scrubbed Statement (matches sharplink.com/about dark finale) */}
        <div className="pt-8">
          <ScrollTextReveal
            tone="dark"
            text="SHAIDS is led by students who build, organize, and mentor across every cohort at ACPCE. Our focus is curiosity, collaboration, discipline, and durability."
          />
        </div>
      </div>
    </div>
  );
}

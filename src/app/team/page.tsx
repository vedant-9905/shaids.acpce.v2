"use client";

import { useMemo, useState } from "react";
import { AcademicYearSelector, FutureYearAnnouncement } from "@/components/AcademicYearSelector";
import SharpLinkPersonCard from "@/components/SharpLinkPersonCard";
import ScrollTextReveal from "@/components/ScrollTextReveal";
import CopyReveal from "@/components/CopyReveal";
import PageAtmosphericBackdrop from "@/components/PageAtmosphericBackdrop";
import TextReveal from "@/components/TextReveal";
import { useContent } from "@/context/content-context";
import { DEFAULT_TEAM } from "@/lib/fallback-content";
import { isSupabaseConfigured } from "@/lib/supabase";
import { useCurrentAcademicYear } from "@/lib/use-academic-year";
import {
  buildCommitteeYears,
  normalizeAcademicYear,
  resolveDefaultAcademicYear,
  resolveLatestPopulatedAcademicYear,
} from "@/lib/utils";

export default function TeamPage() {
  const { team, loading, synced } = useContent();
  const currentYear = useCurrentAcademicYear();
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

  return (
    <div
      className="relative w-full min-h-dvh overflow-x-clip bg-[#000000] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-0 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-7"
      data-theme="dark"
    >
      <PageAtmosphericBackdrop />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto">
        {/* Top Editorial Heading Band */}
        <header className="pb-12 md:pb-16 border-b border-dotted border-white/[0.16]">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-5">
            <div>
              <h1
                className="font-sans font-normal tracking-[-0.04em] leading-[1.02] text-white"
                style={{ fontSize: "clamp(2.25rem, 6.2vw, 4.5rem)" }}
              >
                <TextReveal text="Meet the minds behind" as="span" inline highlight={false} />{" "}
                <TextReveal
                  text="SHAIDS"
                  as="span"
                  inline
                  delay={0.18}
                  textClassName="font-bold tracking-[-0.03em] text-white"
                />
              </h1>
              <CopyReveal delay={0.12} className="mt-4 text-[17px] md:text-[20px] text-[#b9cde6]/80 max-w-3xl leading-[1.45]">
                Working together to build a thriving ecosystem for the next generation of AI &amp;
                Data Science innovators.
              </CopyReveal>
            </div>

            <CopyReveal as="div" delay={0.12}>
              <AcademicYearSelector
                years={years}
                selectedYear={effectiveYear}
                onSelect={setManualYear}
              />
            </CopyReveal>
          </div>
        </header>

        {/* Asymmetric Roster Grid: Left Title + Count | Right 4-Column Blue-Grid Portrait Cards */}
        <section className="py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-8">
          <CopyReveal as="div" className="lg:col-span-3">
            <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-white">
              Student Committee
            </h2>
          </CopyReveal>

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
            ) : yearTeam.length === 0 ? (
              <div className="py-16 border-t border-dotted border-white/[0.14] font-mono text-xs text-[#94a3b8]">
                Student Committee Updating
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-12">
                {yearTeam.map((m, idx) => {
                  const imgSrc =
                    m.image_url ||
                    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&q=80";

                  return (
                    <CopyReveal as="div" delay={(idx % 4) * 0.04} key={m.id} className="h-full">
                    <SharpLinkPersonCard
                      name={m.name}
                      role={m.role}
                      imageSrc={imgSrc}
                      href={`/team/${m.id}`}
                      tone="blue-grid"
                      buttonLabel="READ BIO"
                    />
                    </CopyReveal>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Closing Scroll-Scrubbed Statement flowing directly into Footer (#0a234e) */}
        <div className="pt-8 pb-4">
          <ScrollTextReveal
            tone="dark"
            text="SHAIDS is led by students who build, organize, and mentor across every cohort at ACPCE. Our focus is curiosity, collaboration, discipline, and durability."
          />
        </div>
      </div>
    </div>
  );
}

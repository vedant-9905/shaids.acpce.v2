"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Code, Globe, Mail, Share2 } from "lucide-react";
import TextReveal from "@/components/TextReveal";
import { AcademicYearSelector, FutureYearAnnouncement } from "@/components/AcademicYearSelector";
import { useContent, type TeamMember } from "@/context/content-context";
import { isSupabaseConfigured } from "@/lib/supabase";
import { useCurrentAcademicYear } from "@/lib/use-academic-year";
import {
  buildCommitteeYears,
  buildSafeMailto,
  normalizeAcademicYear,
  resolveDefaultAcademicYear,
  resolveLatestPopulatedAcademicYear,
  sanitizeSafeUrl,
} from "@/lib/utils";

const DEFAULT_TEAM: TeamMember[] = [
  {
    id: "tm-1",
    name: "Mihir Gosavi",
    role: "Student Committee President",
    category: "Core Committee",
    academicYear: "2026-27",
    image_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80",
    github: "https://github.com",
    linkedin: "https://linkedin.com",
    instagram: "https://instagram.com",
    email: "mihir.gosavi@acpce.ac.in",
    bio: "Leading SHAIDS technical initiatives, hackathons, and departmental symposiums.",
  },
  {
    id: "tm-2",
    name: "Tanay Kotian",
    role: "Vice President",
    category: "Core Committee",
    academicYear: "2026-27",
    image_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80",
    github: "https://github.com",
    linkedin: "https://linkedin.com",
    instagram: "https://instagram.com",
    email: "tanay.kotian@acpce.ac.in",
    bio: "Overseeing event operations, industry partnerships, and student welfare.",
  },
  {
    id: "tm-3",
    name: "Vedant Patil",
    role: "Technical Lead",
    category: "Tech Team",
    academicYear: "2026-27",
    image_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80",
    github: "https://github.com",
    linkedin: "https://linkedin.com",
    instagram: "https://instagram.com",
    email: "vedant.patil@acpce.ac.in",
    bio: "Architecting web platforms, automated evaluation portals, and MLOps labs.",
  },
  {
    id: "tm-4",
    name: "Siddhi Kadam",
    role: "Documentation & Content Head",
    category: "Operations",
    academicYear: "2026-27",
    image_url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&q=80",
    github: "https://github.com",
    linkedin: "https://linkedin.com",
    instagram: "https://instagram.com",
    email: "siddhi.kadam@acpce.ac.in",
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

  return (
    <div
      className="w-full min-h-dvh bg-[#02040a] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-24 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-8"
      data-theme="dark"
    >
      <div className="layout-block max-w-7xl mx-auto">
        {/* Header Block */}
        <div className="mb-12 border-b border-[#262626] pb-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-4">
            <div>
              <div className="mono-small text-[#0e76ff] font-bold mb-3 flex items-center gap-2">
                <span className="w-2 h-2 bg-[#0e76ff] animate-ping" />
                STUDENT LEADERSHIP
              </div>
              <TextReveal
                text="Meet the minds behind SHAIDS"
                as="h1"
                className="text-[clamp(2.15rem,8vw,4.5rem)] font-bold tracking-tighter leading-none font-sans"
              />
            </div>

            <AcademicYearSelector
              years={years}
              selectedYear={effectiveYear}
              onSelect={setManualYear}
            />
          </div>

          <p className="body-large text-[#a3a3a3] max-w-3xl font-medium leading-relaxed">
            Working together to build a thriving ecosystem for the next generation of AI &amp; Data
            Science innovators.
          </p>

          <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 mt-8 pt-6 border-t border-white/10 font-mono text-xs -mx-1 px-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 min-h-[42px] shrink-0 border transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[#0e76ff] border-[#0e76ff] text-white font-bold"
                    : "bg-[#080d1a] border-[#262626] text-[#a3a3a3] hover:text-white"
                }`}
              >
                {cat.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Team Grid */}
        {loading && !synced && activeTeam.length === 0 ? (
          <div className="card-frosted p-12 border border-white/10 text-center text-[#a3a3a3] font-mono text-xs">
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
          <div className="card-frosted p-12 border border-white/10 text-center text-[#a3a3a3] font-mono text-xs">
            {activeTeam.length === 0
              ? "Student Committee Updating"
              : `No team members listed under "${selectedCategory}" for A.Y. ${effectiveYear}.`}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredTeam.map((m) => {
              const imgSrc =
                m.image_url ||
                "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80";
              const isDataUrl = imgSrc.startsWith("data:");
              const safeGithub = sanitizeSafeUrl(m.github);
              const safeLinkedin = sanitizeSafeUrl(m.linkedin);
              const safeInstagram = sanitizeSafeUrl(m.instagram);
              const safeMail = buildSafeMailto(m.email);

              return (
                <div
                  key={m.id}
                  className="card-frosted p-6 border border-white/10 has-pin has-pin--light flex flex-col justify-between space-y-4"
                >
                  <div>
                    <Link
                      href={`/team/${m.id}`}
                      className="relative w-full aspect-square mb-4 bg-[#080d1a] border border-[#262626] overflow-hidden block"
                    >
                      <Image
                        src={imgSrc}
                        alt={m.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover grayscale hover:grayscale-0 transition-all duration-500"
                        unoptimized={isDataUrl}
                      />
                    </Link>

                    <span className="mono-small bg-[#0e76ff]/20 text-[#0e76ff] border border-[#0e76ff]/30 px-2 py-0.5 text-[10px] font-bold block mb-2 w-fit">
                      {m.category || "CORE COMMITTEE"}
                    </span>
                    <Link
                      href={`/team/${m.id}`}
                      className="hover:text-[#0e76ff] transition-colors block"
                    >
                      <h2 className="text-xl font-bold font-sans text-white">{m.name}</h2>
                    </Link>
                    <div className="text-xs font-mono text-[#0e76ff] mt-0.5">{m.role}</div>
                    {m.bio && (
                      <p className="text-xs text-[#a3a3a3] mt-3 leading-relaxed line-clamp-3">
                        {m.bio}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#262626] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      {safeGithub && (
                        <a
                          href={safeGithub}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#a3a3a3] hover:text-white transition-colors"
                          title="GitHub"
                          aria-label={`${m.name} GitHub`}
                        >
                          <Code className="w-4 h-4" />
                        </a>
                      )}
                      {safeLinkedin && (
                        <a
                          href={safeLinkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#a3a3a3] hover:text-[#0e76ff] transition-colors"
                          title="LinkedIn"
                          aria-label={`${m.name} LinkedIn`}
                        >
                          <Globe className="w-4 h-4" />
                        </a>
                      )}
                      {safeInstagram && (
                        <a
                          href={safeInstagram}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#a3a3a3] hover:text-pink-400 transition-colors"
                          title="Instagram"
                          aria-label={`${m.name} Instagram`}
                        >
                          <Share2 className="w-4 h-4" />
                        </a>
                      )}
                      {safeMail && (
                        <a
                          href={safeMail}
                          className="text-[#a3a3a3] hover:text-white transition-colors"
                          title="Email"
                          aria-label={`Email ${m.name}`}
                        >
                          <Mail className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                    <Link
                      href={`/team/${m.id}`}
                      className="font-mono text-[11px] text-[#0e76ff] font-bold inline-flex items-center gap-1 hover:underline shrink-0"
                    >
                      PROFILE <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useQueryParam } from "@/lib/use-query-param";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Code2,
  GraduationCap,
  Music,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useContent } from "@/context/content-context";
import CopyReveal from "@/components/CopyReveal";

const FEST_PORTALS = [
  {
    index: "01",
    title: "VECTORS 2026",
    subtitle: "Annual Technical Fest",
    href: "/events/fests/vectors",
    icon: Sparkles,
    gradient: "linear-gradient(150deg, rgba(16, 185, 129, 0.34) 0%, rgba(6, 78, 59, 0.86) 62%, rgba(2, 44, 34, 0.94) 100%)",
    pinColor: "#10b981",
    labelClass: "text-[#a7f3d0]",
    hoverBorder: "hover:border-[#34d399]/60",
    arrowHover: "group-hover:bg-[#059669]",
    ringClass: "focus-visible:ring-[#10b981]",
  },
  {
    index: "02",
    title: "KURUKSHETRA 2026",
    subtitle: "Annual Sports Fest",
    href: "/events/fests/kurukshetra",
    icon: Trophy,
    gradient: "linear-gradient(150deg, rgba(245, 158, 11, 0.34) 0%, rgba(146, 64, 14, 0.84) 62%, rgba(69, 26, 3, 0.94) 100%)",
    pinColor: "#f59e0b",
    labelClass: "text-[#fde68a]",
    hoverBorder: "hover:border-[#fbbf24]/60",
    arrowHover: "group-hover:bg-[#d97706]",
    ringClass: "focus-visible:ring-[#f59e0b]",
  },
  {
    index: "03",
    title: "RHYTHMS 2026",
    subtitle: "Annual Cultural Fest",
    href: "/events/fests/rhythms",
    icon: Music,
    gradient: "linear-gradient(150deg, rgba(225, 29, 72, 0.34) 0%, rgba(136, 19, 55, 0.84) 62%, rgba(76, 5, 25, 0.94) 100%)",
    pinColor: "#e11d48",
    labelClass: "text-[#fecdd3]",
    hoverBorder: "hover:border-[#fb7185]/60",
    arrowHover: "group-hover:bg-[#e11d48]",
    ringClass: "focus-visible:ring-[#e11d48]",
  },
];

const ACHIEVEMENT_PORTALS = [
  {
    index: "01",
    title: "NPTEL Certifications",
    subtitle: "SWAYAM NPTEL",
    href: "/about/achievements/nptel",
    icon: Award,
    desc: "National-level SWAYAM NPTEL certifications earned by students and faculty members.",
    gradient:
      "linear-gradient(150deg, rgba(245, 158, 11, 0.26) 0%, rgba(120, 53, 15, 0.56) 52%, rgba(28, 14, 4, 0.88) 100%)",
    pinColor: "#fbbf24",
    labelClass: "text-[#fde68a]",
    iconBoxClass:
      "bg-amber-400/18 border-amber-300/35 text-[#fde68a] group-hover:bg-[#d97706] group-hover:text-white",
    titleHoverClass: "group-hover:text-[#fef3c7]",
    ctaHoverClass: "group-hover:text-[#fde68a]",
    arrowHoverClass: "group-hover:bg-[#d97706]",
    hoverBorderClass: "hover:border-amber-300/55",
    ringClass: "focus-visible:ring-[#f59e0b]",
  },
  {
    index: "02",
    title: "National & Intercollegiate Highlights",
    subtitle: "Competition Victories",
    href: "/about/achievements/highlights",
    icon: Trophy,
    desc: "Smart India Hackathon triumphs, intercollegiate trophies, and research milestones.",
    gradient:
      "linear-gradient(150deg, rgba(6, 182, 212, 0.26) 0%, rgba(14, 116, 144, 0.56) 52%, rgba(6, 34, 48, 0.88) 100%)",
    pinColor: "#22d3ee",
    labelClass: "text-[#a5f3fc]",
    iconBoxClass:
      "bg-cyan-400/18 border-cyan-300/35 text-[#a5f3fc] group-hover:bg-[#0891b2] group-hover:text-white",
    titleHoverClass: "group-hover:text-[#cffafe]",
    ctaHoverClass: "group-hover:text-[#a5f3fc]",
    arrowHoverClass: "group-hover:bg-[#0891b2]",
    hoverBorderClass: "hover:border-cyan-300/55",
    ringClass: "focus-visible:ring-[#06b6d4]",
  },
  {
    index: "03",
    title: "Best Capstone Projects",
    subtitle: "Student Innovations",
    href: "/about/achievements/projects",
    icon: Code2,
    desc: "Production-grade final-year capstones, research prototypes, and campus deployments.",
    gradient:
      "linear-gradient(150deg, rgba(132, 204, 22, 0.24) 0%, rgba(63, 98, 18, 0.58) 52%, rgba(19, 34, 7, 0.88) 100%)",
    pinColor: "#a3e635",
    labelClass: "text-[#d9f99d]",
    iconBoxClass:
      "bg-lime-400/18 border-lime-300/35 text-[#d9f99d] group-hover:bg-[#65a30d] group-hover:text-white",
    titleHoverClass: "group-hover:text-[#ecfccb]",
    ctaHoverClass: "group-hover:text-[#d9f99d]",
    arrowHoverClass: "group-hover:bg-[#65a30d]",
    hoverBorderClass: "hover:border-lime-300/55",
    ringClass: "focus-visible:ring-[#84cc16]",
  },
];

const BATCHES: Array<{
  key: "SE" | "TE" | "BE";
  label: string;
  evenSem: string;
  oddSem: string;
}> = [
  { key: "SE", label: "SE (Second Year)", evenSem: "Sem IV (Even Semester)", oddSem: "Sem III (Odd Semester)" },
  { key: "TE", label: "TE (Third Year)", evenSem: "Sem VI (Even Semester)", oddSem: "Sem V (Odd Semester)" },
  { key: "BE", label: "BE (Final Year)", evenSem: "Sem VIII (Even Semester)", oddSem: "Sem VII (Odd Semester)" },
];

function getRankBadgeClass(rank: string): string {
  const normalized = rank.toLowerCase();
  if (normalized.includes("1")) {
    return "bg-amber-400/20 text-amber-200 border border-amber-300/35";
  }
  if (normalized.includes("2")) {
    return "bg-slate-200/15 text-slate-100 border border-slate-200/30";
  }
  if (normalized.includes("3")) {
    return "bg-orange-400/18 text-orange-200 border border-orange-300/30";
  }
  return "bg-[#0e76ff]/20 text-[#bfdbfe] border border-[#60a5fa]/30";
}

export default function AchievementsHubClient() {
  const { toppers, domainAwards } = useContent();
  const [rawSem, setRawSem] = useQueryParam("sem");
  const selectedSem: "Even" | "Odd" = rawSem === "Odd" ? "Odd" : "Even";
  const setSelectedSem = (sem: "Even" | "Odd") => setRawSem(sem === "Even" ? null : sem);

  const semToppers = toppers.filter((t) => t.semType === selectedSem);

  return (
    <div className="pt-12 md:pt-16 pb-20 space-y-16 md:space-y-20">
      {/* Standardized Heading */}
      <CopyReveal as="div" className="pb-10 md:pb-12 border-b border-dotted border-white/[0.2]">
        <h1
          className="font-sans font-normal tracking-[-0.04em] leading-[1.02] text-white"
          style={{ fontSize: "clamp(2rem, 4.8vw, 3.6rem)" }}
        >
          Excellence &amp; Achievements Hub
        </h1>
        <p className="mt-4 text-[17px] md:text-[19px] text-[#e4eefb]/88 max-w-3xl leading-[1.5]">
          Celebrating academic toppers, flagship college fests, national competition highlights, and
          student capstone innovation.
        </p>
      </CopyReveal>

      {/* Section 1: Achievement Portals */}
      <section className="space-y-6">
        <CopyReveal
          as="div"
          className="font-mono text-[11px] font-semibold uppercase tracking-[1.5px] text-[#93c5fd] flex items-center gap-2"
        >
          <span className="w-[5px] h-[5px] bg-[#0e76ff]" aria-hidden="true" />
          DEPARTMENT ACHIEVEMENT PORTALS
        </CopyReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ACHIEVEMENT_PORTALS.map((portal, idx) => {
            const Icon = portal.icon;
            return (
              <CopyReveal as="div" delay={idx * 0.05} key={portal.href} className="h-full">
                <Link
                  href={portal.href}
                  style={{ background: portal.gradient }}
                  className={`relative h-full p-6 md:p-7 overflow-hidden group flex flex-col justify-between gap-6 border border-white/[0.14] border-t-white/[0.28] backdrop-blur-[16px] shadow-[0_20px_55px_rgba(0,0,0,0.34)] hover:-translate-y-0.5 ${portal.hoverBorderClass} transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 ${portal.ringClass}`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[-1px] left-[-1px] w-[6px] h-[6px] z-10"
                    style={{ backgroundColor: portal.pinColor }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-[0.06]"
                    style={{
                      backgroundImage:
                        "linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)",
                      backgroundSize: "36px 36px",
                    }}
                  />

                  <div className="relative z-10 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] ${portal.labelClass}`}
                      >
                        {portal.index} · {portal.subtitle}
                      </span>
                      <span
                        className={`w-9 h-9 border flex items-center justify-center transition-colors shrink-0 ${portal.iconBoxClass}`}
                      >
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h2
                        className={`text-[22px] font-medium font-sans tracking-[-0.025em] leading-snug text-white ${portal.titleHoverClass} transition-colors`}
                      >
                        {portal.title}
                      </h2>
                      <p className="text-[14.5px] text-[#eef4fc]/90 leading-[1.58]">
                        {portal.desc}
                      </p>
                    </div>
                  </div>

                  <div className="relative z-10 pt-4 border-t border-dotted border-white/[0.18] flex items-center justify-between gap-3">
                    <span
                      className={`font-mono text-[11px] font-semibold uppercase tracking-[1.3px] text-white ${portal.ctaHoverClass} transition-colors`}
                    >
                      EXPLORE PORTAL
                    </span>
                    <span
                      className={`w-8 h-8 bg-white/[0.12] ${portal.arrowHoverClass} text-white flex items-center justify-center transition-colors shrink-0`}
                    >
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </CopyReveal>
            );
          })}
        </div>
      </section>

      {/* Section 2: Academic Toppers */}
      <section className="space-y-7 pt-4 border-t border-dotted border-white/[0.16]">
        <CopyReveal as="div" className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pt-4">
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[1.5px] text-[#93c5fd] mb-2 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-[#60a5fa]" aria-hidden="true" />
              ACADEMIC TOPPERS
            </div>
            <h2 className="font-sans text-2xl md:text-[32px] font-normal tracking-[-0.03em] text-white">
              Semester Excellence Rankers
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter academic toppers by semester"
            className="flex items-center gap-[2px] shrink-0"
          >
            {(["Even", "Odd"] as const).map((sem) => {
              const active = selectedSem === sem;
              const label = sem === "Even" ? "EVEN SEM" : "ODD SEM";
              return (
                <button
                  key={sem}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedSem(sem)}
                  className="ui-button secondary allow-parent-hover shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                >
                  <span
                    className={`content btn-secondary theme-dark ${
                      active ? "!text-white !bg-[rgba(238,238,240,0.2)]" : "!text-white/80"
                    }`}
                  >
                    <span className="btn-content">
                      <span className="flex items-center justify-center gap-1.5">
                        {active && (
                          <span
                            className="w-1.5 h-1.5 bg-[#0e76ff] rounded-[1px] inline-block shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span>{label}</span>
                      </span>
                      <span className="flex items-center justify-center gap-1.5">
                        {active && (
                          <span
                            className="w-1.5 h-1.5 bg-[#0e76ff] rounded-[1px] inline-block shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span>{label}</span>
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </CopyReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BATCHES.map((batch, idx) => {
            const batchRows = semToppers.filter((t) => t.yearBatch === batch.key);
            const semSubtitle = selectedSem === "Even" ? batch.evenSem : batch.oddSem;

            return (
              <CopyReveal
                as="div"
                delay={idx * 0.05}
                key={batch.key}
                className="relative p-6 border border-white/[0.12] border-t-white/[0.26] bg-[#061530]/78 backdrop-blur-[14px] shadow-[0_18px_48px_rgba(0,0,0,0.3)] space-y-5"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[-1px] left-[-1px] w-[6px] h-[6px] bg-[#0e76ff]"
                />

                <div className="border-b border-dotted border-white/[0.18] pb-3.5">
                  <h3 className="text-[20px] font-medium font-sans tracking-[-0.02em] text-white">
                    {batch.label}
                  </h3>
                  <div className="text-[11px] font-mono uppercase tracking-[1.1px] text-[#93c5fd] mt-1">
                    {semSubtitle}
                  </div>
                </div>

                {batchRows.length === 0 ? (
                  <p className="text-[13px] font-mono text-[#c5d7ee]/75 py-4">
                    Topper list updating soon.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {batchRows.map((row) => (
                      <div
                        key={row.id}
                        className="p-3.5 bg-[#030b1c]/80 border border-white/[0.1] hover:border-[#60a5fa]/40 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-1">
                          <span
                            className={`inline-block px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.8px] ${getRankBadgeClass(
                              row.rank
                            )}`}
                          >
                            {row.rank}
                          </span>
                          <div className="text-[15px] font-medium text-white truncate">
                            {row.name}
                          </div>
                        </div>
                        <div className="font-mono text-[12.5px] font-bold text-white bg-[#0e76ff]/25 border border-[#60a5fa]/40 px-2.5 py-1.5 shrink-0 tabular-nums">
                          {row.sgpa}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CopyReveal>
            );
          })}
        </div>
      </section>

      {/* Section 3: Student Domain Excellence Awards */}
      {domainAwards.length > 0 && (
        <section className="space-y-6 pt-4 border-t border-dotted border-white/[0.16]">
          <div className="pt-4">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[1.5px] text-[#93c5fd] mb-2 flex items-center gap-2">
              <span className="w-[5px] h-[5px] bg-[#0e76ff]" aria-hidden="true" />
              SPECIAL RECOGNITIONS
            </div>
            <h2 className="font-sans text-2xl md:text-[32px] font-normal tracking-[-0.03em] text-white">
              Student Domain Excellence Awards
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {domainAwards.map((award) => (
              <div
                key={award.id}
                className="relative p-6 border border-white/[0.12] border-t-white/[0.26] bg-gradient-to-br from-[#0b234a]/78 to-[#051228]/88 backdrop-blur-[14px] shadow-[0_18px_45px_rgba(0,0,0,0.28)] space-y-2.5"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[-1px] left-[-1px] w-[6px] h-[6px] bg-[#0e76ff]"
                />
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[1.2px] text-[#93c5fd] block">
                  {award.domain}
                </span>
                <h3 className="text-[19px] font-medium font-sans tracking-[-0.02em] text-white leading-snug">
                  {award.title}
                </h3>
                <p className="text-[13px] font-mono text-[#dce8f8]/85 pt-1">
                  Recipient: <span className="text-white font-semibold">{award.recipient}</span>
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Section 4: Annual Flagship Fests (Signature Fest Palettes) */}
      <section className="space-y-6 pt-4 border-t border-dotted border-white/[0.16]">
        <CopyReveal
          as="div"
          className="pt-4 font-mono text-[11px] font-semibold uppercase tracking-[1.5px] text-[#93c5fd] flex items-center gap-2"
        >
          <span className="w-[5px] h-[5px] bg-[#0e76ff]" aria-hidden="true" />
          ANNUAL FLAGSHIP FESTS &amp; TECHNICAL ARENAS
        </CopyReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEST_PORTALS.map((fest, idx) => {
            const Icon = fest.icon;
            return (
              <CopyReveal as="div" delay={idx * 0.05} key={fest.href} className="h-full">
                <Link
                  href={fest.href}
                  style={{ background: fest.gradient }}
                  className={`relative h-full p-6 md:p-7 overflow-hidden group border border-white/[0.14] ${fest.hoverBorder} shadow-[0_20px_50px_rgba(0,0,0,0.34)] hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between gap-8 focus-visible:outline-none focus-visible:ring-2 ${fest.ringClass}`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[-1px] left-[-1px] w-[6px] h-[6px] z-10"
                    style={{ backgroundColor: fest.pinColor }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-[0.09]"
                    style={{
                      backgroundImage:
                        "linear-gradient(to right, rgba(255,255,255,0.65) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.65) 1px, transparent 1px)",
                      backgroundSize: "34px 34px",
                    }}
                  />

                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <span
                      className={`font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] ${fest.labelClass}`}
                    >
                      {fest.index} · {fest.subtitle}
                    </span>
                    <Icon className={`w-5 h-5 ${fest.labelClass} shrink-0`} aria-hidden="true" />
                  </div>

                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <h2 className="text-[22px] font-medium font-sans tracking-[-0.025em] text-white">
                      {fest.title}
                    </h2>
                    <span
                      className={`w-8 h-8 bg-white/[0.14] ${fest.arrowHover} text-white flex items-center justify-center transition-colors shrink-0`}
                    >
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </CopyReveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}

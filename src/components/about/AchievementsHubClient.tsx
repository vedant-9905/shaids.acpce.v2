"use client";

import { useState } from "react";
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
    title: "VECTORS 2026",
    subtitle: "Annual Technical Fest",
    href: "/events/fests/vectors",
    icon: Sparkles,
  },
  {
    title: "KURUKSHETRA 2026",
    subtitle: "Annual Sports Fest",
    href: "/events/fests/kurukshetra",
    icon: Trophy,
  },
  {
    title: "RHYTHMS 2026",
    subtitle: "Annual Cultural Fest",
    href: "/events/fests/rhythms",
    icon: Music,
  },
];

const ACHIEVEMENT_PORTALS = [
  {
    title: "NPTEL Certifications",
    subtitle: "SWAYAM NPTEL",
    href: "/about/achievements/nptel",
    icon: Award,
    desc: "National-level SWAYAM NPTEL certifications earned by students and faculty members.",
  },
  {
    title: "National & Intercollegiate Highlights",
    subtitle: "Competition Victories",
    href: "/about/achievements/highlights",
    icon: Trophy,
    desc: "Smart India Hackathon triumphs, intercollegiate trophies, and research milestones.",
  },
  {
    title: "Best Capstone Projects",
    subtitle: "Student Innovations",
    href: "/about/achievements/projects",
    icon: Code2,
    desc: "Production-grade final-year capstones, research prototypes, and campus deployments.",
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

export default function AchievementsHubClient() {
  const { toppers, domainAwards } = useContent();
  const [selectedSem, setSelectedSem] = useState<"Even" | "Odd">("Even");

  const semToppers = toppers.filter((t) => t.semType === selectedSem);

  return (
    <div className="pt-12 md:pt-16 pb-16 space-y-16">
      {/* Standardized Heading */}
      <CopyReveal as="div" className="pb-10 md:pb-12 border-b border-dotted border-white/[0.16]">
        <h1
          className="font-sans font-normal tracking-[-0.04em] leading-[1.02] text-white"
          style={{ fontSize: "clamp(2rem, 4.8vw, 3.5rem)" }}
        >
          Excellence &amp; Achievements Hub
        </h1>
        <p className="mt-4 text-[17px] md:text-[19px] text-[#b9cde6]/80 max-w-3xl leading-[1.45]">
          Celebrating academic toppers, flagship college fests, national competition highlights, and
          student capstone innovation.
        </p>
      </CopyReveal>

      {/* Section 1: Annual Flagship Fests */}
      <section className="space-y-6">
        <CopyReveal as="div" className="mono-small text-[#0e76ff] font-bold">
          ANNUAL FLAGSHIP FESTS &amp; TECHNICAL ARENAS
        </CopyReveal>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEST_PORTALS.map((fest, idx) => {
            const Icon = fest.icon;
            return (
              <CopyReveal as="div" delay={idx * 0.05} key={fest.href} className="h-full">
              <Link
                href={fest.href}
                className="card-frosted h-full p-6 border border-white/10 has-pin has-pin--light group hover:border-[#0e76ff]/60 transition-colors flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <span className="mono-small text-[10px] text-[#0e76ff] font-bold">
                    {fest.subtitle.toUpperCase()}
                  </span>
                  <Icon className="w-5 h-5 text-[#0e76ff]" />
                </div>
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold font-sans text-white group-hover:text-[#0e76ff] transition-colors">
                    {fest.title}
                  </h2>
                  <ArrowRight className="w-4 h-4 text-[#a3a3a3] group-hover:text-white transition-colors" />
                </div>
              </Link>
              </CopyReveal>
            );
          })}
        </div>
      </section>

      {/* Section 2: Achievement Portals */}
      <section className="space-y-6">
        <CopyReveal as="div" className="mono-small text-[#0e76ff] font-bold">DEPARTMENT ACHIEVEMENT PORTALS</CopyReveal>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ACHIEVEMENT_PORTALS.map((portal, idx) => {
            const Icon = portal.icon;
            return (
              <CopyReveal as="div" delay={idx * 0.05} key={portal.href} className="h-full">
              <Link
                href={portal.href}
                className="card-frosted h-full p-6 border border-white/10 has-pin has-pin--light group hover:border-[#0e76ff]/60 transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="mono-small text-[10px] text-[#0e76ff] font-bold">
                      {portal.subtitle.toUpperCase()}
                    </span>
                    <Icon className="w-5 h-5 text-[#0e76ff]" />
                  </div>
                  <h2 className="text-xl font-bold font-sans text-white group-hover:text-[#0e76ff] transition-colors">
                    {portal.title}
                  </h2>
                  <p className="text-xs text-[#a3a3a3] leading-relaxed">{portal.desc}</p>
                </div>
                <div className="pt-3 border-t border-[#262626] flex items-center justify-between font-mono text-xs text-[#0e76ff] font-bold">
                  <span>EXPLORE PORTAL</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </Link>
              </CopyReveal>
            );
          })}
        </div>
      </section>

      {/* Section 3: Academic Toppers */}
      <section className="space-y-6">
        <CopyReveal as="div" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="mono-small text-[#0e76ff] font-bold mb-2 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-[#0e76ff]" />
              ACADEMIC TOPPERS
            </div>
            <h2 className="text-2xl md:text-3xl font-bold font-sans">Semester Excellence Rankers</h2>
          </div>

          <label className="flex items-center gap-2 font-mono text-xs">
            <span className="text-[#a3a3a3]">SEMESTER:</span>
            <select
              value={selectedSem}
              onChange={(e) => setSelectedSem(e.target.value as "Even" | "Odd")}
              aria-label="Filter academic toppers by semester"
              className="bg-[#080d1a] border border-[#262626] text-white px-3 py-2 focus:outline-none focus:border-[#0e76ff]"
            >
              <option value="Even">Even Semester (Sem IV, VI, VIII)</option>
              <option value="Odd">Odd Semester (Sem III, V, VII)</option>
            </select>
          </label>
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
                className="card-frosted p-6 border border-white/10 has-pin has-pin--light space-y-4"
              >
                <div className="border-b border-[#262626] pb-3">
                  <h3 className="text-lg font-bold font-sans text-white">{batch.label}</h3>
                  <div className="text-[11px] font-mono text-[#0e76ff]">{semSubtitle}</div>
                </div>

                {batchRows.length === 0 ? (
                  <p className="text-xs font-mono text-[#a3a3a3] py-4">Topper list updating soon.</p>
                ) : (
                  <div className="space-y-3">
                    {batchRows.map((row) => (
                      <div
                        key={row.id}
                        className="p-3 bg-[#080d1a] border border-[#262626] flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="text-[10px] font-mono text-[#0e76ff] font-bold">{row.rank}</div>
                          <div className="text-sm font-bold text-white">{row.name}</div>
                        </div>
                        <div className="font-mono text-xs text-white bg-[#0e76ff]/20 border border-[#0e76ff]/30 px-2.5 py-1 shrink-0">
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

      {/* Section 4: Student Domain Excellence Awards */}
      {domainAwards.length > 0 && (
        <section className="space-y-6">
          <div>
            <div className="mono-small text-[#0e76ff] font-bold mb-2">SPECIAL RECOGNITIONS</div>
            <h2 className="text-2xl md:text-3xl font-bold font-sans">
              Student Domain Excellence Awards
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {domainAwards.map((award) => (
              <div
                key={award.id}
                className="card-frosted p-6 border border-white/10 has-pin has-pin--light space-y-2"
              >
                <span className="mono-small text-[10px] text-[#0e76ff] font-bold block">
                  {award.domain}
                </span>
                <h3 className="text-lg font-bold font-sans text-white">{award.title}</h3>
                <p className="text-xs font-mono text-[#a3a3a3]">Recipient: {award.recipient}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

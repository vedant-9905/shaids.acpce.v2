"use client";

import { use } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Code, Globe, Mail, Share2 } from "lucide-react";
import PageAtmosphericBackdrop from "@/components/PageAtmosphericBackdrop";
import ScrollTextReveal from "@/components/ScrollTextReveal";
import { DetailLoadingState, DetailNotFoundState } from "@/components/DetailStateCards";
import { useContent } from "@/context/content-context";
import { DEFAULT_TEAM } from "@/lib/fallback-content";
import { isSupabaseConfigured } from "@/lib/supabase";
import { buildSafeMailto, sanitizeSafeUrl } from "@/lib/utils";

export default function TeamMemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { team, loading, synced } = useContent();

  const activeTeam =
    team.length > 0 ? team : isSupabaseConfigured && synced ? [] : DEFAULT_TEAM;
  const member = activeTeam.find((m) => m.id === id);

  if (!member && (loading || !synced)) {
    return <DetailLoadingState message="Loading team profile..." />;
  }

  if (!member) {
    return (
      <DetailNotFoundState
        title="Member Record Not Found"
        description="The requested student committee member ID does not exist."
        backHref="/team"
        backLabel="RETURN TO TEAM DIRECTORY"
      />
    );
  }

  const safeGithub = sanitizeSafeUrl(member.github);
  const safeLinkedin = sanitizeSafeUrl(member.linkedin);
  const safeInstagram = sanitizeSafeUrl(member.instagram);
  const safeMail = buildSafeMailto(member.email);
  const hasLinks = Boolean(safeGithub || safeLinkedin || safeInstagram || safeMail);
  const imgSrc =
    member.image_url ||
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&q=80";

  return (
    <div
      className="relative w-full min-h-dvh overflow-x-clip bg-[#000000] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-0 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-7"
      data-theme="dark"
    >
      <PageAtmosphericBackdrop />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto">
        <header className="pb-12 md:pb-16 border-b border-dotted border-white/[0.16]">
          <Link
            href="/team"
            className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#8a98ab] hover:text-white transition-colors mb-6 focus-visible:outline-none focus-visible:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            BACK TO TEAM DIRECTORY
          </Link>

          <h1
            className="font-sans font-normal tracking-[-0.04em] leading-[0.98] text-white"
            style={{ fontSize: "clamp(2.25rem, 6.2vw, 4.5rem)" }}
          >
            {member.name}
          </h1>
          <p className="mt-4 text-[17px] md:text-[20px] text-[#b9cde6]/80 max-w-3xl leading-[1.45]">
            {member.role} · {member.category || "Student Committee"}
          </p>
        </header>

        <section className="py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-8 border-b border-dotted border-white/[0.16]">
          <div className="lg:col-span-3 max-w-xs lg:max-w-none w-full">
            <div
              className="group relative w-full aspect-square overflow-hidden"
              style={{
                background:
                  "linear-gradient(180deg, #dcebff 0%, #7cb2ef 46%, #0d449b 100%)",
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)",
                  backgroundSize: "20% 20%",
                }}
              />
              <Image
                src={imgSrc}
                alt={member.name}
                fill
                sizes="(max-width: 1024px) 100vw, 24vw"
                className="relative z-10 object-cover grayscale contrast-105 brightness-105 group-hover:grayscale-0 group-hover:scale-[1.03] transition-[filter,transform] duration-500"
                style={{ objectPosition: "50% 20%" }}
                priority
                unoptimized={imgSrc.startsWith("data:")}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#083072]/35 via-transparent to-transparent"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff] z-20"
              />
            </div>
          </div>

          <div className="lg:col-span-9 space-y-10">
            <div className="space-y-3 pt-5 border-t border-dotted border-white/[0.16]">
              <p className="font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#9aa9bc] tabular-nums">
                A.Y. {member.academicYear || "2026-27"} · B.E. AI &amp; DS · CLASS OF{" "}
                {member.graduation_year || "2026"}
              </p>
              <p className="text-[15px] text-[#b9cde6]/80 leading-[1.7] max-w-3xl">
                {member.bio || "Core student council member at SHAIDS."}
              </p>

              {hasLinks && (
                <div className="pt-4 flex flex-wrap items-center gap-[2px]">
                  {safeGithub && (
                    <a
                      href={safeGithub}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-[2px] min-h-[34px] group/gh focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                    >
                      <span className="h-[34px] px-4 bg-[#1a2029] group-hover/gh:bg-[#27303f] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
                        GITHUB
                      </span>
                      <span className="w-[34px] h-[34px] bg-[#1a2029] group-hover/gh:bg-[#0e76ff] transition-colors flex items-center justify-center text-white shrink-0">
                        <Code className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </a>
                  )}
                  {safeLinkedin && (
                    <a
                      href={safeLinkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-[2px] min-h-[34px] group/li focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                    >
                      <span className="h-[34px] px-4 bg-[#1a2029] group-hover/li:bg-[#27303f] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
                        LINKEDIN
                      </span>
                      <span className="w-[34px] h-[34px] bg-[#1a2029] group-hover/li:bg-[#0e76ff] transition-colors flex items-center justify-center text-white shrink-0">
                        <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </a>
                  )}
                  {safeInstagram && (
                    <a
                      href={safeInstagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-[2px] min-h-[34px] group/ig focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                    >
                      <span className="h-[34px] px-4 bg-[#1a2029] group-hover/ig:bg-[#27303f] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
                        INSTAGRAM
                      </span>
                      <span className="w-[34px] h-[34px] bg-[#1a2029] group-hover/ig:bg-[#0e76ff] transition-colors flex items-center justify-center text-white shrink-0">
                        <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </a>
                  )}
                  {safeMail && (
                    <a
                      href={safeMail}
                      className="inline-flex items-center gap-[2px] min-h-[34px] group/em focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                    >
                      <span className="h-[34px] px-4 bg-[#1a2029] group-hover/em:bg-[#27303f] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
                        EMAIL
                      </span>
                      <span className="w-[34px] h-[34px] bg-[#1a2029] group-hover/em:bg-[#0e76ff] transition-colors flex items-center justify-center text-white shrink-0">
                        <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </a>
                  )}
                </div>
              )}
            </div>

            {member.skills && member.skills.length > 0 && (
              <div className="space-y-3 pt-5 border-t border-dotted border-white/[0.16]">
                <h2 className="font-sans text-[19px] font-medium tracking-[-0.02em] text-white">
                  Skills &amp; Focus
                </h2>
                <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#9aa9bc]">
                  {member.skills.map((skill, idx) => (
                    <span key={`${skill}-${idx}`}>{skill}</span>
                  ))}
                </div>
              </div>
            )}

            {member.achievements && member.achievements.length > 0 && (
              <div className="space-y-3 pt-5 border-t border-dotted border-white/[0.16]">
                <h2 className="font-sans text-[19px] font-medium tracking-[-0.02em] text-white">
                  Interests &amp; Achievements
                </h2>
                <ul className="space-y-2 text-[14px] text-[#b9cde6]/75 leading-relaxed">
                  {member.achievements.map((ach, idx) => (
                    <li key={`${ach}-${idx}`} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 bg-[#0e76ff] rounded-[1px] mt-2 shrink-0"
                      />
                      <span>{ach}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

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

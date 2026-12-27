"use client";

import { use } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Award, Code, Globe, GraduationCap, Mail, Share2, Sparkles } from "lucide-react";
import TextReveal from "@/components/TextReveal";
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

  return (
    <div
      className="w-full min-h-dvh bg-[#02040a] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-24 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-8"
      data-theme="dark"
    >
      <div className="layout-block max-w-5xl mx-auto space-y-10">
        <Link
          href="/team"
          className="inline-flex items-center gap-2 font-mono text-xs text-[#a3a3a3] hover:text-[#0e76ff] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> BACK TO TEAM DIRECTORY
        </Link>

        {/* Profile Header */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 border-b border-[#262626] pb-12">
          <div className="relative w-full aspect-square bg-[#080d1a] border border-[#262626] overflow-hidden card-frosted">
            <Image
              src={
                member.image_url ||
                "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80"
              }
              alt={member.name}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover"
              priority
              unoptimized={Boolean(member.image_url?.startsWith("data:"))}
            />
          </div>

          <div className="md:col-span-2 space-y-6 flex flex-col justify-between">
            <div>
              <span className="mono-small bg-[#0e76ff]/20 text-[#0e76ff] border border-[#0e76ff]/30 px-3 py-1 text-[10px] uppercase font-bold block w-fit mb-3">
                {member.category || "STUDENT COMMITTEE"} • A.Y. {member.academicYear || "2026-27"}
              </span>

              <TextReveal
                text={member.name}
                as="h1"
                className="text-4xl md:text-6xl font-bold tracking-tighter leading-none mb-2 font-sans"
              />

              <div className="text-sm font-mono text-[#0e76ff] font-bold">{member.role}</div>

              <p className="text-sm text-[#a3a3a3] leading-relaxed mt-4 font-sans">
                {member.bio || "Core student council member at SHAIDS."}
              </p>
            </div>

            {/* Social Links */}
            <div className="pt-6 border-t border-[#262626] flex flex-wrap items-center gap-3">
              {safeGithub && (
                <a
                  href={safeGithub}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 border border-[#262626] text-[#a3a3a3] hover:text-white font-mono text-xs flex items-center gap-2"
                >
                  <Code className="w-4 h-4" /> GITHUB
                </a>
              )}
              {safeLinkedin && (
                <a
                  href={safeLinkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 border border-[#262626] text-[#a3a3a3] hover:text-[#0e76ff] font-mono text-xs flex items-center gap-2"
                >
                  <Globe className="w-4 h-4" /> LINKEDIN
                </a>
              )}
              {safeInstagram && (
                <a
                  href={safeInstagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 border border-[#262626] text-[#a3a3a3] hover:text-pink-400 font-mono text-xs flex items-center gap-2"
                >
                  <Share2 className="w-4 h-4" /> INSTAGRAM
                </a>
              )}
              {safeMail && (
                <a
                  href={safeMail}
                  className="px-4 py-2 border border-[#262626] text-[#a3a3a3] hover:text-white font-mono text-xs flex items-center gap-2"
                >
                  <Mail className="w-4 h-4" /> EMAIL
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Batch & Graduation + Skills & Achievements */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card-frosted p-6 border border-white/10 space-y-3">
            <h2 className="text-lg font-bold font-sans text-white flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-[#0e76ff]" /> BATCH &amp; GRADUATION
            </h2>
            <p className="text-xs text-[#a3a3a3]">Bachelor of Engineering (AI &amp; DS)</p>
            <p className="text-xs font-mono text-[#0e76ff] font-bold">
              Graduation Year: {member.graduation_year || "2026"}
            </p>
          </div>

          {member.skills && member.skills.length > 0 && (
            <div className="card-frosted p-6 border border-white/10 space-y-4">
              <h2 className="text-lg font-bold font-sans text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#0e76ff]" /> SKILLS &amp; TECHNICAL FOCUS
              </h2>
              <div className="flex flex-wrap gap-2">
                {member.skills.map((skill, idx) => (
                  <span
                    key={`${skill}-${idx}`}
                    className="mono-small bg-[#080d1a] border border-[#262626] text-white px-3 py-1"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {member.achievements && member.achievements.length > 0 && (
            <div className="card-frosted p-6 border border-white/10 space-y-4">
              <h2 className="text-lg font-bold font-sans text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-400" /> INTERESTS &amp; ACHIEVEMENTS
              </h2>
              <ul className="space-y-2 text-xs text-[#a3a3a3] font-mono">
                {member.achievements.map((ach, idx) => (
                  <li key={`${ach}-${idx}`} className="flex items-start gap-2">
                    <span className="text-emerald-400 font-bold">•</span>
                    {ach}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

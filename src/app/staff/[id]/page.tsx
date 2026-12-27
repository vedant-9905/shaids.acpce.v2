"use client";

import { use } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, BookOpen, GraduationCap, Mail } from "lucide-react";
import TextReveal from "@/components/TextReveal";
import { DetailLoadingState, DetailNotFoundState } from "@/components/DetailStateCards";
import { useContent } from "@/context/content-context";
import { DEFAULT_STAFF } from "@/lib/fallback-content";
import { isSupabaseConfigured } from "@/lib/supabase";
import { buildSafeMailto } from "@/lib/utils";

export default function StaffMemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { staff, loading, synced } = useContent();

  const activeStaff =
    staff.length > 0 ? staff : isSupabaseConfigured && synced ? [] : DEFAULT_STAFF;
  const member = activeStaff.find((s) => s.id === id);

  if (!member && (loading || !synced)) {
    return <DetailLoadingState message="Loading faculty profile..." />;
  }

  if (!member) {
    return (
      <DetailNotFoundState
        title="Faculty Record Not Found"
        description="The requested faculty member ID does not exist."
        backHref="/staff"
        backLabel="RETURN TO FACULTY DIRECTORY"
      />
    );
  }

  const safeMail = buildSafeMailto(member.email);

  return (
    <div
      className="w-full min-h-dvh bg-[#02040a] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-24 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-8"
      data-theme="dark"
    >
      <div className="layout-block max-w-5xl mx-auto space-y-10">
        <Link
          href="/staff"
          className="inline-flex items-center gap-2 font-mono text-xs text-[#a3a3a3] hover:text-[#0e76ff] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> BACK TO FACULTY DIRECTORY
        </Link>

        {/* Profile Header */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 border-b border-[#262626] pb-12">
          <div className="relative w-full aspect-square bg-[#080d1a] border border-[#262626] overflow-hidden card-frosted">
            <Image
              src={
                member.image_url ||
                "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80"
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
                FACULTY MEMBER • {member.department || "Artificial Intelligence & Data Science"}
              </span>

              <TextReveal
                text={member.name}
                as="h1"
                className="text-4xl md:text-6xl font-bold tracking-tighter leading-none mb-2 font-sans"
              />

              <div className="text-sm font-mono text-[#0e76ff] font-bold">{member.designation}</div>

              {member.qualification && (
                <div className="text-xs font-mono text-[#a3a3a3] mt-2 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#0e76ff]" />
                  {member.qualification}
                </div>
              )}

              <p className="text-sm text-[#a3a3a3] leading-relaxed mt-4 font-sans">
                {member.bio || "Faculty member at ACPCE Artificial Intelligence & Data Science department."}
              </p>
            </div>

            {safeMail && (
              <div className="pt-6 border-t border-[#262626]">
                <a
                  href={safeMail}
                  className="px-5 py-2.5 bg-[#0e76ff] text-white font-mono text-xs font-bold inline-flex items-center gap-2 hover:bg-[#0062df]"
                >
                  <Mail className="w-4 h-4" /> CONTACT FACULTY ({member.email})
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Expertise */}
        {member.expertise && member.expertise.length > 0 && (
          <div className="card-frosted p-6 border border-white/10 space-y-4">
            <h2 className="text-xl font-bold font-sans text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#0e76ff]" /> KEY EXPERTISE &amp; TOPICS
            </h2>
            <div className="flex flex-wrap gap-2 pt-2">
              {member.expertise.map((exp, idx) => (
                <span
                  key={`${exp}-${idx}`}
                  className="mono-small bg-[#080d1a] border border-[#262626] text-white px-3 py-1"
                >
                  {exp}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

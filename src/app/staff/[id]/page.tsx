"use client";

import { use } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Mail } from "lucide-react";
import PageAtmosphericBackdrop from "@/components/PageAtmosphericBackdrop";
import ScrollTextReveal from "@/components/ScrollTextReveal";
import { DetailLoadingState, DetailNotFoundState } from "@/components/DetailStateCards";
import { useContent } from "@/context/content-context";
import { DEFAULT_STAFF } from "@/lib/fallback-content";
import { isSupabaseConfigured } from "@/lib/supabase";
import { buildSafeMailto } from "@/lib/utils";

function getStaffObjectPosition(imageUrl: string): string {
  if (imageUrl.includes("principal.png")) return "58% 22%";
  if (imageUrl.includes("hod.png")) return "50% 18%";
  return "50% 20%";
}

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
  const imgSrc =
    member.image_url ||
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&q=80";

  return (
    <div
      className="relative w-full min-h-dvh overflow-x-clip bg-[#000000] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-0 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-7"
      data-theme="dark"
    >
      <PageAtmosphericBackdrop />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto">
        <header className="pb-12 md:pb-16 border-b border-dotted border-white/[0.16]">
          <Link
            href="/staff"
            className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#8a98ab] hover:text-white transition-colors mb-6 focus-visible:outline-none focus-visible:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            BACK TO FACULTY &amp; STAFF
          </Link>

          <h1
            className="font-sans font-normal tracking-[-0.04em] leading-[0.98] text-white"
            style={{ fontSize: "clamp(2.25rem, 6.2vw, 4.5rem)" }}
          >
            {member.name}
          </h1>
          <p className="mt-4 text-[17px] md:text-[20px] text-[#b9cde6]/80 max-w-3xl leading-[1.45]">
            {member.designation}
            {member.department ? ` — ${member.department}` : ""}
          </p>
        </header>

        <section className="py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-8 border-b border-dotted border-white/[0.16]">
          <div className="lg:col-span-3 max-w-xs lg:max-w-none w-full">
            <div
              className="group relative w-full aspect-square overflow-hidden"
              style={{ backgroundColor: "#f6f8fb" }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(10,20,38,0.11) 1px, transparent 1px), linear-gradient(to bottom, rgba(10,20,38,0.11) 1px, transparent 1px)",
                  backgroundSize: "20% 20%",
                }}
              />
              <Image
                src={imgSrc}
                alt={member.name}
                fill
                sizes="(max-width: 1024px) 100vw, 24vw"
                className="relative z-10 object-cover grayscale contrast-105 brightness-105 group-hover:grayscale-0 group-hover:scale-[1.03] transition-[filter,transform] duration-500"
                style={{ objectPosition: getStaffObjectPosition(imgSrc) }}
                priority
                unoptimized={imgSrc.startsWith("data:")}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff] z-20"
              />
            </div>
          </div>

          <div className="lg:col-span-9 space-y-10">
            <div className="space-y-3 pt-5 border-t border-dotted border-white/[0.16]">
              {member.qualification && (
                <p className="font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#9aa9bc]">
                  {member.qualification}
                </p>
              )}
              <p className="text-[15px] text-[#b9cde6]/80 leading-[1.7] max-w-3xl">
                {member.bio ||
                  "Faculty member at ACPCE Artificial Intelligence & Data Science department."}
              </p>
              {safeMail && (
                <div className="pt-4">
                  <a
                    href={safeMail}
                    className="inline-flex items-center gap-[2px] min-h-[34px] group/btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                  >
                    <span className="h-[34px] px-4 bg-[#1a2029] group-hover/btn:bg-[#27303f] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
                      CONTACT FACULTY
                    </span>
                    <span className="w-[34px] h-[34px] bg-[#1a2029] group-hover/btn:bg-[#0e76ff] transition-colors flex items-center justify-center text-white shrink-0">
                      <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </a>
                </div>
              )}
            </div>

            {member.expertise && member.expertise.length > 0 && (
              <div className="space-y-3 pt-5 border-t border-dotted border-white/[0.16]">
                <h2 className="font-sans text-[19px] font-medium tracking-[-0.02em] text-white">
                  Key Expertise &amp; Topics
                </h2>
                <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#9aa9bc]">
                  {member.expertise.map((exp, idx) => (
                    <span key={`${exp}-${idx}`}>{exp}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <div className="pt-8 pb-4">
          <ScrollTextReveal
            tone="dark"
            text="Our department is guided by educators and researchers committed to strong foundations, hands-on mentorship, and ethical AI engineering."
          />
        </div>
      </div>
    </div>
  );
}

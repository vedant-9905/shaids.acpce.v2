"use client";

import { use } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight, Mail } from "lucide-react";
import PageAtmosphericBackdrop from "@/components/PageAtmosphericBackdrop";
import { BLUE_GRID_GRADIENT, PortraitBackdrop } from "@/components/PortraitBackdrop";
import ScrollTextReveal from "@/components/ScrollTextReveal";
import { DetailLoadingState, DetailNotFoundState } from "@/components/DetailStateCards";
import { useContent } from "@/context/content-context";
import { getFacultyExtendedProfile } from "@/lib/faculty-profiles";
import { DEFAULT_STAFF } from "@/lib/fallback-content";
import { isSupabaseConfigured } from "@/lib/supabase";
import { buildSafeMailto, sanitizeSafeUrl } from "@/lib/utils";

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
  const imgSrc = member.image_url || "";
  const extProfile = getFacultyExtendedProfile(member.name);
  const safeLinkedIn = sanitizeSafeUrl(extProfile?.linkedin);
  const safeAcpceUrl = sanitizeSafeUrl(extProfile?.acpceUrl);

  const quickFacts = extProfile
    ? [
        { label: "Association", value: extProfile.natureOfAssociation },
        { label: "Date of Joining", value: extProfile.dateOfJoining },
        { label: "Teaching Exp.", value: extProfile.teachingExperience },
        { label: "Industry Exp.", value: extProfile.industryExperience },
        { label: "Projects Guided", value: extProfile.projectsGuided },
      ].filter((item): item is { label: string; value: string } => Boolean(item.value))
    : [];

  const academicStats = extProfile
    ? [
        { label: "Area of Specialization", value: extProfile.specialization },
        { label: "Publications & Conferences", value: extProfile.publications },
        { label: "Workshops / STTPs Attended", value: extProfile.workshopsAttended },
        { label: "Workshops / STTPs Conducted", value: extProfile.workshopsConducted },
        {
          label: "Professional Bodies",
          value: extProfile.professionalBodies?.length
            ? extProfile.professionalBodies.join(" · ")
            : undefined,
        },
      ].filter((item): item is { label: string; value: string } => Boolean(item.value))
    : [];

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
          <aside className="lg:col-span-3 space-y-6">
            <div className="max-w-xs lg:max-w-none w-full">
              <div
                className="group relative w-full aspect-[3/4] overflow-hidden"
                style={{ background: BLUE_GRID_GRADIENT }}
              >
                {imgSrc && (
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
                )}
                <PortraitBackdrop tone="blue-grid" />
              </div>
            </div>

            {quickFacts.length > 0 && (
              <dl className="divide-y divide-dotted divide-white/[0.14]">
                {quickFacts.map((item) => (
                  <div key={item.label} className="py-3 first:pt-0">
                    <dt className="font-mono text-[10px] uppercase tracking-[1.2px] text-[#8a98ab]">
                      {item.label}
                    </dt>
                    <dd className="text-[14px] font-sans text-white mt-0.5 tabular-nums">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            {(safeMail || safeLinkedIn || safeAcpceUrl) && (
              <div className="flex flex-col items-start gap-[2px]">
                {safeMail && (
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
                )}
                {safeLinkedIn && (
                  <a
                    href={safeLinkedIn}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-[2px] min-h-[34px] group/li focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                  >
                    <span className="h-[34px] px-4 bg-[#1a2029] group-hover/li:bg-[#27303f] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
                      LINKEDIN PROFILE
                    </span>
                    <span className="w-[34px] h-[34px] bg-[#1a2029] group-hover/li:bg-[#0e76ff] transition-colors flex items-center justify-center text-white shrink-0">
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </a>
                )}
                {safeAcpceUrl && (
                  <a
                    href={safeAcpceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-[2px] min-h-[34px] group/ac focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                  >
                    <span className="h-[34px] px-4 bg-[#1a2029] group-hover/ac:bg-[#27303f] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
                      ACPCE PROFILE
                    </span>
                    <span className="w-[34px] h-[34px] bg-[#1a2029] group-hover/ac:bg-[#0e76ff] transition-colors flex items-center justify-center text-white shrink-0">
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </a>
                )}
              </div>
            )}
          </aside>

          <div className="lg:col-span-9 space-y-10">
            <div className="space-y-3 pt-5 border-t border-dotted border-white/[0.16]">
              {member.qualification && (
                <p className="font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#9aa9bc]">
                  {member.qualification}
                </p>
              )}
              <p className="text-[15px] text-[#b9cde6]/85 leading-[1.7] max-w-3xl">
                {member.bio ||
                  "Faculty member at ACPCE Artificial Intelligence & Data Science department."}
              </p>
            </div>

            {academicStats.length > 0 && (
              <div className="space-y-4 pt-5 border-t border-dotted border-white/[0.16]">
                <h2 className="font-sans text-[19px] font-medium tracking-[-0.02em] text-white">
                  Academic Profile
                </h2>
                <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5">
                  {academicStats.map((stat) => (
                    <div key={stat.label} className="border-t border-dotted border-white/[0.12] pt-3">
                      <dt className="font-mono text-[10px] uppercase tracking-[1.2px] text-[#8a98ab]">
                        {stat.label}
                      </dt>
                      <dd className="text-[14px] font-sans text-white mt-1 leading-relaxed tabular-nums">
                        {stat.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {extProfile?.education && extProfile.education.length > 0 && (
              <div className="space-y-3 pt-5 border-t border-dotted border-white/[0.16]">
                <h2 className="font-sans text-[19px] font-medium tracking-[-0.02em] text-white">
                  Education &amp; Passing Years
                </h2>
                <ul className="divide-y divide-dotted divide-white/[0.12] max-w-3xl">
                  {extProfile.education.map((edu, idx) => (
                    <li
                      key={`${edu}-${idx}`}
                      className="py-2.5 text-[14px] text-[#dce8f8]/90 font-sans tabular-nums"
                    >
                      {edu}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {((member.expertise && member.expertise.length > 0) ||
              (extProfile?.researchInterests && extProfile.researchInterests.length > 0)) && (
              <div className="space-y-4 pt-5 border-t border-dotted border-white/[0.16]">
                <h2 className="font-sans text-[19px] font-medium tracking-[-0.02em] text-white">
                  Key Expertise &amp; Research Interests
                </h2>
                {extProfile?.researchInterests && extProfile.researchInterests.length > 0 && (
                  <p className="text-[14px] text-[#dce8f8]/90">
                    <span className="font-mono text-[10px] uppercase tracking-[1.2px] text-[#8a98ab] mr-3">
                      Research Interests
                    </span>
                    {extProfile.researchInterests.join(" · ")}
                  </p>
                )}
                {member.expertise && member.expertise.length > 0 && (
                  <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#9aa9bc]">
                    {member.expertise.map((exp, idx) => (
                      <span key={`${exp}-${idx}`}>{exp}</span>
                    ))}
                  </div>
                )}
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

"use client";

import SharpLinkPersonCard from "@/components/SharpLinkPersonCard";
import ScrollTextReveal from "@/components/ScrollTextReveal";
import CopyReveal from "@/components/CopyReveal";
import PageAtmosphericBackdrop from "@/components/PageAtmosphericBackdrop";
import TextReveal from "@/components/TextReveal";
import { useContent } from "@/context/content-context";
import { DEFAULT_STAFF } from "@/lib/fallback-content";
import { isSupabaseConfigured } from "@/lib/supabase";

function getStaffObjectPosition(imageUrl: string): string {
  if (imageUrl.includes("principal.png")) return "58% 22%";
  if (imageUrl.includes("hod.png")) return "50% 18%";
  return "50% 20%";
}

export default function StaffPage() {
  const { staff, loading, synced } = useContent();

  const activeStaff =
    staff.length > 0 ? staff : isSupabaseConfigured && synced ? [] : DEFAULT_STAFF;

  return (
    <div
      className="relative w-full min-h-dvh overflow-x-clip bg-[#000000] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-0 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-7"
      data-theme="dark"
    >
      <PageAtmosphericBackdrop />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto">
        {/* Top Editorial Heading Band */}
        <header className="pb-12 md:pb-16 border-b border-dotted border-white/[0.16]">
          <TextReveal
            text="Faculty & Staff"
            as="h1"
            className="font-sans font-normal tracking-[-0.04em] leading-[0.98] text-white text-[clamp(2.25rem,6.2vw,4.5rem)]"
          />
          <CopyReveal delay={0.12} className="mt-4 text-[17px] md:text-[20px] text-[#b9cde6]/80 max-w-3xl leading-[1.45]">
            The guiding forces and academic mentors who empower our students to innovate and excel
            in AI &amp; Data Science.
          </CopyReveal>
        </header>

        {/* Asymmetric Roster Grid: Left Title + Count | Right 4-Column Light-Grid Portrait Cards */}
        <section className="py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-8">
          <CopyReveal as="div" className="lg:col-span-3">
            <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-white">
              Department Faculty
            </h2>
          </CopyReveal>

          <div className="lg:col-span-9">
            {loading && !synced && activeStaff.length === 0 ? (
              <div className="py-16 border-t border-dotted border-white/[0.14] font-mono text-xs text-[#94a3b8]">
                Loading Faculty Roster...
              </div>
            ) : activeStaff.length === 0 ? (
              <div className="py-16 border-t border-dotted border-white/[0.14] font-mono text-xs text-[#94a3b8]">
                Faculty Roster Updating
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-12">
                {activeStaff.map((m, idx) => {
                  const imgSrc =
                    m.image_url ||
                    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&q=80";

                  return (
                    <CopyReveal as="div" delay={(idx % 4) * 0.04} key={m.id} className="h-full">
                    <SharpLinkPersonCard
                      name={m.name}
                      role={m.designation}
                      imageSrc={imgSrc}
                      href={`/staff/${m.id}`}
                      tone="light-grid"
                      buttonLabel="READ BIO"
                      objectPosition={getStaffObjectPosition(imgSrc)}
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
            text="Our department is guided by educators and researchers committed to strong foundations, hands-on mentorship, and ethical AI engineering."
          />
        </div>
      </div>
    </div>
  );
}

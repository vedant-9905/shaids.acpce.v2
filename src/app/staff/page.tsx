"use client";

import SharpLinkPersonCard from "@/components/SharpLinkPersonCard";
import ScrollTextReveal from "@/components/ScrollTextReveal";
import CopyReveal from "@/components/CopyReveal";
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
      className="relative w-full min-h-dvh flex flex-col overflow-x-clip bg-[#f7f7f5] pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-0 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-7"
      style={{
        backgroundImage:
          "linear-gradient(180deg, #f7f7f5 0px, #f3f3f3 260px, #eaf0f6 420px, #0a234e 790px, #0a234e 100%)",
      }}
    >
      {/* Ultra-Smooth Blurred Half-Radial Dome Matching Events Page Palette & Transition */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div
          className="half-radial absolute -inset-x-[12%] top-0 -bottom-44 blur-[56px] md:blur-[72px]"
          style={{
            backgroundImage: [
              // Wider, taller centered dark pool sweeping cleanly behind lower faculty rows into Footer
              "radial-gradient(ellipse 68% 66% at 50% 100%, rgba(1, 4, 12, 0.94) 0%, rgba(2, 8, 22, 0.68) 44%, rgba(4, 16, 40, 0.28) 74%, transparent 100%)",
              // Seamless sapphire cover over the bottom half of the ellipse (790px+) so it never curves back light
              "linear-gradient(180deg, rgba(10, 35, 78, 0) 0px, rgba(10, 35, 78, 0) 640px, #0a234e 790px, #0a234e 100%)",
              // Fixed-proportion Events sapphire/cobalt dome rising right below the light header regardless of roster height
              "radial-gradient(ellipse 135% 490px at 50% 790px, #071e46 0%, #0a234e 24%, #0e387a 40%, #124698 55%, #1b59b5 66%, #1e62ca 74%, #0e76ff 82%, #4a86d4 88%, #7cb2ef 92%, #dcebff 96%, rgba(220, 235, 255, 0.35) 98.5%, rgba(247, 247, 245, 0) 100%)",
              // Outer corner continuity matching dome equator (#0a234e) down into the Footer
              "linear-gradient(180deg, rgba(247, 247, 245, 0) 0px, rgba(247, 247, 245, 0) 420px, #124698 670px, #0a234e 790px, #0a234e 100%)",
            ].join(", "),
          }}
        />
      </div>

      <div className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto">
        {/* Subtle Vertical Dotted Architectural Rails (matching Events page) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 inset-x-0 hidden lg:grid grid-cols-12 gap-x-8 z-0"
        >
          <div className="col-start-4 col-span-6 border-l border-r border-dotted border-[#0a1426]/[0.08]" />
        </div>

        <div className="relative z-10">
          {/* Light Upper Heading Band */}
          <header
            data-theme="light"
            className="text-[#0a1426] pb-12 md:pb-16 border-b border-dotted border-[#0a1426]/[0.16]"
          >
            <TextReveal
              text="Faculty & Staff"
              as="h1"
              highlightColor="rgba(14, 118, 255, 0.26)"
              className="font-sans font-normal tracking-[-0.04em] leading-[0.98] text-[#0a1426] text-[clamp(2.25rem,6.2vw,4.5rem)]"
            />
            <CopyReveal
              delay={0.12}
              className="mt-4 text-[17px] md:text-[20px] text-[#35465e] max-w-3xl leading-[1.45]"
            >
              The guiding forces and academic mentors who empower our students to innovate and excel
              in AI &amp; Data Science.
            </CopyReveal>
          </header>

          {/* Lower Dark-Blue Roster Section Over Sapphire Half-Radial Dome */}
          <div data-theme="dark" className="text-white">
            {/* Asymmetric Roster Grid: Left Title | Right 4-Column Blueprint Portrait Cards */}
            <section className="py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-8">
              <CopyReveal as="div" className="lg:col-span-3">
                <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-white">
                  Department Faculty
                </h2>
              </CopyReveal>

              <div className="lg:col-span-9">
                {loading && !synced && activeStaff.length === 0 ? (
                  <div className="py-16 border-t border-dotted border-white/25 font-mono text-xs text-[#eaf0f6]/90">
                    Loading Faculty Roster...
                  </div>
                ) : activeStaff.length === 0 ? (
                  <div className="py-16 border-t border-dotted border-white/25 font-mono text-xs text-[#eaf0f6]/90">
                    Faculty Roster Updating
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-12">
                    {activeStaff.map((m) => {
                      const imgSrc = m.image_url || "";

                      return (
                        <SharpLinkPersonCard
                          key={m.id}
                          name={m.name}
                          role={m.designation}
                          imageSrc={imgSrc}
                          href={`/staff/${m.id}`}
                          tone="blue-grid"
                          variant="events-dome"
                          buttonLabel="READ BIO"
                          objectPosition={getStaffObjectPosition(imgSrc)}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* Closing Scroll-Scrubbed Statement flowing directly into Footer (#0a234e) */}
            <div className="pt-8 pb-12 md:pb-16">
              <ScrollTextReveal
                tone="dark"
                text="Our department is guided by educators and researchers committed to strong foundations, hands-on mentorship, and ethical AI engineering."
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

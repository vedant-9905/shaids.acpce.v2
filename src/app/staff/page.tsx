"use client";

import SharpLinkPersonCard from "@/components/SharpLinkPersonCard";
import ScrollTextReveal from "@/components/ScrollTextReveal";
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
      {/* Smooth Obsidian Top → Gradual Royal Navy → Exact #0a234e Footer Seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        style={{
          backgroundImage: [
            // Lock bottom edge pixel-for-pixel to Footer.tsx (#0a234e)
            "linear-gradient(180deg, rgba(10, 35, 78, 0) 0%, rgba(10, 35, 78, 0) 80%, #0a234e 100%)",
            // Gentle lower-center cobalt lift rising smoothly toward the footer
            "radial-gradient(ellipse 90% 48% at 50% 92%, rgba(18, 70, 152, 0.38) 0%, rgba(8, 32, 78, 0.16) 52%, transparent 82%)",
            // Pure black behind header fading smoothly down into #0a234e
            "linear-gradient(180deg, #000000 0%, #000000 20%, #020816 40%, #04132c 62%, #071e46 82%, #0a234e 100%)",
          ].join(", "),
        }}
      />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto">
        {/* Top Editorial Heading Band */}
        <header className="pb-12 md:pb-16 border-b border-dotted border-white/[0.16]">
          <h1
            className="font-sans font-normal tracking-[-0.04em] leading-[0.98] text-white"
            style={{ fontSize: "clamp(2.25rem, 6.2vw, 4.5rem)" }}
          >
            Faculty &amp; Staff
          </h1>
          <p className="mt-4 text-[15.5px] md:text-[17px] text-[#b9cde6]/80 max-w-2xl leading-[1.5]">
            The guiding forces and academic mentors who empower our students to innovate and excel
            in AI &amp; Data Science.
          </p>
        </header>

        {/* Asymmetric Roster Grid: Left Title + Count | Right 4-Column Light-Grid Portrait Cards */}
        <section className="py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-8">
          <div className="lg:col-span-3">
            <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-white">
              Department Faculty
            </h2>
            <p className="font-mono text-[13px] text-[#8a98ab] mt-1 tabular-nums">
              {activeStaff.length}
            </p>
          </div>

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
                {activeStaff.map((m) => {
                  const imgSrc =
                    m.image_url ||
                    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&q=80";

                  return (
                    <SharpLinkPersonCard
                      key={m.id}
                      name={m.name}
                      role={m.designation}
                      imageSrc={imgSrc}
                      href={`/staff/${m.id}`}
                      tone="light-grid"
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

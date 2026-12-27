"use client";

import SharpLinkPersonCard from "@/components/SharpLinkPersonCard";
import ScrollTextReveal from "@/components/ScrollTextReveal";
import { useContent, type StaffMember } from "@/context/content-context";
import { isSupabaseConfigured } from "@/lib/supabase";

const DEFAULT_STAFF: StaffMember[] = [
  {
    id: "st-1",
    name: "Mrs. Shilpali Bansu",
    designation: "Head of Department & Assistant Professor",
    qualification: "M.E. Computer Engineering (Ph.D. Pursuing)",
    expertise: ["Deep Learning", "Natural Language Processing", "Machine Learning"],
    email: "shilpali.bansu@acpce.ac.in",
    image_url: "/images/hod.png",
    bio: "12+ years of academic and research experience. Leading AI & Data Science curriculum and departmental research initiatives.",
  },
  {
    id: "st-2",
    name: "Prof. Rajesh Deshmukh",
    designation: "Assistant Professor",
    qualification: "M.Tech Computer Technology",
    expertise: ["Big Data Analytics", "Cloud Computing", "SQL & NoSQL Systems"],
    email: "rajesh.deshmukh@acpce.ac.in",
    image_url: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=600&q=80",
    bio: "Specializing in distributed computing architectures and enterprise data pipelines.",
  },
  {
    id: "st-3",
    name: "Prof. Sunita Patil",
    designation: "Assistant Professor",
    qualification: "M.E. Information Technology",
    expertise: ["Computer Vision", "OpenCV", "Pattern Recognition"],
    email: "sunita.patil@acpce.ac.in",
    image_url: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=600&q=80",
    bio: "Guiding real-world computer vision projects and edge AI hardware deployments.",
  },
];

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
      className="relative w-full min-h-dvh overflow-x-clip bg-[#000000] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-12 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-7"
      data-theme="dark"
    >
      {/* Deep Obsidian → Royal Cobalt Atmospheric Wash (matches sharplink.com/about Board of Directors) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse 85% 65% at 50% 100%, rgba(12, 58, 134, 0.58) 0%, rgba(6, 28, 70, 0.3) 48%, rgba(0, 0, 0, 0) 82%), linear-gradient(180deg, #000000 0%, #010510 56%, #051c44 100%)",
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

        {/* Closing Scroll-Scrubbed Statement (matches sharplink.com/about dark finale) */}
        <div className="pt-8">
          <ScrollTextReveal
            tone="dark"
            text="Our department is guided by educators and researchers committed to strong foundations, hands-on mentorship, and ethical AI engineering."
          />
        </div>
      </div>
    </div>
  );
}

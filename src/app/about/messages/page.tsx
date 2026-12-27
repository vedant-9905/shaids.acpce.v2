import type { Metadata } from "next";
import Image from "next/image";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Leadership Messages",
  description:
    "Messages from the Principal, Head of Department, and SHAIDS Student Committee leadership at ACPCE.",
  path: "/about/messages",
});

interface LeadershipMessage {
  id: string;
  name: string;
  role: string;
  title: string;
  photo: string;
  objectPosition?: string;
  leadQuote: string;
  bodyQuote?: string;
  bloomPosition: "left" | "right";
}

const LEADERSHIP_MESSAGES: LeadershipMessage[] = [
  {
    id: "principal",
    name: "Dr. Sawata R. Deore",
    role: "PRINCIPAL, ACPCE (BE, ME, PHD TECH.)",
    title: "Principal's Message",
    photo: "/images/principal.png",
    objectPosition: "58% 22%",
    leadQuote:
      "Our Main Aim is to Create, Nurture and Shape Technical Professionals with Skills to face the ever changing social, economical and technical landscape of our country.",
    bodyQuote:
      "We provide high-end undergraduate Education and Research Opportunities in new Frontiers of Engineering and Technology. We provide opportunities for Students to Interact with Experts from the Industry through Guest Lectures, Industrial Visits and Vocational Training (Internships). We have excellent Faculty, State-of-the-art infrastructure and Laboratories. Spacious campus, digital library and peaceful atmosphere ensures that learning becomes a wonderful Experience.",
    bloomPosition: "right",
  },
  {
    id: "hod",
    name: "Mrs. Shilpali Bansu",
    role: "HEAD OF DEPARTMENT & ASSISTANT PROFESSOR, AI & DS",
    title: "Head of Department (HoD) Message",
    photo: "/images/hod.png",
    objectPosition: "50% 18%",
    leadQuote:
      "Welcome to the Department of Artificial Intelligence and Data Science at A. C. Patil College of Engineering. Our department is dedicated to nurturing innovative thinkers, skilled data engineers, and ethical AI professionals.",
    bodyQuote:
      "Through cutting-edge laboratory training, industry collaborations, research publications, and annual publications like our departmental magazine SIGMOID, we showcase the remarkable achievements and technical excellence of our students and faculty. I invite you to explore our vibrant department and join us in shaping a smarter, data-driven future.",
    bloomPosition: "left",
  },
  {
    id: "president",
    name: "Mihir Gosavi",
    role: "PRESIDENT, SHAIDS STUDENT COMMITTEE",
    title: "Student Committee President's Message",
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80",
    objectPosition: "50% 22%",
    leadQuote:
      "Leading the SHAIDS student body has been an incredible journey. Our objective is to build an inspiring platform for technical excellence, research collaborations, hackathons, and vibrant events like Vectors, Kurukshetra, and Rhythms.",
    bloomPosition: "right",
  },
  {
    id: "vice-president",
    name: "Tanay Kotian",
    role: "VICE-PRESIDENT, SHAIDS STUDENT COMMITTEE",
    title: "Student Committee Vice President's Message",
    photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&q=80",
    objectPosition: "50% 20%",
    leadQuote:
      "As Vice President, my focus was on seamless event execution, workshop organization, and fostering student welfare across all batches in AI & DS.",
    bloomPosition: "left",
  },
];

/* Monumental architectural dotted-outline double quotation mark matching sharplink.com/about */
function DottedQuoteGlyph() {
  return (
    <svg
      viewBox="0 0 180 120"
      fill="none"
      aria-hidden="true"
      className="w-24 sm:w-28 md:w-36 lg:w-44 h-auto select-none"
    >
      <path
        d="M12 114V68C12 36 28 16 56 8V28C41 34 34 45 34 60H62V114H12Z"
        stroke="rgba(255,255,255,0.42)"
        strokeWidth="1.25"
        strokeDasharray="2.5 3.5"
        strokeLinejoin="miter"
      />
      <path
        d="M92 114V68C92 36 108 16 136 8V28C121 34 114 45 114 60H142V114H92Z"
        stroke="rgba(255,255,255,0.42)"
        strokeWidth="1.25"
        strokeDasharray="2.5 3.5"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export default function AboutMessagesPage() {
  return (
    <div className="flex flex-col border-b border-dotted border-white/[0.14]">
      {LEADERSHIP_MESSAGES.map((item, idx) => {
        const isFirst = idx === 0;
        const glowAlign =
          item.bloomPosition === "right" ? "76% 0%" : "24% 0%";

        return (
          <article
            key={item.id}
            className={`relative w-full overflow-hidden border-t border-dotted border-white/[0.16] ${
              isFirst ? "" : "mt-0"
            }`}
            style={{
              backgroundImage: [
                `radial-gradient(ellipse 75% 75% at ${glowAlign}, rgba(34, 108, 198, 0.56) 0%, rgba(16, 62, 134, 0.24) 48%, rgba(2, 8, 22, 0) 80%)`,
                "linear-gradient(180deg, #1752a2 0%, #0d3672 28%, #041531 64%, #020816 100%)",
              ].join(", "),
            }}
          >
            {/* 3-Column Blueprint Grid Matching sharplink.com/about */}
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 min-h-[360px] md:min-h-[440px]">
              {/* Column 1: Dotted Geometric Double-Quote Mark */}
              <div className="md:col-span-3 px-6 sm:px-8 pt-10 pb-2 md:py-14 md:border-r border-dotted border-white/[0.13] flex items-start justify-between md:justify-start">
                <DottedQuoteGlyph />
                <span className="md:hidden font-mono text-[10.5px] uppercase tracking-[1.4px] text-[#b9cde6]/70">
                  0{idx + 1}
                </span>
              </div>

              {/* Column 2: Monumental Quote & Attribution */}
              <div className="md:col-span-6 px-6 sm:px-8 md:px-12 py-8 md:py-14 md:border-r border-dotted border-white/[0.13] flex flex-col justify-between gap-10 md:gap-14">
                <div>
                  <blockquote
                    className="font-sans font-medium text-[#f8fbff] tracking-[-0.025em] leading-[1.2]"
                    style={{ fontSize: "clamp(22px, 2.35vw, 34px)" }}
                  >
                    {item.leadQuote}
                  </blockquote>

                  {item.bodyQuote && (
                    <p className="mt-5 text-[15px] md:text-[16px] text-[#d6e3f5]/80 leading-[1.62] font-normal tracking-tight">
                      {item.bodyQuote}
                    </p>
                  )}
                </div>

                <footer className="pt-2">
                  <div className="font-sans font-semibold text-[18px] md:text-[19px] text-white tracking-[-0.015em] leading-tight">
                    {item.name}
                  </div>
                  <div className="font-mono text-[11px] font-medium uppercase tracking-[1.4px] text-[#c4d5eb]/65 mt-1.5 leading-snug">
                    {item.role}
                  </div>
                </footer>
              </div>

              {/* Column 3: Sharp Square Monochrome Portrait on Dotted Cobalt Grid */}
              <div className="md:col-span-3 px-6 sm:px-8 md:px-8 pt-2 pb-12 md:py-14 flex flex-col items-start md:items-end justify-start">
                <div className="relative w-full max-w-[230px] aspect-square overflow-hidden bg-[#225a9f] shrink-0">
                  {/* Blueprint Grid Backdrop Behind Portrait */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-0 opacity-60 bg-[linear-gradient(to_right,rgba(255,255,255,0.22)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.22)_1px,transparent_1px)] bg-[size:25%_25%]"
                    style={{
                      backgroundImage:
                        "linear-gradient(to right, rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.18) 1px, transparent 1px)",
                      backgroundSize: "25% 25%",
                    }}
                  />

                  <Image
                    src={item.photo}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 230px, 230px"
                    className="relative z-10 object-cover grayscale contrast-110 brightness-105"
                    style={{ objectPosition: item.objectPosition || "50% 20%" }}
                  />

                  {/* Subtle Cobalt Duotone Wash to Match Screenshot Harmony */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10 mix-blend-color bg-[#1e5aa8]/30"
                  />

                  {/* Top-Left Crisp White Corner Pin */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-white z-20"
                  />
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

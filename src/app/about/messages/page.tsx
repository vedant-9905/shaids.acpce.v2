import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import CopyReveal from "@/components/CopyReveal";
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
  },
];

/* Exact 5-column hard-cut vertical gradient loop from FeatureNarrativeSection.tsx */
interface GradientColumnSpec {
  id: string;
  direction: "up" | "down";
  duration: string;
  delay: string;
  stops: string;
}

const GRADIENT_COLUMNS: GradientColumnSpec[] = [
  {
    id: "col-1",
    direction: "up",
    duration: "19s",
    delay: "-4s",
    stops:
      "linear-gradient(180deg, #327ec6 0%, #1656a2 25%, #0a3369 46%, #021024 46.1%, #051e3f 68%, #185eab 88%, #327ec6 100%)",
  },
  {
    id: "col-2",
    direction: "down",
    duration: "23s",
    delay: "-9s",
    stops:
      "linear-gradient(180deg, #185ba8 0%, #0e4080 30%, #3d88ce 48%, #041730 48.1%, #0d4182 70%, #2c74be 90%, #185ba8 100%)",
  },
  {
    id: "col-3",
    direction: "up",
    duration: "16s",
    delay: "-2s",
    stops:
      "linear-gradient(180deg, #03162e 0%, #082c59 19%, #69a3dc 19.1%, #3578bd 48%, #104a93 74%, #03152c 96%, #03162e 100%)",
  },
  {
    id: "col-4",
    direction: "down",
    duration: "21s",
    delay: "-12s",
    stops:
      "linear-gradient(180deg, #1254a0 0%, #052142 28%, #094286 52%, #5e9ad6 52.1%, #2c6fb7 76%, #14539c 98%, #1254a0 100%)",
  },
  {
    id: "col-5",
    direction: "up",
    duration: "25s",
    delay: "-7s",
    stops:
      "linear-gradient(180deg, #3f84c6 0%, #5896d3 18%, #0b4386 46%, #1a61b2 68%, #508fce 92%, #3f84c6 100%)",
  },
];

/* Monumental architectural dotted-outline double quotation mark matching sharplink.com/about */
function DottedQuoteGlyph() {
  return (
    <svg
      viewBox="0 0 180 120"
      fill="none"
      aria-hidden="true"
      className="w-20 sm:w-24 md:w-28 lg:w-32 h-auto select-none drop-shadow-[0_4px_20px_rgba(2,12,32,0.5)]"
    >
      <path
        d="M12 114V68C12 36 28 16 56 8V28C41 34 34 45 34 60H62V114H12Z"
        stroke="rgba(255,255,255,0.72)"
        strokeWidth="1.35"
        strokeDasharray="2.5 3.5"
        strokeLinejoin="miter"
      />
      <path
        d="M92 114V68C92 36 108 16 136 8V28C121 34 114 45 114 60H142V114H92Z"
        stroke="rgba(255,255,255,0.72)"
        strokeWidth="1.35"
        strokeDasharray="2.5 3.5"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export default function AboutMessagesPage() {
  return (
    <div className="relative flex flex-col border-b border-dotted border-white/[0.22]">
      {/* Full-vibrancy 5-column animated gradient loop (exact FeatureNarrativeSection visual signature) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-screen z-0 grid grid-cols-5 overflow-hidden [contain:paint]"
      >
        {GRADIENT_COLUMNS.map((col) => {
          const trackStyle = {
            "--col-duration": col.duration,
            "--col-delay": col.delay,
          } as CSSProperties;

          return (
            <div key={col.id} className="relative w-full h-full overflow-hidden">
              <div
                className={
                  col.direction === "up"
                    ? "w-full h-[200%] flex flex-col gradient-column-track-up"
                    : "w-full h-[200%] flex flex-col gradient-column-track-down"
                }
                style={trackStyle}
              >
                <div
                  className="w-full h-1/2 shrink-0"
                  style={{ backgroundImage: col.stops }}
                />
                <div
                  className="w-full h-1/2 shrink-0"
                  style={{ backgroundImage: col.stops }}
                />
              </div>
            </div>
          );
        })}

        {/* Balanced midpoint depth tint */}
        <div
          className="absolute inset-0 bg-[#010816]/20"
        />

        {/* Soft blurred top dissolve blending seamlessly out of AboutShell's #020816 header */}
        <div
          className="absolute inset-x-0 top-0 h-44 md:h-56"
          style={{
            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
            maskImage:
              "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0) 100%)",
            WebkitMaskImage:
              "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0) 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 top-0 h-48 md:h-60"
          style={{
            background:
              "linear-gradient(180deg, #020816 0%, rgba(2, 8, 22, 0.72) 32%, rgba(2, 8, 22, 0.25) 68%, rgba(2, 8, 22, 0) 100%)",
          }}
        />

        {/* Soft blurred bottom dissolve locking pixel-for-pixel into Footer.tsx (#0a234e) */}
        <div
          className="absolute inset-x-0 bottom-0 h-56 md:h-72"
          style={{
            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
            maskImage:
              "linear-gradient(0deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0) 100%)",
            WebkitMaskImage:
              "linear-gradient(0deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0) 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-56 md:h-72"
          style={{
            background:
              "linear-gradient(180deg, rgba(10, 35, 78, 0) 0%, rgba(10, 35, 78, 0.56) 52%, #0a234e 100%)",
          }}
        />
      </div>

      {LEADERSHIP_MESSAGES.map((item, idx) => (
        <article
          key={item.id}
          data-theme="dark"
          className="relative z-10 w-full"
        >
          {/* Full-bleed viewport-width dotted divide between messages */}
          {idx > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-screen border-t border-dotted border-white/[0.24] z-20"
            />
          )}

          {/* 3-Column Blueprint Grid: compact quote glyph (2) | wider frosted reading pane (7) | larger portrait (3) */}
          <div className="grid grid-cols-1 md:grid-cols-12 min-h-[360px] md:min-h-[440px]">
            {/* Column 1: Dotted Geometric Double-Quote Mark over full-clarity flowing columns */}
            <div className="md:col-span-2 px-6 sm:px-6 pt-10 pb-2 md:py-14 md:border-r border-dotted border-white/[0.2] flex items-start justify-between md:justify-start">
              <DottedQuoteGlyph />
              <span className="md:hidden font-mono text-[10.5px] uppercase tracking-[1.4px] text-white/85 drop-shadow-[0_1px_6px_rgba(2,12,32,0.5)]">
                0{idx + 1}
              </span>
            </div>

            {/* Column 2: Wider Frosted Sapphire Glass Reading Pane refracting live columns underneath */}
            <div className="md:col-span-7 px-6 sm:px-8 md:px-12 py-8 md:py-14 bg-[#020f26]/64 backdrop-blur-[20px] md:border-r border-dotted border-white/[0.2] flex flex-col justify-between gap-10 md:gap-14">
            <CopyReveal as="div" delay={0.08}>
              <div>
                <blockquote
                  className="font-sans font-normal text-white tracking-[-0.025em] leading-[1.22]"
                  style={{ fontSize: "clamp(21px, 2.2vw, 31px)" }}
                >
                  {item.leadQuote}
                </blockquote>

                {item.bodyQuote && (
                  <p className="mt-5 text-[15px] md:text-[16px] text-[#dce8f8]/88 leading-[1.65] font-normal">
                    {item.bodyQuote}
                  </p>
                )}
              </div>

              <footer className="mt-10 md:mt-14 pt-2">
                <div className="font-sans font-medium text-[19px] text-white tracking-[-0.02em] leading-snug">
                  {item.name}
                </div>
                <div className="font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#b9cde6] mt-1 leading-relaxed">
                  {item.role}
                </div>
              </footer>
            </CopyReveal>
            </div>

            {/* Column 3: Larger Monochrome Portrait floating over full-clarity flowing columns */}
            <div className="md:col-span-3 px-6 sm:px-8 md:px-7 pt-4 pb-12 md:py-14 flex flex-col items-start md:items-end justify-start">
              <CopyReveal as="div" delay={0.14} className="w-full max-w-[290px]">
              <div
                className="group relative w-full aspect-square overflow-hidden shrink-0 shadow-[0_24px_60px_rgba(2,12,34,0.62)]"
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
                  src={item.photo}
                  alt={item.name}
                  fill
                  sizes="(max-width: 768px) 290px, 290px"
                  className="relative z-10 object-cover grayscale contrast-105 brightness-105 group-hover:grayscale-0 group-hover:scale-[1.03] transition-[filter,transform] duration-500"
                  style={{ objectPosition: item.objectPosition || "50% 20%" }}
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
              </CopyReveal>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

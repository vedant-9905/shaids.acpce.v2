"use client";

import { useEffect } from "react";

interface NarrativeItem {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  isHeroProposition?: boolean;
  tone: "light" | "bridge" | "dark";
}

interface TonePalette {
  eyebrow: string;
  heading: string;
  body: string;
  border: string;
  theme: "light" | "dark";
}

const TONE_PALETTES: Record<NarrativeItem["tone"], TonePalette> = {
  // Bright ice-white to powder-sky zone (PROPOSITIONS & LEADERSHIP)
  light: {
    eyebrow: "#0c2868",
    heading: "#05080f",
    body: "#0b1220",
    border: "rgba(10, 15, 28, 0.18)",
    theme: "light",
  },
  // Soft atmospheric white across the azure-to-cobalt radial horizon (OPERATIONS)
  bridge: {
    eyebrow: "rgba(224, 242, 254, 0.9)",
    heading: "rgba(255, 255, 255, 0.88)",
    body: "rgba(241, 248, 255, 0.85)",
    border: "rgba(255, 255, 255, 0.22)",
    theme: "dark",
  },
  // Crisp light ink over deep cobalt & sapphire (INNOVATION, TRANSPARENCY, COLLABORATION)
  dark: {
    eyebrow: "#bae6fd",
    heading: "#ffffff",
    body: "#f1f5f9",
    border: "rgba(255, 255, 255, 0.2)",
    theme: "dark",
  },
};

const NARRATIVE_ITEMS: NarrativeItem[] = [
  {
    id: "propositions",
    eyebrow: "PROPOSITIONS",
    title: "The Platform for Intelligence & Data Science",
    description:
      "Established in 2021 with an expanded 120 intake, SHAIDS at ACPCE empowers tomorrow's engineers with high-performance computational infrastructure, specialized laboratory curriculum, and student-driven innovation.",
    isHeroProposition: true,
    tone: "light",
  },
  {
    id: "leadership",
    eyebrow: "LEADERSHIP",
    title: "Built by Proven Academic Pioneers",
    description:
      "Led by institutional visionary Principal Dr. Sawata R. Deore (BE, ME, PhD Tech.) and HoD Mrs. Shilpali Bansu, combining rigorous university curriculum with hackathon-tested execution and active student council mentorship.",
    tone: "light",
  },
  {
    id: "operations",
    eyebrow: "OPERATIONS",
    title: "Compute as an Operating System",
    description:
      "The department runs dedicated machine learning clusters, modern GPU labs, and collaborative technical cells in-house, allowing projects to be built with speed, precision, and operational rigor.",
    tone: "bridge",
  },
  {
    id: "capstones",
    eyebrow: "INNOVATION",
    title: "Production-Grade Capstones as an Advantage",
    description:
      "From autonomous systems (MAEG) and vision security (SafeSight) to distributed algorithmic optimizers (Timetable Forge, DealSimulator), students engineer real-world solutions deployed across campus and industry.",
    tone: "dark",
  },
  {
    id: "excellence",
    eyebrow: "TRANSPARENCY",
    title: "Committed to Measurable Mastery",
    description:
      "We provide proven academic excellence through national Smart India Hackathon triumphs, university topper ranks, and gold-standard SWAYAM NPTEL elite certifications across student and faculty cohorts.",
    tone: "dark",
  },
  {
    id: "collaboration",
    eyebrow: "COLLABORATION",
    title: "Partnered with the Best",
    description:
      "Publishers of the annual departmental research magazine SIGMOID, collaborating with IEEE chapters, industry experts, and open-source communities to access advanced knowledge and modern industry workflows.",
    tone: "dark",
  },
];

export default function FeatureNarrativeSection() {
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("shaids-theme-change"));
  }, []);

  return (
    <section
      data-theme="light"
      className="relative w-full overflow-hidden bg-[#eaf1f7]"
    >
      {/* Spatial Radial + Linear Atmospheric Backdrop (#eaf1f7 hero top -> sweeping radial cobalt -> #0a234e footer) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden [contain:paint]"
        style={{
          backgroundImage: [
            // Anchor exact #eaf1f7 top seam (Hero) and exact #0a234e bottom seam (Footer)
            "linear-gradient(180deg, #eaf1f7 0%, rgba(234, 241, 247, 0) 8%, rgba(10, 35, 78, 0) 90%, #0a234e 100%)",
            // Wide feathered spatial radial atmospheric lobes (zero offscreen Gaussian blur pass)
            "radial-gradient(ellipse 68% 32% at 22% 46%, rgba(64, 126, 198, 0.36) 0%, rgba(38, 98, 172, 0.17) 45%, transparent 78%)",
            "radial-gradient(ellipse 72% 40% at 86% 43%, rgba(30, 92, 172, 0.5) 0%, rgba(18, 66, 138, 0.28) 46%, transparent 78%)",
            "radial-gradient(ellipse 74% 32% at 55% 68%, rgba(44, 112, 196, 0.34) 0%, rgba(18, 66, 142, 0.15) 50%, transparent 80%)",
            // Sweeping diagonal radial sky-to-cobalt curvature across the mid-section horizon
            "radial-gradient(ellipse 140% 42% at 64% 37%, rgba(36, 98, 176, 0.54) 0%, rgba(22, 74, 146, 0.38) 46%, rgba(16, 58, 122, 0) 80%)",
            "radial-gradient(ellipse 95% 34% at 22% 55%, rgba(44, 110, 190, 0.42) 0%, rgba(20, 70, 142, 0.22) 54%, transparent 82%)",
            "radial-gradient(ellipse 100% 36% at 76% 76%, rgba(22, 82, 162, 0.36) 0%, rgba(12, 46, 102, 0.16) 54%, transparent 86%)",
            // Smooth base vertical gradient ramp aligned so LEADERSHIP stays airy sky and OPERATIONS enters rich azure/cobalt
            "linear-gradient(180deg, #eaf1f7 0%, #e4eef7 13%, #d4e5f5 24%, #b6d2ee 31%, #5b93cd 39%, #2b6bb4 49%, #1a519c 62%, #134184 77%, #0d306a 89%, #0a234e 100%)",
          ].join(", "),
        }}
      />

      {/* Top spacing lowering the divider line by ~25px for breathing room below hero text */}
      <div data-theme="light" className="w-full pt-8 md:pt-10 relative z-10">
        <div
          className="w-full relative border-t border-dashed"
          style={{ borderColor: TONE_PALETTES.light.border }}
        >
          <div className="w-full px-4 md:px-7 relative">
            <div className="absolute top-[-3px] left-4 md:left-7 w-[6px] h-[6px] bg-[#0e76ff]" />
          </div>
        </div>
      </div>

      <div
        data-theme="dark"
        className="w-full px-4 md:px-7 pb-16 md:pb-24 relative z-10 flex flex-col"
      >
        {NARRATIVE_ITEMS.map((item, index) => {
          const isFirst = index === 0;
          const palette = TONE_PALETTES[item.tone];

          return (
            <div
              key={item.id}
              data-theme={palette.theme}
              className={`relative ${
                isFirst
                  ? "pt-8 md:pt-10 pb-16 md:pb-24"
                  : "py-16 md:py-24 border-t border-dashed pt-20"
              }`}
              style={!isFirst ? { borderColor: palette.border } : undefined}
            >
              {/* Precision Pin Marker on Separator Line */}
              {!isFirst && (
                <div className="absolute top-[-3px] left-0 w-[6px] h-[6px] bg-[#0e76ff]" />
              )}

              {/* Eyebrow Label */}
              <div className="mb-4">
                <span
                  className="font-mono text-[11px] md:text-[12px] uppercase font-bold tracking-[2px]"
                  style={{ color: palette.eyebrow }}
                >
                  {item.eyebrow}
                </span>
              </div>

              {/* Content Grid: Headline on left, Description on right */}
              {item.isHeroProposition ? (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-start w-full">
                  <div className="md:col-span-5 max-w-[440px]">
                    <h2
                      className="font-sans"
                      style={{
                        color: palette.heading,
                        fontFamily: `'Archivo', sans-serif`,
                        fontSize: "clamp(44px, 5.2vw, 76px)",
                        fontWeight: 400,
                        letterSpacing: "-2.8px",
                        lineHeight: "0.93",
                      }}
                    >
                      The Platform for
                      <br />
                      Intelligence &
                      <br />
                      Data Science
                    </h2>
                  </div>
                  <div className="md:col-span-6 md:col-start-7">
                    {item.description && (
                      <p
                        className="text-[15px] md:text-[16px] leading-[1.5] font-normal tracking-tight mt-1 md:mt-2 max-w-[540px]"
                        style={{ color: palette.body }}
                      >
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-start w-full">
                  {/* Left: Section Headline */}
                  <div className="md:col-span-5 max-w-[440px]">
                    <h3
                      className="font-sans text-3xl sm:text-4xl md:text-[44px] font-normal tracking-[-1.6px] leading-[1.05]"
                      style={{ color: palette.heading }}
                    >
                      {item.title}
                    </h3>
                  </div>

                  {/* Right: Section Description Paragraph */}
                  <div className="md:col-span-6 md:col-start-7">
                    {item.description && (
                      <p
                        className="text-[14.5px] md:text-[15.5px] leading-[1.55] font-normal tracking-tight max-w-[540px]"
                        style={{ color: palette.body }}
                      >
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Guideline with Precision Pin Corners */}
      <div
        data-theme="dark"
        className="w-full relative z-10 border-b border-dashed pb-1"
        style={{ borderColor: TONE_PALETTES.dark.border }}
      >
        <div className="absolute bottom-[-3px] left-4 md:left-7 w-[6px] h-[6px] bg-[#0e76ff]" />
        <div className="absolute bottom-[-3px] right-4 md:right-7 w-[6px] h-[6px] bg-[#0e76ff]" />
      </div>
    </section>
  );
}

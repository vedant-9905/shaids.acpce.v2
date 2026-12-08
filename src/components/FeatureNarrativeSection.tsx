"use client";

import { useCallback, useEffect, useRef } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
} from "framer-motion";

type NarrativeSectionStyle = MotionStyle & {
  "--narrative-eyebrow": string;
  "--narrative-heading": string;
  "--narrative-body": string;
  "--narrative-border": string;
};

interface NarrativeItem {
  id: string;
  eyebrow: string;
  title: string;
  description?: string;
  isHeroProposition?: boolean;
}

type RgbTuple = [number, number, number];

interface AdaptivePalette {
  isDark: boolean;
  eyebrow: string;
  heading: string;
  body: string;
  border: string;
}

const NARRATIVE_STOPS = [0, 0.04, 0.22, 0.45, 0.72, 0.90, 1] as const;
const NARRATIVE_RGB_STOPS: readonly RgbTuple[] = [
  [234, 241, 247], // #eaf1f7 — seamless ice-white continuity with hero bottom
  [234, 241, 247], // #eaf1f7 — hold briefly on propositions entry
  [127, 166, 206], // #7fa6ce — soft atmospheric steel-blue bridge
  [30, 84, 143],   // #1e548f — rich cobalt blue
  [13, 41, 78],    // #0d294e — deep midnight navy
  [2, 4, 10],      // #02040a — pure obsidian black matching Footer
  [2, 4, 10],      // #02040a — clamp cleanly through the end of scroll
];

function sampleNarrativeRgb(progress: number): RgbTuple {
  if (progress <= 0) return NARRATIVE_RGB_STOPS[0];
  if (progress >= 1) return NARRATIVE_RGB_STOPS[NARRATIVE_RGB_STOPS.length - 1];

  for (let i = 0; i < NARRATIVE_STOPS.length - 1; i++) {
    const start = NARRATIVE_STOPS[i];
    const end = NARRATIVE_STOPS[i + 1];
    if (progress <= end) {
      const span = end - start;
      const raw = span > 0 ? (progress - start) / span : 0;
      const t = raw * raw * (3 - 2 * raw); // Smoothstep removes sharp color-stop elbows
      const c0 = NARRATIVE_RGB_STOPS[i];
      const c1 = NARRATIVE_RGB_STOPS[i + 1];
      return [
        Math.round(c0[0] + (c1[0] - c0[0]) * t),
        Math.round(c0[1] + (c1[1] - c0[1]) * t),
        Math.round(c0[2] + (c1[2] - c0[2]) * t),
      ];
    }
  }

  return NARRATIVE_RGB_STOPS[NARRATIVE_RGB_STOPS.length - 1];
}

function relativeLuminance([r, g, b]: RgbTuple): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

const LIGHT_PALETTE: AdaptivePalette = {
  isDark: false,
  heading: "#05080f",
  body: "#0b1220",
  eyebrow: "#0c2868",
  border: "rgba(10, 15, 28, 0.18)",
};

const DARK_PALETTE: AdaptivePalette = {
  isDark: true,
  heading: "#ffffff",
  body: "#f1f5f9",
  eyebrow: "#bae6fd",
  border: "rgba(255, 255, 255, 0.20)",
};

function getAdaptivePalette(rgb: RgbTuple): AdaptivePalette {
  // Switch to the dark-bg light-text palette earlier in the mid-blue transition (~0.33 luminance, p ≈ 0.26)
  return relativeLuminance(rgb) < 0.33 ? DARK_PALETTE : LIGHT_PALETTE;
}

const NARRATIVE_ITEMS: NarrativeItem[] = [
  {
    id: "propositions",
    eyebrow: "PROPOSITIONS",
    title: "The Platform for Intelligence & Data Science",
    description: "Established in 2021 with an expanded 120 intake, SHAIDS at ACPCE empowers tomorrow's engineers with high-performance computational infrastructure, specialized laboratory curriculum, and student-driven innovation.",
    isHeroProposition: true,
  },
  {
    id: "leadership",
    eyebrow: "LEADERSHIP",
    title: "Built by Proven Academic Pioneers",
    description: "Led by institutional visionary Principal Dr. Sawata R. Deore (BE, ME, PhD Tech.) and HoD Mrs. Shilpali Bansu, combining rigorous university curriculum with hackathon-tested execution and active student council mentorship.",
  },
  {
    id: "operations",
    eyebrow: "OPERATIONS",
    title: "Compute as an Operating System",
    description: "The department runs dedicated machine learning clusters, modern GPU labs, and collaborative technical cells in-house, allowing projects to be built with speed, precision, and operational rigor.",
  },
  {
    id: "capstones",
    eyebrow: "INNOVATION",
    title: "Production-Grade Capstones as an Advantage",
    description: "From autonomous systems (MAEG) and vision security (SafeSight) to distributed algorithmic optimizers (Timetable Forge, DealSimulator), students engineer real-world solutions deployed across campus and industry.",
  },
  {
    id: "excellence",
    eyebrow: "TRANSPARENCY",
    title: "Committed to Measurable Mastery",
    description: "We provide proven academic excellence through national Smart India Hackathon triumphs, university topper ranks, and gold-standard SWAYAM NPTEL elite certifications across student and faculty cohorts.",
  },
  {
    id: "collaboration",
    eyebrow: "COLLABORATION",
    title: "Partnered with the Best",
    description: "Publishers of the annual departmental research magazine SIGMOID, collaborating with IEEE chapters, industry experts, and open-source communities to access advanced knowledge and modern industry workflows.",
  },
];

export default function FeatureNarrativeSection() {
  const containerRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Fluid spring inertia smooths wheel notches while tracking scroll closely.
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 24,
    mass: 0.2,
  });

  // Bypass ViewTimeline WAAPI acceleration (which interpolated past 0.95 back to transparent)
  // and clamp cleanly to #02040a so the section always finishes in obsidian black matching Footer.
  const bgColor = useTransform(smoothProgress, (latest) => {
    const [r, g, b] = sampleNarrativeRgb(latest);
    return `rgb(${r}, ${g}, ${b})`;
  });

  const syncContrastVars = useCallback((progress: number) => {
    const el = containerRef.current;
    if (!el) return;

    const palette = getAdaptivePalette(sampleNarrativeRgb(progress));
    const nextTheme = palette.isDark ? "dark" : "light";
    if (el.getAttribute("data-theme") !== nextTheme || !el.style.getPropertyValue("--narrative-heading")) {
      el.style.setProperty("--narrative-eyebrow", palette.eyebrow);
      el.style.setProperty("--narrative-heading", palette.heading);
      el.style.setProperty("--narrative-body", palette.body);
      el.style.setProperty("--narrative-border", palette.border);
      el.setAttribute("data-theme", nextTheme);
      window.dispatchEvent(new CustomEvent("shaids-theme-change"));
    }
  }, []);

  useMotionValueEvent(smoothProgress, "change", syncContrastVars);

  useEffect(() => {
    syncContrastVars(smoothProgress.get());
  }, [smoothProgress, syncContrastVars]);

  const sectionStyle: NarrativeSectionStyle = {
    backgroundColor: bgColor,
    "--narrative-eyebrow": LIGHT_PALETTE.eyebrow,
    "--narrative-heading": LIGHT_PALETTE.heading,
    "--narrative-body": LIGHT_PALETTE.body,
    "--narrative-border": LIGHT_PALETTE.border,
  };

  return (
    <motion.section
      ref={containerRef}
      data-theme="light"
      style={sectionStyle}
      className="relative w-full overflow-hidden"
    >
      {/* Top spacing lowering the divider line by ~25px for breathing room below hero text */}
      <div className="w-full pt-8 md:pt-10 relative z-10">
        <div
          className="w-full relative border-t border-dashed transition-colors duration-200 ease-out"
          style={{ borderColor: "var(--narrative-border)" }}
        >
          <div className="w-full px-4 md:px-7 relative">
            <div className="absolute top-[-3px] left-4 md:left-7 w-[6px] h-[6px] bg-[#0e76ff]" />
          </div>
        </div>
      </div>

      <div className="w-full px-4 md:px-7 pb-16 md:pb-24 relative flex flex-col">
        {NARRATIVE_ITEMS.map((item, index) => {
          const isFirst = index === 0;

          return (
            <div
              key={item.id}
              className={`relative ${
                isFirst
                  ? "pt-8 md:pt-10 pb-16 md:pb-24"
                  : "py-16 md:py-24 border-t border-dashed pt-20 transition-colors duration-200 ease-out"
              }`}
              style={!isFirst ? { borderColor: "var(--narrative-border)" } : undefined}
            >
              {/* Precision Pin Marker on Separator Line */}
              {!isFirst && (
                <div className="absolute top-[-3px] left-0 w-[6px] h-[6px] bg-[#0e76ff]" />
              )}

              {/* Eyebrow Label */}
              <div className="mb-4">
                <span
                  className="font-mono text-[11px] md:text-[12px] uppercase font-bold tracking-[2px] transition-colors duration-200 ease-out"
                  style={{ color: "var(--narrative-eyebrow)" }}
                >
                  {item.eyebrow}
                </span>
              </div>

              {/* Content Grid: Headline on left, Description on right */}
              {item.isHeroProposition ? (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-start w-full">
                  <div className="md:col-span-5 max-w-[440px]">
                    <h2
                      className="font-sans transition-colors duration-200 ease-out"
                      style={{
                        color: "var(--narrative-heading)",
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
                        className="text-[15px] md:text-[16px] leading-[1.5] font-normal tracking-tight mt-1 md:mt-2 max-w-[540px] transition-colors duration-200 ease-out"
                        style={{ color: "var(--narrative-body)" }}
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
                      className="font-sans text-3xl sm:text-4xl md:text-[44px] font-normal tracking-[-1.6px] leading-[1.05] transition-colors duration-200 ease-out"
                      style={{ color: "var(--narrative-heading)" }}
                    >
                      {item.title}
                    </h3>
                  </div>

                  {/* Right: Section Description Paragraph */}
                  <div className="md:col-span-6 md:col-start-7">
                    {item.description && (
                      <p
                        className="text-[14.5px] md:text-[15.5px] leading-[1.55] font-normal tracking-tight max-w-[540px] transition-colors duration-200 ease-out"
                        style={{ color: "var(--narrative-body)" }}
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
        className="w-full relative border-b border-dashed pb-1 transition-colors duration-200 ease-out"
        style={{ borderColor: "var(--narrative-border)" }}
      >
        <div className="absolute bottom-[-3px] left-4 md:left-7 w-[6px] h-[6px] bg-[#0e76ff]" />
        <div className="absolute bottom-[-3px] right-4 md:right-7 w-[6px] h-[6px] bg-[#0e76ff]" />
      </div>
    </motion.section>
  );
}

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
type RgbaTuple = [number, number, number, number];

interface AdaptivePalette {
  isDark: boolean;
  eyebrow: string;
  heading: string;
  body: string;
  border: string;
}

const NARRATIVE_STOPS = [0, 0.04, 0.20, 0.37, 0.52, 0.74, 0.92, 1] as const;
const NARRATIVE_RGB_STOPS: readonly RgbTuple[] = [
  [234, 241, 247], // #eaf1f7 — seamless ice-white continuity with hero bottom
  [234, 241, 247], // #eaf1f7 — hold briefly on propositions entry
  [94, 147, 204],  // #5e93cc — clear azure-blue bridge
  [22, 78, 148],   // #164e94 — rich cobalt blue arriving around LEADERSHIP / OPERATIONS
  [22, 78, 148],   // #164e94 — hold cobalt blue longer before fading deeper
  [11, 38, 82],    // #0b2652 — deep midnight navy
  [2, 4, 10],      // #02040a — pure obsidian black matching Footer
  [2, 4, 10],      // #02040a — clamp cleanly through the end of scroll
];

function smoothstep(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

function lerpRgbTuple(c0: RgbTuple, c1: RgbTuple, t: number): RgbTuple {
  return [
    Math.round(c0[0] + (c1[0] - c0[0]) * t),
    Math.round(c0[1] + (c1[1] - c0[1]) * t),
    Math.round(c0[2] + (c1[2] - c0[2]) * t),
  ];
}

function sampleNarrativeRgb(progress: number): RgbTuple {
  if (progress <= 0) return NARRATIVE_RGB_STOPS[0];
  if (progress >= 1) return NARRATIVE_RGB_STOPS[NARRATIVE_RGB_STOPS.length - 1];

  for (let i = 0; i < NARRATIVE_STOPS.length - 1; i++) {
    const start = NARRATIVE_STOPS[i];
    const end = NARRATIVE_STOPS[i + 1];
    if (progress <= end) {
      const span = end - start;
      const t = smoothstep(span > 0 ? (progress - start) / span : 0);
      return lerpRgbTuple(NARRATIVE_RGB_STOPS[i], NARRATIVE_RGB_STOPS[i + 1], t);
    }
  }

  return NARRATIVE_RGB_STOPS[NARRATIVE_RGB_STOPS.length - 1];
}

// Smoothly interpolate letters across [0.198, 0.293] (50% halfway between [0.17, 0.265] and [0.225, 0.32]):
// stays dark through 0.198, flips Header around 0.245, and completes smoothly to crisp white by 0.293.
const TEXT_TRANSITION_START = 0.198;
const TEXT_TRANSITION_END = 0.293;

const LIGHT_COLORS = {
  heading: [5, 8, 15] as RgbTuple,
  body: [11, 18, 32] as RgbTuple,
  eyebrow: [12, 40, 104] as RgbTuple,
  border: [10, 15, 28, 0.18] as RgbaTuple,
};

const DARK_COLORS = {
  heading: [255, 255, 255] as RgbTuple,
  body: [241, 245, 249] as RgbTuple,
  eyebrow: [186, 230, 253] as RgbTuple,
  border: [255, 255, 255, 0.2] as RgbaTuple,
};

function lerpRgbCss(c0: RgbTuple, c1: RgbTuple, t: number): string {
  const [r, g, b] = lerpRgbTuple(c0, c1, t);
  return `rgb(${r}, ${g}, ${b})`;
}

function lerpRgbaCss(c0: RgbaTuple, c1: RgbaTuple, t: number): string {
  const [r, g, b] = lerpRgbTuple(
    [c0[0], c0[1], c0[2]],
    [c1[0], c1[1], c1[2]],
    t
  );
  const a = +(c0[3] + (c1[3] - c0[3]) * t).toFixed(3);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function getInterpolatedPalette(progress: number): AdaptivePalette {
  const t = smoothstep(
    (progress - TEXT_TRANSITION_START) / (TEXT_TRANSITION_END - TEXT_TRANSITION_START)
  );
  return {
    isDark: t >= 0.5,
    eyebrow: lerpRgbCss(LIGHT_COLORS.eyebrow, DARK_COLORS.eyebrow, t),
    heading: lerpRgbCss(LIGHT_COLORS.heading, DARK_COLORS.heading, t),
    body: lerpRgbCss(LIGHT_COLORS.body, DARK_COLORS.body, t),
    border: lerpRgbaCss(LIGHT_COLORS.border, DARK_COLORS.border, t),
  };
}

const INITIAL_PALETTE = getInterpolatedPalette(0);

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

    const palette = getInterpolatedPalette(progress);
    el.style.setProperty("--narrative-eyebrow", palette.eyebrow);
    el.style.setProperty("--narrative-heading", palette.heading);
    el.style.setProperty("--narrative-body", palette.body);
    el.style.setProperty("--narrative-border", palette.border);

    const nextTheme = palette.isDark ? "dark" : "light";
    if (el.getAttribute("data-theme") !== nextTheme) {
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
    "--narrative-eyebrow": INITIAL_PALETTE.eyebrow,
    "--narrative-heading": INITIAL_PALETTE.heading,
    "--narrative-body": INITIAL_PALETTE.body,
    "--narrative-border": INITIAL_PALETTE.border,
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
          className="w-full relative border-t border-dashed"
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
              className={`relative ${isFirst
                  ? "pt-8 md:pt-10 pb-16 md:pb-24"
                  : "py-16 md:py-24 border-t border-dashed pt-20"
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
                  className="font-mono text-[11px] md:text-[12px] uppercase font-bold tracking-[2px]"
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
                      className="font-sans"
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
                        className="text-[15px] md:text-[16px] leading-[1.5] font-normal tracking-tight mt-1 md:mt-2 max-w-[540px]"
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
                      className="font-sans text-3xl sm:text-4xl md:text-[44px] font-normal tracking-[-1.6px] leading-[1.05]"
                      style={{ color: "var(--narrative-heading)" }}
                    >
                      {item.title}
                    </h3>
                  </div>

                  {/* Right: Section Description Paragraph */}
                  <div className="md:col-span-6 md:col-start-7">
                    {item.description && (
                      <p
                        className="text-[14.5px] md:text-[15.5px] leading-[1.55] font-normal tracking-tight max-w-[540px]"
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
        className="w-full relative border-b border-dashed pb-1"
        style={{ borderColor: "var(--narrative-border)" }}
      >
        <div className="absolute bottom-[-3px] left-4 md:left-7 w-[6px] h-[6px] bg-[#0e76ff]" />
        <div className="absolute bottom-[-3px] right-4 md:right-7 w-[6px] h-[6px] bg-[#0e76ff]" />
      </div>
    </motion.section>
  );
}

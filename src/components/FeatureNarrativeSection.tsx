"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import type { MotionValue } from "framer-motion";

interface NarrativeItem {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  meta: string[];
  variant: "ice" | "leadership" | "cobalt" | "poster" | "navy" | "mist";
}

const NARRATIVE_ITEMS: NarrativeItem[] = [
  {
    id: "propositions",
    index: "01",
    eyebrow: "PROPOSITIONS",
    title: "The Platform for Intelligence & Data Science",
    description:
      "Established in 2021 with an expanded 120 intake, SHAIDS at ACPCE empowers tomorrow's engineers with high-performance computational infrastructure, specialized laboratory curriculum, and student-driven innovation.",
    meta: ["EST. 2021", "120 INTAKE"],
    variant: "ice",
  },
  {
    id: "leadership",
    index: "02",
    eyebrow: "LEADERSHIP",
    title: "Built by Proven Academic Pioneers",
    description:
      "Led by institutional visionary Principal Dr. Sawata R. Deore (BE, ME, PhD Tech.) and HoD Mrs. Shilpali Bansu, combining rigorous university curriculum with hackathon-tested execution and active student council mentorship.",
    meta: ["PRINCIPAL", "HOD · AI & DS"],
    variant: "leadership",
  },
  {
    id: "operations",
    index: "03",
    eyebrow: "OPERATIONS",
    title: "Compute as an Operating System",
    description:
      "The department runs dedicated machine learning clusters, modern GPU labs, and collaborative technical cells in-house, allowing projects to be built with speed, precision, and operational rigor.",
    meta: ["GPU LABS", "ML CLUSTERS"],
    variant: "cobalt",
  },
  {
    id: "capstones",
    index: "04",
    eyebrow: "INNOVATION",
    title: "Production-Grade Capstones as an Advantage",
    description:
      "From autonomous systems (MAEG) and vision security (SafeSight) to distributed algorithmic optimizers (Timetable Forge, DealSimulator), students engineer real-world solutions deployed across campus and industry.",
    meta: ["MAEG", "SAFESIGHT"],
    variant: "poster",
  },
  {
    id: "excellence",
    index: "05",
    eyebrow: "TRANSPARENCY",
    title: "Committed to Measurable Mastery",
    description:
      "We provide proven academic excellence through national Smart India Hackathon triumphs, university topper ranks, and gold-standard SWAYAM NPTEL elite certifications across student and faculty cohorts.",
    meta: ["SIH WINNERS", "NPTEL ELITE"],
    variant: "navy",
  },
  {
    id: "collaboration",
    index: "06",
    eyebrow: "COLLABORATION",
    title: "Partnered with the Best",
    description:
      "Publishers of the annual departmental research magazine SIGMOID, collaborating with IEEE chapters, industry experts, and open-source communities to access advanced knowledge and modern industry workflows.",
    meta: ["SIGMOID", "IEEE CHAPTERS"],
    variant: "mist",
  },
];

const CARD_COUNT = NARRATIVE_ITEMS.length;

/* 5 hard-cut vertical procedural gradient columns looping seamlessly (-50% translateY) */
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
      "linear-gradient(180deg, #74bdf2 0%, #3799e8 24%, #0f68c2 46%, #041d36 46.1%, #062b4d 68%, #278de2 86%, #74bdf2 100%)",
  },
  {
    id: "col-2",
    direction: "down",
    duration: "23s",
    delay: "-9s",
    stops:
      "linear-gradient(180deg, #2790e6 0%, #1d7ed8 32%, #6eb8f0 48%, #072947 48.1%, #146bc4 70%, #5eaee9 90%, #2790e6 100%)",
  },
  {
    id: "col-3",
    direction: "up",
    duration: "16s",
    delay: "-2s",
    stops:
      "linear-gradient(180deg, #062742 0%, #0a3c66 18%, #e4f1fb 18.1%, #99cbf2 46%, #187bd4 74%, #05233e 96%, #062742 100%)",
  },
  {
    id: "col-4",
    direction: "down",
    duration: "21s",
    delay: "-12s",
    stops:
      "linear-gradient(180deg, #1b81da 0%, #09355c 28%, #0a68c1 52%, #e0eef9 52.1%, #88c4f1 76%, #1f86de 98%, #1b81da 100%)",
  },
  {
    id: "col-5",
    direction: "up",
    duration: "25s",
    delay: "-7s",
    stops:
      "linear-gradient(180deg, #c2ddf2 0%, #dcecf8 18%, #0e6fc8 46%, #2a95ea 66%, #e7f2fa 92%, #c2ddf2 100%)",
  },
];

type ViewportTier = "mobile" | "tablet" | "desktop";

interface WheelMetrics {
  cardWidth: number;
  cardHeight: number;
  radius: number;
  stepDeg: number;
  stageHeight: number;
  topOffset: number;
}

const WHEEL_METRICS: Record<ViewportTier, WheelMetrics> = {
  mobile: {
    cardWidth: 288,
    cardHeight: 444,
    radius: 700,
    stepDeg: 24.5,
    stageHeight: 536,
    topOffset: 24,
  },
  tablet: {
    cardWidth: 326,
    cardHeight: 458,
    radius: 860,
    stepDeg: 20.5,
    stageHeight: 562,
    topOffset: 28,
  },
  desktop: {
    cardWidth: 368,
    cardHeight: 476,
    radius: 1140,
    stepDeg: 17.5,
    stageHeight: 608,
    topOffset: 30,
  },
};

function subscribeResize(cb: () => void) {
  window.addEventListener("resize", cb, { passive: true });
  return () => window.removeEventListener("resize", cb);
}

function getViewportTier(): ViewportTier {
  const width = window.innerWidth;
  if (width < 640) return "mobile";
  if (width < 1024) return "tablet";
  return "desktop";
}

function getServerViewportTier(): ViewportTier {
  return "desktop";
}

function wrapWheelOffset(cardIndex: number, stepValue: number): number {
  const mod = ((cardIndex - stepValue) % CARD_COUNT + CARD_COUNT) % CARD_COUNT;
  return mod > CARD_COUNT / 2 ? mod - CARD_COUNT : mod;
}

function OrbitCardArtwork({ item }: { item: NarrativeItem }) {
  switch (item.variant) {
    case "ice":
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute inset-0 math-grid-dark opacity-70" />
          <span
            className="absolute -right-3 -bottom-8 font-sans font-bold tracking-[-0.08em] text-[#0c2868]/[0.06] select-none leading-none"
            style={{ fontSize: "clamp(140px, 16vw, 190px)" }}
          >
            01
          </span>
          <div className="absolute right-5 top-5 w-16 h-16 border-t border-r border-[#0e76ff]/40" />
          <div className="absolute right-5 top-5 w-[6px] h-[6px] bg-[#0e76ff]" />
        </div>
      );

    case "leadership":
      return (
        <div className="relative z-10 grid grid-cols-2 gap-2.5 mt-4 mb-2">
          <div className="flex flex-col gap-1.5">
            <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#0e1a2e]">
              <Image
                src="/images/principal.png"
                alt="Principal Dr. Sawata R. Deore"
                fill
                sizes="170px"
                className="object-cover object-[58%_22%] grayscale contrast-110 brightness-95"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050a14]/70 via-transparent to-transparent" />
            </div>
            <span className="font-mono text-[9.5px] uppercase tracking-[1.2px] text-white/75 leading-tight">
              Dr. S. R. Deore
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#0e1a2e]">
              <Image
                src="/images/hod.png"
                alt="HoD Mrs. Shilpali Bansu"
                fill
                sizes="170px"
                className="object-cover object-[50%_20%] grayscale contrast-110 brightness-95"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050a14]/70 via-transparent to-transparent" />
            </div>
            <span className="font-mono text-[9.5px] uppercase tracking-[1.2px] text-white/75 leading-tight">
              Mrs. S. Bansu
            </span>
          </div>
        </div>
      );

    case "cobalt":
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:32px_32px]" />
          <div className="absolute -right-14 -bottom-16 w-56 h-56 rounded-full border border-white/20" />
          <div className="absolute -right-6 -bottom-8 w-40 h-40 rounded-full border border-dashed border-white/30" />
          <div className="absolute right-8 bottom-8 w-16 h-16 rounded-full bg-white/[0.08] blur-[1px]" />
          <div className="absolute left-0 top-0 w-full h-1 bg-gradient-to-r from-[#93c5fd] via-white/80 to-transparent" />
        </div>
      );

    case "poster":
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden flex flex-col justify-between py-2 select-none"
        >
          {["MAEG", "SAFE", "SIGHT", "FORGE", "DEAL"].map((word, idx) => (
            <span
              key={word}
              className="block font-sans font-bold uppercase tracking-[-0.06em] leading-[0.82] whitespace-nowrap text-[#0a234e]/[0.07]"
              style={{
                fontSize: "84px",
                transform: idx % 2 === 0 ? "translateX(-6px)" : "translateX(10px)",
              }}
            >
              {word}
            </span>
          ))}
        </div>
      );

    case "navy":
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="absolute inset-0 opacity-45"
            style={{
              background:
                "radial-gradient(ellipse 90% 60% at 80% 15%, rgba(14, 118, 255, 0.38) 0%, transparent 70%)",
            }}
          />
          <div className="absolute right-6 top-16 bottom-16 border-r border-dashed border-white/15" />
          <div className="absolute right-[21px] top-1/3 w-[6px] h-[6px] bg-[#0e76ff]" />
          <span
            className="absolute right-3 bottom-12 font-mono text-[10px] tracking-[2.4px] uppercase text-white/30 [writing-mode:vertical-rl] rotate-180"
          >
            SIH · TOPPERS · NPTEL
          </span>
        </div>
      );

    case "mist":
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -right-12 -bottom-12 w-52 h-52 opacity-[0.09]">
            <Image
              src="/images/shaids-logo.png"
              alt=""
              fill
              sizes="210px"
              className="object-contain grayscale"
            />
          </div>
          <div className="absolute inset-0 math-grid-dark opacity-50" />
        </div>
      );
  }
}

function getCardSurfaceClasses(variant: NarrativeItem["variant"]): {
  shell: string;
  eyebrow: string;
  title: string;
  body: string;
  divider: string;
  meta: string;
  pin: string;
  badge: string;
} {
  switch (variant) {
    case "ice":
      return {
        shell:
          "bg-[#f5f9fd] text-[#05080f] shadow-[0_28px_70px_-18px_rgba(2,14,34,0.46)]",
        eyebrow: "text-[#0c2868]",
        title: "text-[#05080f]",
        body: "text-[#172336]",
        divider: "border-[#0a1a33]/18",
        meta: "text-[#0c2868]/80",
        pin: "bg-[#0e76ff]",
        badge: "bg-[#0a1426] text-white",
      };
    case "leadership":
      return {
        shell:
          "bg-[#050a14] text-white shadow-[0_28px_70px_-18px_rgba(0,0,0,0.68)]",
        eyebrow: "text-[#8ec5ff]",
        title: "text-white",
        body: "text-[#d5e1f0]",
        divider: "border-white/18",
        meta: "text-[#93c5fd]",
        pin: "bg-[#0e76ff]",
        badge: "bg-white text-[#050a14]",
      };
    case "cobalt":
      return {
        shell:
          "bg-gradient-to-br from-[#0e60d6] via-[#0943a0] to-[#051e48] text-white shadow-[0_28px_70px_-18px_rgba(2,16,44,0.62)]",
        eyebrow: "text-[#cfe6ff]",
        title: "text-white",
        body: "text-[#ebf4ff]",
        divider: "border-white/24",
        meta: "text-white/85",
        pin: "bg-white",
        badge: "bg-[#04142d] text-white",
      };
    case "poster":
      return {
        shell:
          "bg-[#e6eef7] text-[#061021] shadow-[0_28px_70px_-18px_rgba(2,14,34,0.5)]",
        eyebrow: "text-[#0c2868]",
        title: "text-[#050a14]",
        body: "text-[#111e33]",
        divider: "border-[#081b38]/22",
        meta: "text-[#0c2868]",
        pin: "bg-[#0e76ff]",
        badge: "bg-[#0e76ff] text-white",
      };
    case "navy":
      return {
        shell:
          "bg-[#041226] text-white shadow-[0_28px_70px_-18px_rgba(0,0,0,0.68)]",
        eyebrow: "text-[#7cc4ff]",
        title: "text-white",
        body: "text-[#d5e2f2]",
        divider: "border-white/20",
        meta: "text-[#bae6fd]",
        pin: "bg-[#0e76ff]",
        badge: "bg-[#0e76ff] text-white",
      };
    case "mist":
      return {
        shell:
          "bg-[#edf3f9] text-[#050a14] shadow-[0_28px_70px_-18px_rgba(2,14,34,0.48)]",
        eyebrow: "text-[#0c2868]",
        title: "text-[#050a14]",
        body: "text-[#19283d]",
        divider: "border-[#0a1a33]/16",
        meta: "text-[#0c2868]/85",
        pin: "bg-[#0e76ff]",
        badge: "bg-[#050a14] text-white",
      };
  }
}

interface OrbitWheelCardProps {
  item: NarrativeItem;
  index: number;
  smoothStep: MotionValue<number>;
  metrics: WheelMetrics;
  isActive: boolean;
  onSelect: (index: number) => void;
}

function OrbitWheelCard({
  item,
  index,
  smoothStep,
  metrics,
  isActive,
  onSelect,
}: OrbitWheelCardProps) {
  const palette = getCardSurfaceClasses(item.variant);

  const rotate = useTransform(smoothStep, (v) => {
    const offset = wrapWheelOffset(index, v);
    return offset * metrics.stepDeg;
  });

  const scale = useTransform(smoothStep, (v) => {
    const dist = Math.abs(wrapWheelOffset(index, v));
    return Math.max(0.8, 1 - dist * 0.055);
  });

  const opacity = useTransform(smoothStep, (v) => {
    const dist = Math.abs(wrapWheelOffset(index, v));
    if (dist >= 2.85) return 0;
    if (dist <= 1.2) return 1 - dist * 0.07;
    if (dist <= 2.25) return 0.916 - (dist - 1.2) * 0.22;
    return Math.max(0, 0.685 * (1 - (dist - 2.25) / 0.6));
  });

  const zIndex = useTransform(smoothStep, (v) => {
    const dist = Math.abs(wrapWheelOffset(index, v));
    return Math.round(100 - dist * 20);
  });

  const pointerEvents = useTransform(smoothStep, (v) => {
    const dist = Math.abs(wrapWheelOffset(index, v));
    return dist > 2.4 ? "none" : "auto";
  });

  const cardStyle: CSSProperties = {
    width: `${metrics.cardWidth}px`,
    height: `${metrics.cardHeight}px`,
    marginLeft: `${-metrics.cardWidth / 2}px`,
    top: `${metrics.topOffset}px`,
    transformOrigin: `50% ${metrics.radius}px`,
  };

  return (
    <motion.div
      style={{
        ...cardStyle,
        rotate,
        scale,
        opacity,
        zIndex,
        pointerEvents,
      }}
      className="absolute left-1/2 transform-gpu will-change-transform"
    >
      <button
        type="button"
        onClick={() => onSelect(index)}
        aria-label={`${item.index} ${item.eyebrow}: ${item.title}`}
        aria-pressed={isActive}
        className={`relative w-full h-full flex flex-col justify-between text-left p-5 sm:p-6 overflow-hidden cursor-pointer select-none transition-shadow duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a234e] ${palette.shell}`}
      >
        {/* Corner Precision Pin */}
        <span
          aria-hidden="true"
          className={`absolute top-0 left-0 w-[6px] h-[6px] z-20 ${palette.pin}`}
        />

        {/* Variant-specific background graphic (rendered behind copy except leadership inline grid) */}
        {item.variant !== "leadership" && <OrbitCardArtwork item={item} />}

        {/* Top Bar: Index + Eyebrow */}
        <div className="relative z-10 flex items-center justify-between gap-3 w-full">
          <span
            className={`font-mono text-[10.5px] font-bold tracking-[1.6px] uppercase ${palette.eyebrow}`}
          >
            {item.eyebrow}
          </span>
          <span
            className={`px-2 py-0.5 font-mono text-[10.5px] font-bold tracking-[1.5px] ${palette.badge}`}
          >
            {item.index}
          </span>
        </div>

        {/* Middle Content */}
        <div className="relative z-10 flex flex-col my-auto pt-4">
          <h3
            className={`font-sans text-[24px] sm:text-[27px] lg:text-[29px] font-normal tracking-[-0.04em] leading-[1.03] ${palette.title}`}
          >
            {item.title}
          </h3>

          {item.variant === "leadership" && <OrbitCardArtwork item={item} />}

          <p
            className={`text-[13px] sm:text-[13.5px] leading-[1.48] font-normal tracking-tight mt-3.5 ${palette.body}`}
          >
            {item.description}
          </p>
        </div>

        {/* Bottom Architectural Hairline & Metadata */}
        <div
          className={`relative z-10 pt-3 mt-3 border-t border-dashed flex items-center justify-between gap-2 w-full ${palette.divider}`}
        >
          <span
            className={`font-mono text-[10px] font-semibold uppercase tracking-[1.4px] ${palette.meta}`}
          >
            {item.meta[0]}
          </span>
          <span
            className={`font-mono text-[10px] font-semibold uppercase tracking-[1.4px] ${palette.meta}`}
          >
            {item.meta[1]}
          </span>
        </div>
      </button>
    </motion.div>
  );
}

export default function FeatureNarrativeSection() {
  const prefersReducedMotion = useReducedMotion();
  const tier = useSyncExternalStore(
    subscribeResize,
    getViewportTier,
    getServerViewportTier
  );
  const metrics = WHEEL_METRICS[tier];

  const [activeStep, setActiveStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const stepMotion = useMotionValue(0);
  const smoothStep = useSpring(stepMotion, {
    stiffness: 92,
    damping: 20,
    mass: 0.72,
  });

  const dragStartXRef = useRef<number | null>(null);
  const lastDragAtRef = useRef<number>(0);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("shaids-theme-change"));
  }, []);

  useEffect(() => {
    stepMotion.set(activeStep);
  }, [activeStep, stepMotion]);

  // Auto-orbit gently when not hovered/focused and motion is allowed
  useEffect(() => {
    if (isPaused || prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      setActiveStep((prev) => prev + 1);
    }, 5200);

    return () => window.clearInterval(timer);
  }, [isPaused, prefersReducedMotion]);

  const activeIndex = ((activeStep % CARD_COUNT) + CARD_COUNT) % CARD_COUNT;
  const activeItem = NARRATIVE_ITEMS[activeIndex];

  const stepBy = useCallback((delta: number) => {
    setActiveStep((prev) => prev + delta);
  }, []);

  const selectCard = useCallback((targetIndex: number) => {
    if (performance.now() - lastDragAtRef.current < 180) {
      return;
    }
    setActiveStep((prev) => {
      const delta = wrapWheelOffset(targetIndex, prev);
      return prev + delta;
    });
  }, []);

  const handlePointerDown = useCallback((e: PointerEvent<HTMLDivElement>) => {
    dragStartXRef.current = e.clientX;
    setIsPaused(true);
  }, []);

  const handlePointerUp = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (dragStartXRef.current === null) return;
      const dx = e.clientX - dragStartXRef.current;
      dragStartXRef.current = null;
      if (Math.abs(dx) >= 48) {
        lastDragAtRef.current = performance.now();
        stepBy(dx < 0 ? 1 : -1);
      }
    },
    [stepBy]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepBy(-1);
      }
    },
    [stepBy]
  );

  return (
    <section
      data-theme="dark"
      aria-label="Six pillars of SHAIDS"
      className="relative w-full overflow-hidden bg-[#0a234e]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      {/* Procedural 5-Column Vertical Gradient Loop Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 grid grid-cols-5 overflow-hidden [contain:paint]"
      >
        {GRADIENT_COLUMNS.map((col) => {
          const trackStyle = {
            "--col-duration": col.duration,
            "--col-delay": col.delay,
          } as CSSProperties;

          return (
            <div
              key={col.id}
              className="relative w-full h-full overflow-hidden"
            >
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

        {/* Seamless Hero Top Ice Seam (#eaf1f7) */}
        <div
          className="absolute inset-x-0 top-0 h-28 md:h-36"
          style={{
            background:
              "linear-gradient(180deg, #eaf1f7 0%, rgba(234, 241, 247, 0.72) 34%, rgba(234, 241, 247, 0) 100%)",
          }}
        />

        {/* Subtle Dark Contrast Veil Behind Orbit Controls & Text */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 95% 65% at 50% 42%, rgba(4, 18, 42, 0.14) 0%, rgba(3, 14, 34, 0.34) 100%)",
          }}
        />

        {/* Seamless Footer Bottom Seam (#0a234e) */}
        <div
          className="absolute inset-x-0 bottom-0 h-32 md:h-40"
          style={{
            background:
              "linear-gradient(180deg, rgba(10, 35, 78, 0) 0%, rgba(10, 35, 78, 0.78) 62%, #0a234e 100%)",
          }}
        />
      </div>

      {/* Top Precision Divider Matching Hero Margin Grid */}
      <div data-theme="light" className="relative z-10 w-full pt-8 md:pt-10">
        <div className="w-full relative border-t border-dashed border-[#0a1426]/20">
          <div className="absolute top-[-3px] left-4 md:left-7 w-[6px] h-[6px] bg-[#0e76ff]" />
          <div className="absolute top-[-3px] right-4 md:right-7 w-[6px] h-[6px] bg-[#0e76ff]" />
        </div>
      </div>

      {/* Header Row: Title & Wheel Navigation Controls */}
      <div className="relative z-20 w-full px-4 md:px-7 pt-8 md:pt-12 pb-6 md:pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-[640px]">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#051226]/75 backdrop-blur-md mb-3.5">
            <span className="w-1.5 h-1.5 bg-[#0e76ff] shrink-0" />
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-[1.8px] text-white">
              DEPARTMENT ARCHITECTURE · 01 — 06
            </span>
          </div>
          <h2
            className="font-sans text-white drop-shadow-[0_2px_22px_rgba(2,14,34,0.4)]"
            style={{
              fontFamily: `'Archivo', sans-serif`,
              fontSize: "clamp(34px, 4.4vw, 60px)",
              fontWeight: 400,
              letterSpacing: "-0.04em",
              lineHeight: "0.98",
            }}
          >
            Six Pillars of SHAIDS
          </h2>
        </div>

        {/* Crisp SharpLink Dual-Cell Orbit Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="h-[34px] px-3 bg-[#051226]/75 backdrop-blur-md flex items-center gap-2 text-white">
            <span className="font-mono text-[11px] font-bold tracking-[1.4px] tabular-nums">
              {activeItem.index} / 0{CARD_COUNT}
            </span>
            <span className="w-1 h-1 bg-[#0e76ff]" />
            <span className="font-mono text-[10.5px] tracking-[1.2px] text-white/75 uppercase hidden sm:inline">
              {activeItem.eyebrow}
            </span>
          </div>

          <button
            type="button"
            onClick={() => stepBy(-1)}
            aria-label="Previous pillar"
            className="ui-button secondary allow-parent-hover has-icon"
          >
            <span className="icon btn-secondary theme-dark !bg-[#051226]/75 hover:!bg-[#0e76ff]">
              <span className="btn-icon-roll">
                <span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="19" y1="12" x2="5" y2="12" />
                    <polyline points="12 19 5 12 12 5" />
                  </svg>
                </span>
                <span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="19" y1="12" x2="5" y2="12" />
                    <polyline points="12 19 5 12 12 5" />
                  </svg>
                </span>
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => stepBy(1)}
            aria-label="Next pillar"
            className="ui-button primary allow-parent-hover has-icon"
          >
            <span className="icon btn-accent">
              <span className="btn-icon-roll">
                <span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </span>
                <span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </span>
              </span>
            </span>
          </button>
        </div>
      </div>

      {/* Circular Orbit Wheel Stage */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Interactive rotating wheel of SHAIDS pillars"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragStartXRef.current = null;
        }}
        style={{ height: `${metrics.stageHeight}px` }}
        className="relative z-10 w-full overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40"
      >
        {NARRATIVE_ITEMS.map((item, idx) => (
          <OrbitWheelCard
            key={item.id}
            item={item}
            index={idx}
            smoothStep={smoothStep}
            metrics={metrics}
            isActive={idx === activeIndex}
            onSelect={selectCard}
          />
        ))}
      </div>

      {/* Minimal Arc Index Selector Rail */}
      <div className="relative z-20 w-full px-4 md:px-7 pt-2 pb-12 md:pb-16">
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {NARRATIVE_ITEMS.map((item, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectCard(idx)}
                aria-label={`Jump to ${item.index} ${item.eyebrow}`}
                aria-current={isSelected ? "true" : undefined}
                className={`group relative flex flex-col items-start gap-1.5 px-3 py-2.5 text-left transition-colors duration-250 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] ${
                  isSelected
                    ? "bg-[#051226]/85 text-white backdrop-blur-md"
                    : "bg-[#051226]/42 text-white/70 hover:bg-[#051226]/68 hover:text-white backdrop-blur-sm"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-[2px] transition-colors duration-250 ${
                    isSelected
                      ? "bg-[#0e76ff]"
                      : "bg-white/15 group-hover:bg-white/45"
                  }`}
                />
                <span className="font-mono text-[10px] font-bold tracking-[1.4px] tabular-nums opacity-80">
                  {item.index}
                </span>
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[1.2px] truncate w-full">
                  {item.eyebrow}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Precision Guideline Connecting Into Footer */}
      <div className="relative z-20 w-full border-b border-dashed border-white/20 pb-1">
        <div className="absolute bottom-[-3px] left-4 md:left-7 w-[6px] h-[6px] bg-[#0e76ff]" />
        <div className="absolute bottom-[-3px] right-4 md:right-7 w-[6px] h-[6px] bg-[#0e76ff]" />
      </div>
    </section>
  );
}

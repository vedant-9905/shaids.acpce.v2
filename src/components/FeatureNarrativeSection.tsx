"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import type { MotionValue } from "framer-motion";
import { useContent } from "@/context/content-context";
import { DEFAULT_HOME_CONFIG } from "@/lib/content-types";

interface OrbitCardItem {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  link?: string;
  ctaLabel?: string;
  metaLeft: string;
  metaRight?: string;
  image?: string;
  artwork:
  | "about-numeral"
  | "leadership-portraits"
  | "photo-cobalt"
  | "fests-poster"
  | "photo-navy"
  | "achievements-mist"
  | "photo-ice-blue"
  | "photo-obsidian";
  variant: "ice" | "obsidian" | "cobalt" | "poster" | "navy" | "mist";
}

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

/* Exact portrait poster proportions & arc geometry from the previous orbiter */
const WHEEL_METRICS: Record<ViewportTier, WheelMetrics> = {
  mobile: {
    cardWidth: 260,
    cardHeight: 444,
    radius: 700,
    stepDeg: 24.5,
    stageHeight: 536,
    topOffset: 24,
  },
  tablet: {
    cardWidth: 295,
    cardHeight: 458,
    radius: 860,
    stepDeg: 20.5,
    stageHeight: 562,
    topOffset: 28,
  },
  desktop: {
    cardWidth: 333,
    cardHeight: 476,
    radius: 1140,
    stepDeg: 17.5,
    stageHeight: 608,
    topOffset: 30,
  },
};

const CARD_COUNT = 8;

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

function OrbitCardArtwork({ item }: { item: OrbitCardItem }) {
  const isDataUrl = Boolean(item.image?.startsWith("data:"));

  switch (item.artwork) {
    case "about-numeral":
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute inset-0 math-grid-dark opacity-70" />
          <div className="absolute right-5 top-5 w-16 h-16 border-t border-r border-[#0e76ff]/40" />
          <div className="absolute right-5 top-5 w-[6px] h-[6px] bg-[#0e76ff]" />
        </div>
      );

    case "leadership-portraits":
      return (
        <div className="relative z-10 grid grid-cols-2 gap-2.5 mt-4 mb-1">
          <div className="flex flex-col gap-1.5">
            <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#0e1a2e]">
              <Image
                src="/images/principal.png"
                alt="Principal Dr. Sawata R. Deore"
                fill
                sizes="170px"
                className="object-cover object-[58%_22%] grayscale contrast-110 brightness-95"
                draggable={false}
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
                draggable={false}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050a14]/70 via-transparent to-transparent" />
            </div>
            <span className="font-mono text-[9.5px] uppercase tracking-[1.2px] text-white/75 leading-tight">
              Mrs. S. Bansu
            </span>
          </div>
        </div>
      );

    case "photo-cobalt":
      return (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {/* Moved rings to top-left diagonal so bottom-right numeral 03 stays unobstructed */}
            <div className="absolute -left-14 -top-14 w-52 h-52 rounded-full border border-white/[0.16]" />
            <div className="absolute -left-6 -top-6 w-36 h-36 rounded-full border border-dashed border-white/[0.22]" />
          </div>
          {item.image && (
            <div className="relative z-10 w-full aspect-[16/9] overflow-hidden bg-[#041838] mt-3.5">
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(max-width: 640px) 248px, (max-width: 1024px) 280px, 320px"
                className="object-cover mix-blend-luminosity opacity-90 hover:mix-blend-normal hover:opacity-100 transition-all duration-500"
                unoptimized={isDataUrl}
                draggable={false}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#051e48]/60 via-transparent to-transparent" />
            </div>
          )}
        </>
      );

    case "fests-poster":
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden flex flex-col justify-start gap-2 pt-3 pb-28 select-none"
          style={{
            maskImage:
              "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 56%, rgba(0,0,0,0) 92%)",
            WebkitMaskImage:
              "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 56%, rgba(0,0,0,0) 92%)",
          }}
        >
          {["VECTORS", "KURU", "SHETRA", "RHYTHMS"].map((word, idx) => (
            <span
              key={word}
              className="block font-sans font-bold uppercase tracking-[-0.06em] leading-[0.84] whitespace-nowrap text-[#0a234e]/[0.048]"
              style={{
                fontSize: "76px",
                transform: idx % 2 === 0 ? "translateX(-6px)" : "translateX(12px)",
              }}
            >
              {word}
            </span>
          ))}
        </div>
      );

    case "photo-navy":
      return (
        <>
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
            {/* Terminate dashed line cleanly above bottom-right numeral 05 */}
            <div className="absolute right-6 top-16 bottom-36 border-r border-dashed border-white/15" />
          </div>
          {item.image && (
            <div className="relative z-10 w-full aspect-[16/9] overflow-hidden bg-[#0a1830] mt-3.5">
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(max-width: 640px) 248px, (max-width: 1024px) 280px, 320px"
                className="object-cover grayscale contrast-110 brightness-90 hover:grayscale-0 hover:brightness-100 transition-[filter,transform] duration-500"
                unoptimized={isDataUrl}
                draggable={false}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#041226]/70 via-transparent to-transparent" />
            </div>
          )}
        </>
      );

    case "achievements-mist":
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {/* Moved SHAIDS emblem to upper-left so it balances diagonally against bottom-right numeral 06 */}
          <div className="absolute -left-14 top-12 w-48 h-48 opacity-[0.065]">
            <Image
              src="/images/shaids-logo.png"
              alt=""
              fill
              sizes="192px"
              className="object-contain grayscale"
              draggable={false}
            />
          </div>
          <div className="absolute inset-0 math-grid-dark opacity-50" />
        </div>
      );

    case "photo-ice-blue":
      return (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {/* Moved dashed ring to upper-left diagonal so bottom-right numeral 07 stays clean */}
            <div className="absolute -left-14 -top-12 w-48 h-48 rounded-full border border-dashed border-white/[0.22]" />
          </div>
          {item.image && (
            <div className="relative z-10 w-full aspect-[16/9] overflow-hidden bg-[#041838] mt-3.5">
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(max-width: 640px) 248px, (max-width: 1024px) 280px, 320px"
                className="object-cover mix-blend-luminosity opacity-90 hover:mix-blend-normal hover:opacity-100 transition-all duration-500"
                unoptimized={isDataUrl}
                draggable={false}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#051e48]/60 via-transparent to-transparent" />
            </div>
          )}
        </>
      );

    case "photo-obsidian":
      return item.image ? (
        <div className="relative z-10 w-full aspect-[16/9] overflow-hidden bg-[#0e1a2e] mt-3.5">
          <Image
            src={item.image}
            alt={item.title}
            fill
            sizes="(max-width: 640px) 248px, (max-width: 1024px) 280px, 320px"
            className="object-cover grayscale contrast-115 brightness-90 hover:grayscale-0 hover:brightness-100 transition-[filter,transform] duration-500"
            unoptimized={isDataUrl}
            draggable={false}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050a14]/70 via-transparent to-transparent" />
        </div>
      ) : null;
  }
}

function getCardSurfaceClasses(variant: OrbitCardItem["variant"]) {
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
        cta: "text-[#05080f] hover:text-[#0e76ff]",
        pin: "bg-[#0e76ff]",
        badge: "bg-[#0a1426] text-white",
      };
    case "obsidian":
      return {
        shell:
          "bg-[#050a14] text-white shadow-[0_28px_70px_-18px_rgba(0,0,0,0.68)]",
        eyebrow: "text-[#8ec5ff]",
        title: "text-white",
        body: "text-[#d5e1f0]",
        divider: "border-white/18",
        meta: "text-[#93c5fd]",
        cta: "text-white hover:text-[#8ec5ff]",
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
        cta: "text-white hover:text-[#cfe6ff]",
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
        cta: "text-[#050a14] hover:text-[#0e76ff]",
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
        cta: "text-white hover:text-[#7cc4ff]",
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
        cta: "text-[#050a14] hover:text-[#0e76ff]",
        pin: "bg-[#0e76ff]",
        badge: "bg-[#050a14] text-white",
      };
  }
}

interface OrbitWheelCardProps {
  item: OrbitCardItem;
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
  const isInlineArtwork =
    item.artwork === "leadership-portraits" ||
    item.artwork === "photo-cobalt" ||
    item.artwork === "photo-navy" ||
    item.artwork === "photo-ice-blue" ||
    item.artwork === "photo-obsidian";

  const rotate = useTransform(smoothStep, (v) => {
    return wrapWheelOffset(index, v) * metrics.stepDeg;
  });

  const scale = useTransform(smoothStep, (v) => {
    const dist = Math.abs(wrapWheelOffset(index, v));
    return Math.max(0.8, 1 - dist * 0.055);
  });

  const opacity = useTransform(smoothStep, (v) => {
    const dist = Math.abs(wrapWheelOffset(index, v));
    if (dist >= 3.1) return 0;
    if (dist <= 1.2) return 1 - dist * 0.07;
    if (dist <= 2.3) return 0.916 - (dist - 1.2) * 0.22;
    return Math.max(0, 0.674 * (1 - (dist - 2.3) / 0.8));
  });

  const filter = useTransform(smoothStep, (v) => {
    const dist = Math.abs(wrapWheelOffset(index, v));
    if (dist <= 0.12) return "none";
    const px = Math.min(5.5, Math.pow(dist, 1.6) * 0.85);
    return `blur(${px.toFixed(2)}px)`;
  });

  const zIndex = useTransform(smoothStep, (v) => {
    const dist = Math.abs(wrapWheelOffset(index, v));
    return Math.round(100 - dist * 20);
  });

  const pointerEvents = useTransform(smoothStep, (v) => {
    const dist = Math.abs(wrapWheelOffset(index, v));
    return dist > 2.5 ? "none" : "auto";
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
        filter,
        zIndex,
        pointerEvents,
      }}
      className="absolute left-1/2 transform-gpu will-change-transform"
    >
      <div
        onClick={() => {
          if (!isActive) onSelect(index);
        }}
        role={isActive ? undefined : "button"}
        tabIndex={isActive ? undefined : 0}
        onKeyDown={(e) => {
          if (!isActive && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onSelect(index);
          }
        }}
        aria-label={isActive ? undefined : `Focus ${item.index} ${item.title}`}
        className={`relative w-full h-full flex flex-col justify-between text-left p-5 sm:p-6 overflow-hidden select-none transition-shadow duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a234e] ${isActive ? "cursor-default" : "cursor-pointer"
          } ${palette.shell}`}
      >
        {/* Corner Precision Pin */}
        <span
          aria-hidden="true"
          className={`absolute top-0 left-0 w-[6px] h-[6px] z-20 ${palette.pin}`}
        />

        {/* Background-only artworks sit behind copy */}
        {!isInlineArtwork && <OrbitCardArtwork item={item} />}

        {/* Uniform Ghosted Poster Numbering (01–08) matching card 01 */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -right-3 -bottom-8 font-sans font-bold tracking-[-0.08em] select-none leading-none z-0 ${
            item.variant === "ice" || item.variant === "poster" || item.variant === "mist"
              ? "text-[#0c2868]/[0.055]"
              : "text-white/[0.055]"
          }`}
          style={{ fontSize: "clamp(140px, 16vw, 190px)" }}
        >
          {item.index}
        </span>

        {/* Top Bar: Eyebrow + Index Badge */}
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

        {/* Middle Poster Composition */}
        <div className="relative z-10 flex flex-col my-auto pt-3">
          <h3
            className={`font-sans text-[24px] sm:text-[27px] lg:text-[29px] font-normal tracking-[-0.04em] leading-[1.03] ${palette.title}`}
          >
            {item.title}
          </h3>

          {isInlineArtwork && <OrbitCardArtwork item={item} />}

          <p
            className={`text-[13px] sm:text-[13.5px] leading-[1.48] font-normal tracking-tight mt-3.5 ${isInlineArtwork ? "line-clamp-3" : ""
              } ${palette.body}`}
          >
            {item.description}
          </p>
        </div>

        {/* Bottom Architectural Hairline — Routed Link or Pure Informational Metadata */}
        <div
          className={`relative z-10 pt-3 mt-2 border-t border-dashed flex items-center justify-between gap-2 w-full ${palette.divider}`}
        >
          <span
            className={`font-mono text-[10px] font-semibold uppercase tracking-[1.4px] ${palette.meta}`}
          >
            {item.metaLeft}
          </span>

          {item.link ? (
            <Link
              href={item.link}
              onClick={(e) => {
                if (!isActive) {
                  e.preventDefault();
                  onSelect(index);
                } else {
                  e.stopPropagation();
                }
              }}
              tabIndex={isActive ? 0 : -1}
              className={`font-mono text-[10.5px] font-bold uppercase tracking-[1.4px] inline-flex items-center gap-1 transition-colors focus-visible:outline-none focus-visible:underline ${palette.cta}`}
            >
              {item.ctaLabel || "OPEN"}
              <ArrowRight className="w-3 h-3" aria-hidden="true" />
            </Link>
          ) : (
            <span
              className={`font-mono text-[10px] font-semibold uppercase tracking-[1.4px] ${palette.meta}`}
            >
              {item.metaRight}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function FeatureNarrativeSection() {
  const { homeConfig } = useContent();
  const prefersReducedMotion = useReducedMotion();
  const tier = useSyncExternalStore(
    subscribeResize,
    getViewportTier,
    getServerViewportTier
  );
  const metrics = WHEEL_METRICS[tier];

  // 8 completely distinct SHAIDS cards alternating light / dark / cobalt / poster around the full 360° arc
  const items: OrbitCardItem[] = useMemo(
    () => [
      {
        id: "about",
        index: "01",
        eyebrow: "ABOUT SHAIDS",
        title: "The Platform for Intelligence & Data Science",
        description:
          "Established in 2021 with an expanded 120 intake, SHAIDS at ACPCE empowers tomorrow's engineers with specialized labs, university curriculum, and student-driven innovation.",
        link: "/about/overview",
        ctaLabel: "OVERVIEW",
        metaLeft: "EST. 2021 · 120 INTAKE",
        artwork: "about-numeral",
        variant: "ice",
      },
      {
        id: "leadership",
        index: "02",
        eyebrow: "LEADERSHIP",
        title: "Built by Proven Academic Pioneers",
        description:
          "Led by institutional visionary Principal Dr. Sawata R. Deore (BE, ME, PhD Tech.) and HoD Mrs. Shilpali Bansu, combining rigorous academics with active student mentorship.",
        metaLeft: "PRINCIPAL",
        metaRight: "HOD · AI & DS",
        artwork: "leadership-portraits",
        variant: "obsidian",
      },
      {
        id: "events",
        index: "03",
        eyebrow: "EVENTS & WORKSHOPS",
        title: "Explore Events",
        description:
          "Stay updated with the latest news, events, and activities. From coding competitions to expert seminars, there's something for everyone.",
        link: "/events",
        ctaLabel: "EXPLORE",
        metaLeft: "CALENDAR & ARCHIVE",
        image: homeConfig?.image_events || DEFAULT_HOME_CONFIG.image_events!,
        artwork: "photo-cobalt",
        variant: "cobalt",
      },
      {
        id: "fests",
        index: "04",
        eyebrow: "FLAGSHIP FESTS",
        title: "Vectors, Kurukshetra & Rhythms",
        description:
          "Our annual technical, competitive, and cultural flagship festivals uniting coders, builders, speakers, and performers across campus and beyond.",
        link: "/events/fests/vectors",
        ctaLabel: "VIEW FESTS",
        metaLeft: "ANNUAL EDITION",
        artwork: "fests-poster",
        variant: "poster",
      },
      {
        id: "team",
        index: "05",
        eyebrow: "STUDENT COMMITTEE",
        title: "Meet the Team",
        description:
          "Get to know the passionate students driving SHAIDS forward. Our student committee works tirelessly to bring you the best opportunities.",
        link: "/team",
        ctaLabel: "MEET TEAM",
        metaLeft: "CORE & LEADS",
        image: homeConfig?.image_team || DEFAULT_HOME_CONFIG.image_team!,
        artwork: "photo-navy",
        variant: "navy",
      },
      {
        id: "achievements",
        index: "06",
        eyebrow: "ACHIEVEMENTS & TOPPERS",
        title: "Measurable Academic Mastery",
        description:
          "Explore Smart India Hackathon triumphs, university topper ranks, SWAYAM NPTEL elite certifications, and campus-built capstones like MAEG, SafeSight, and Timetable Forge.",
        link: "/about/achievements",
        ctaLabel: "ACHIEVEMENTS",
        metaLeft: "SIH · NPTEL · TOPPERS",
        artwork: "achievements-mist",
        variant: "mist",
      },
      {
        id: "resources",
        index: "07",
        eyebrow: "KNOWLEDGE BASE",
        title: "Curated Resources",
        description:
          "Access a treasure trove of learning materials. Start your journey with our hand-picked roadmaps, notes, and tools for AI & Data Science.",
        link: "/resources",
        ctaLabel: "BROWSE",
        metaLeft: "NOTES & ROADMAPS",
        image: homeConfig?.image_resources || DEFAULT_HOME_CONFIG.image_resources!,
        artwork: "photo-ice-blue",
        variant: "cobalt",
      },
      {
        id: "faculty",
        index: "08",
        eyebrow: "ACADEMIC MENTORSHIP",
        title: "Faculty & Staff",
        description:
          "Guided by wisdom, fueled by passion. Meet the mentors and faculty advisors who support and steer our vision towards excellence.",
        link: "/staff",
        ctaLabel: "MEET FACULTY",
        metaLeft: "AI & DS DEPT",
        image: homeConfig?.image_staff || DEFAULT_HOME_CONFIG.image_staff!,
        artwork: "photo-obsidian",
        variant: "obsidian",
      },
    ],
    [homeConfig]
  );

  const [activeStep, setActiveStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const stepMotion = useMotionValue(0);
  const smoothStep = useSpring(stepMotion, {
    stiffness: 92,
    damping: 20,
    mass: 0.72,
  });

  const dragStartXRef = useRef<number | null>(null);
  const dragStartYRef = useRef<number | null>(null);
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
  const activeItem = items[activeIndex];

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
    dragStartYRef.current = e.clientY;
    setIsPaused(true);
  }, []);

  const handlePointerUp = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (dragStartXRef.current === null || dragStartYRef.current === null) return;
      const dx = e.clientX - dragStartXRef.current;
      const dy = e.clientY - dragStartYRef.current;
      dragStartXRef.current = null;
      dragStartYRef.current = null;
      if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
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
      aria-label="Explore SHAIDS"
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

        {/* Subtle Dark Contrast Veil Behind Lower Wheel (kept BELOW top ice seam so y=0 stays exact #eaf1f7) */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 95% 65% at 50% 62%, rgba(4, 18, 42, 0.14) 0%, rgba(3, 14, 34, 0.34) 100%)",
            maskImage:
              "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,1) 52%, rgba(0,0,0,1) 100%)",
            WebkitMaskImage:
              "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,1) 52%, rgba(0,0,0,1) 100%)",
          }}
        />

        {/* Seamless Hero Top Ice Seam (#eaf1f7) with soft blur dissolve (last layer = exact RGB match at y=0) */}
        <div
          className="absolute inset-x-0 top-0 h-72 md:h-[360px]"
          style={{
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            maskImage:
              "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.88) 32%, rgba(0,0,0,0.42) 64%, rgba(0,0,0,0.08) 88%, rgba(0,0,0,0) 100%)",
            WebkitMaskImage:
              "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.88) 32%, rgba(0,0,0,0.42) 64%, rgba(0,0,0,0.08) 88%, rgba(0,0,0,0) 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 top-0 h-72 md:h-[380px]"
          style={{
            background:
              "linear-gradient(180deg, #eaf1f7 0%, #eaf1f7 14%, rgba(234, 241, 247, 0.94) 28%, rgba(234, 241, 247, 0.8) 42%, rgba(234, 241, 247, 0.56) 58%, rgba(234, 241, 247, 0.3) 74%, rgba(234, 241, 247, 0.1) 88%, rgba(234, 241, 247, 0) 100%)",
          }}
        />
      </div>

      {/* Header Row on Pure #eaf1f7 Mist (seamless continuation from Hero) */}
      <div
        data-theme="light"
        className="relative z-20 w-full pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-7 pt-14 md:pt-20 pb-8 md:pb-10 flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6"
      >
        <div className="max-w-[640px]">
          <h2
            className="font-sans text-[#05080f] leading-none"
            style={{
              fontFamily: `'Archivo', sans-serif`,
              fontSize: "clamp(34px, 4.4vw, 60px)",
              fontWeight: 400,
              letterSpacing: "-0.04em",
            }}
          >
            Explore SHAIDS
          </h2>
        </div>

        {/* Crisp SharpLink Joined Control Bar (baseline-locked to heading & flush to right margin) */}
        <div className="flex items-center gap-[2px] shrink-0 md:mb-[8px]">
          <div className="h-[34px] px-3 bg-[#0a1426]/[0.08] backdrop-blur-md flex items-center gap-2 text-[#05080f]">
            <span className="font-mono text-[11px] font-bold tracking-[1.4px] tabular-nums">
              {activeItem.index} / 0{CARD_COUNT}
            </span>
            <span className="w-1 h-1 bg-[#0e76ff]" />
            <span className="font-mono text-[10.5px] tracking-[1.2px] text-[#0c2868] uppercase hidden sm:inline">
              {activeItem.eyebrow}
            </span>
          </div>

          <button
            type="button"
            onClick={() => stepBy(-1)}
            aria-label="Previous card"
            className="ui-button secondary allow-parent-hover has-icon"
          >
            <span className="icon btn-secondary theme-light !bg-[#0a1426]/[0.1] hover:!bg-[#0e76ff] hover:!text-white">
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
            aria-label="Next card"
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
        aria-label="Interactive rotating wheel of 8 distinct SHAIDS highlights and destinations"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragStartXRef.current = null;
          dragStartYRef.current = null;
        }}
        style={{ height: `${metrics.stageHeight}px` }}
        className="relative z-10 w-full overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40"
      >
        {items.map((item, idx) => (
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
    </section>
  );
}

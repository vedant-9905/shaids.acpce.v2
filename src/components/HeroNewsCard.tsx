"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion, type MotionStyle } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useContent } from "@/context/content-context";
import { parseHeroNews } from "@/lib/content-types";
import { cn, sanitizeSafeUrl } from "@/lib/utils";

const AUTO_ADVANCE_MS = 5500;

const FROSTED_SURFACE_STYLE = {
  backdropFilter: "blur(4px)",
  WebkitBackdropFilter: "blur(4px)",
} as const;

function BracketChevronLeft({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={className}
      aria-hidden="true"
    >
      <path d="M11 3.5H8.25L3.75 8L8.25 12.5H11" />
    </svg>
  );
}

function BracketChevronRight({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 3.5H7.75L12.25 8L7.75 12.5H5" />
    </svg>
  );
}

interface HeroNewsCardProps {
  className?: string;
  /** Applied directly to each frosted surface so parent transforms never cancel backdrop-filter blur. */
  surfaceMotionStyle?: MotionStyle;
}

export default function HeroNewsCard({ className, surfaceMotionStyle }: HeroNewsCardProps) {
  const { homeConfig } = useContent();
  const prefersReducedMotion = useReducedMotion();

  const items = useMemo(
    () => parseHeroNews(homeConfig?.announcement_text).filter((item) => item.active !== false),
    [homeConfig?.announcement_text]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [cycleKey, setCycleKey] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  if (items.length === 0) return null;

  const safeIndex = ((activeIndex % items.length) + items.length) % items.length;
  const activeItem = items[safeIndex];
  const hasMultiple = items.length > 1;

  const safeLink = sanitizeSafeUrl(activeItem.link) ?? "/events";
  const isExternal = /^https?:\/\//i.test(safeLink);

  const goTo = (nextIndex: number) => {
    const wrapped = ((nextIndex % items.length) + items.length) % items.length;
    setActiveIndex(wrapped);
    setCycleKey((prev) => prev + 1);
  };

  const cardInner = (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={activeItem.id}
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={prefersReducedMotion ? undefined : { opacity: 0 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: "easeOut" }}
        className="flex flex-col justify-between flex-1 w-full"
      >
        <div className="flex items-center justify-between gap-3 w-full">
          <span className="font-mono text-[11px] font-medium tracking-[1.1px] uppercase text-white/75 truncate">
            {activeItem.eyebrow}
          </span>
          {activeItem.date && (
            <span className="font-mono text-[11px] font-medium tracking-[1.1px] uppercase text-white/75 shrink-0">
              {activeItem.date}
            </span>
          )}
        </div>

        <div className="flex items-end justify-between gap-3.5 mt-3.5">
          <div className="font-sans text-[14.5px] sm:text-[15px] font-medium text-white leading-[1.32] line-clamp-2">
            {activeItem.title}
          </div>
          <span
            aria-hidden="true"
            className="w-[36px] h-[36px] shrink-0 bg-white/[0.14] group-hover:bg-[#0e76ff] text-white flex items-center justify-center transition-colors"
          >
            {isExternal ? (
              <ArrowUpRight className="w-4 h-4" strokeWidth={1.85} />
            ) : (
              <ArrowRight className="w-4 h-4" strokeWidth={1.85} />
            )}
          </span>
        </div>
      </motion.div>
    </AnimatePresence>
  );

  const linkClassName =
    "relative z-10 flex flex-col justify-between min-h-[112px] p-4 sm:p-[18px] w-full group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0e76ff]";

  const frostedStyle: MotionStyle = {
    ...FROSTED_SURFACE_STYLE,
    ...surfaceMotionStyle,
  };

  return (
    <div
      className={cn("flex items-stretch gap-[3px] pointer-events-auto select-none", className)}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={(e) => {
        if (e.target instanceof HTMLElement && e.target.matches(":focus-visible")) {
          setIsPaused(true);
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
      role="region"
      aria-roledescription={hasMultiple ? "carousel" : undefined}
      aria-label="Department updates"
    >
      {/* Main Glass Update Card */}
      <motion.div
        style={frostedStyle}
        className="relative flex-1 min-w-0 overflow-hidden bg-[#262629]/40 hover:bg-[#262629]/54 transition-colors duration-250"
      >
        {/* Corner Precision Blue Pin */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-[5px] h-[5px] bg-[#0e76ff] z-20"
        />

        {/* Subtle Full-Height Progress Sweep (Syncs Slide Advance Directly via AnimationEnd) */}
        {hasMultiple && !prefersReducedMotion && (
          <div
            key={`progress-${activeItem.id}-${cycleKey}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 origin-left bg-white/[0.08] z-0 hero-news-progress"
            style={{
              animationDuration: `${AUTO_ADVANCE_MS}ms`,
              animationPlayState: isPaused ? "paused" : "running",
            }}
            onAnimationEnd={() => goTo(safeIndex + 1)}
          />
        )}

        {isExternal ? (
          <a
            href={safeLink}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClassName}
          >
            {cardInner}
          </a>
        ) : (
          <Link href={safeLink} className={linkClassName}>
            {cardInner}
          </Link>
        )}
      </motion.div>

      {/* Vertical Previous / Next Split Rail */}
      {hasMultiple && (
        <div className="w-[38px] shrink-0 flex flex-col gap-[3px]">
          <motion.button
            type="button"
            onClick={() => goTo(safeIndex - 1)}
            aria-label="Previous update"
            style={frostedStyle}
            className="flex-1 bg-[#262629]/40 hover:bg-[#262629]/56 active:bg-[#0e76ff]/80 transition-colors flex items-center justify-center text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
          >
            <BracketChevronLeft className="w-3.5 h-3.5" />
          </motion.button>
          <motion.button
            type="button"
            onClick={() => goTo(safeIndex + 1)}
            aria-label="Next update"
            style={frostedStyle}
            className="flex-1 bg-[#262629]/40 hover:bg-[#262629]/56 active:bg-[#0e76ff]/80 transition-colors flex items-center justify-center text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
          >
            <BracketChevronRight className="w-3.5 h-3.5" />
          </motion.button>
        </div>
      )}
    </div>
  );
}

"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { MotionValue } from "framer-motion";

interface RevealWordProps {
  word: string;
  isLast: boolean;
  progress: MotionValue<number>;
  range: [number, number];
  unreadOpacity: number;
}

function RevealWord({ word, isLast, progress, range, unreadOpacity }: RevealWordProps) {
  const opacity = useTransform(progress, range, [unreadOpacity, 1]);
  return (
    <>
      <motion.span style={{ opacity }} className="will-change-[opacity]">
        {word}
      </motion.span>
      {!isLast && " "}
    </>
  );
}

interface ScrollTextRevealProps {
  text: string;
  tone?: "light" | "dark";
  variant?: "section" | "inline";
  badge?: string;
  showProgressRule?: boolean;
  className?: string;
  textClassName?: string;
}

/**
 * Scroll-scrubbed word-by-word reading reveal matching sharplink.com/about.
 * Light tone matches the THE INSIGHT band; dark tone matches the closing editorial statement.
 * Use variant="inline" to preserve exact surrounding font size, wrapping, and spacing.
 */
export default function ScrollTextReveal({
  text,
  tone = "light",
  variant = "section",
  badge,
  showProgressRule = false,
  className = "",
  textClassName = "",
}: ScrollTextRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: variant === "inline" ? ["start 98%", "end 68%"] : ["start 94%", "end 62%"],
  });

  const lineScaleX = useTransform(scrollYProgress, [0, 1], [0.06, 1]);
  const words = text.split(/\s+/).filter(Boolean);
  const unreadOpacity = tone === "light" ? 0.34 : 0.42;

  const renderedWords = prefersReducedMotion
    ? text
    : words.map((word, idx) => {
        const start = (idx / words.length) * 0.88;
        const end = Math.min(1, start + 0.14);
        return (
          <RevealWord
            key={`${word}-${idx}`}
            word={word}
            isLast={idx === words.length - 1}
            progress={scrollYProgress}
            range={[start, end]}
            unreadOpacity={unreadOpacity}
          />
        );
      });

  if (variant === "inline") {
    return (
      <div ref={containerRef} className={className}>
        <p className={textClassName}>{renderedWords}</p>
      </div>
    );
  }

  if (tone === "dark") {
    return (
      <div
        ref={containerRef}
        className={`relative w-full border-t border-dotted border-white/[0.16] pt-10 md:pt-14 pb-16 md:pb-24 ${className}`}
      >
        <span
          aria-hidden="true"
          className="absolute top-[-3px] left-0 w-[6px] h-[6px] bg-[#0e76ff]"
        />
        <p
          className={`font-sans font-normal tracking-[-0.03em] leading-[1.14] text-white max-w-[920px] ${textClassName}`}
          style={{ fontSize: "clamp(23px, 2.93vw, 40px)" }}
        >
          {renderedWords}
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`relative w-full overflow-hidden ${className}`}>
      {/* Horizontal dotted blueprint top rule */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 border-t border-dotted border-[#0a1426]/[0.14]">
        {/* Left Column: ■ THE INSIGHT badge */}
        <div className="md:col-span-3 px-5 sm:px-7 pt-10 pb-4 md:py-14 md:border-r border-dotted border-[#0a1426]/[0.14] flex items-start">
          {badge && (
            <span className="inline-flex items-center gap-2 bg-[#05080f] text-white px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[1.5px]">
              <span className="w-[4px] h-[4px] bg-white shrink-0" aria-hidden="true" />
              {badge}
            </span>
          )}
        </div>

        {/* Center Column: Scroll-scrubbed reading block */}
        <div className="md:col-span-6 px-5 sm:px-7 md:px-10 pb-12 pt-2 md:py-14 md:border-r border-dotted border-[#0a1426]/[0.14]">
          <p
            className={`font-sans font-medium tracking-[-0.025em] leading-[1.2] text-[#05080f] ${textClassName}`}
            style={{ fontSize: "clamp(20px, 2.2vw, 31.5px)" }}
          >
            {renderedWords}
          </p>
        </div>

        {/* Right Column: Quiet blueprint architectural space */}
        <div className="hidden md:block md:col-span-3" aria-hidden="true" />
      </div>

      {/* Bottom dotted guide line + animated #0e76ff scroll progress indicator */}
      <div className="relative w-full border-t border-dotted border-[#0a1426]/[0.14]">
        {showProgressRule && (
          <motion.div
            aria-hidden="true"
            style={
              prefersReducedMotion
                ? { transformOrigin: "left", scaleX: 1 }
                : { transformOrigin: "left", scaleX: lineScaleX }
            }
            className="absolute top-[-1.5px] left-0 right-0 h-[2px] bg-[#0e76ff]"
          />
        )}
      </div>
    </div>
  );
}

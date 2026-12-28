"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

const MATH_GLYPHS = [
  "∑",
  "∫",
  "λ",
  "√",
  "π",
  "∆",
  "µ",
  "θ",
  "0",
  "1",
  "{",
  "}",
  "<",
  ">",
  "╱",
  "≈",
  "±",
  "∇",
  "∈",
  "⊕",
  "α",
  "β",
  "γ",
  "∞",
] as const;

const CHAR_VARIANTS = {
  hidden: {
    opacity: 0,
    y: 10,
    scale: 1.04,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.32,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

interface TextRevealProps {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "div" | "span";
  delay?: number;
  enableScramble?: boolean;
  inline?: boolean;
}

export default function TextReveal({
  text,
  className = "",
  as: Component = "h2",
  delay = 0,
  enableScramble = true,
  inline = false,
}: TextRevealProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-10% 0px" });
  const prefersReducedMotion = useReducedMotion();
  const shouldScramble = enableScramble && !prefersReducedMotion;

  const wordData = useMemo(() => {
    const splitWords = text.split(" ");
    return splitWords.map((word, i) => {
      const startIndex = splitWords.slice(0, i).reduce((acc, w) => acc + w.length + 1, 0);
      return { word, startIndex };
    });
  }, [text]);

  const chars = useMemo(() => text.split(""), [text]);
  const [glyphOverrides, setGlyphOverrides] = useState<Record<number, string>>({});

  // Single shared requestAnimationFrame ticker for all characters (replaces N timers)
  useEffect(() => {
    if (!isInView || !shouldScramble || chars.length === 0) {
      return;
    }

    const startTime = performance.now();
    const baseDelayMs = delay * 1000;
    const stepMs = 30;
    let lastTick = 0;
    let rafId = 0;

    const charSchedules = chars.map((ch, index) => {
      if (ch.trim() === "") return null;
      const offsetMs = ((index * 41 + 17) % 21) * 16;
      const maxSteps = 3 + (index % 4);
      const startAt = baseDelayMs + offsetMs;
      const endAt = startAt + maxSteps * stepMs;
      return { index, startAt, endAt };
    });

    const tick = (now: number) => {
      if (now - lastTick >= stepMs) {
        lastTick = now;
        const elapsed = now - startTime;
        const nextOverrides: Record<number, string> = {};
        let anyPending = false;

        for (const sched of charSchedules) {
          if (!sched) continue;
          if (elapsed < sched.startAt) {
            anyPending = true;
          } else if (elapsed < sched.endAt) {
            anyPending = true;
            const stepSeed = Math.floor((elapsed - sched.startAt) / stepMs);
            const glyphIdx =
              (sched.index * 7 + stepSeed * 13) % MATH_GLYPHS.length;
            nextOverrides[sched.index] = MATH_GLYPHS[glyphIdx];
          }
        }

        setGlyphOverrides(nextOverrides);
        if (!anyPending) return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [chars, delay, isInView, shouldScramble]);

  const containerVariants = useMemo(
    () => ({
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: {
          staggerChildren: prefersReducedMotion ? 0 : 0.01,
          delayChildren: prefersReducedMotion ? 0 : delay,
        },
      },
    }),
    [delay, prefersReducedMotion]
  );

  return (
    <Component
      ref={ref as unknown as React.Ref<HTMLHeadingElement>}
      className={`text-reveal ${className}`}
    >
      <motion.span
        variants={containerVariants}
        initial={prefersReducedMotion ? "visible" : "hidden"}
        animate={isInView || prefersReducedMotion ? "visible" : "hidden"}
        className={inline ? "inline" : "inline-block"}
      >
        {wordData.map(({ word, startIndex }, wordIndex) => {
          const wordChars = word.split("");

          return (
            <span key={wordIndex} className="inline-block whitespace-nowrap mr-[0.3em]">
              {wordChars.map((char, charIndex) => {
                const charIdx = startIndex + charIndex;
                const activeGlyph = shouldScramble ? glyphOverrides[charIdx] : undefined;
                const isScrambling = Boolean(activeGlyph);

                return (
                  <motion.span
                    key={charIndex}
                    variants={CHAR_VARIANTS}
                    className="relative inline-block"
                  >
                    <span className={isScrambling ? "opacity-0" : undefined}>
                      {char}
                    </span>
                    {isScrambling && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 flex items-center justify-center text-[#0e76ff] font-mono font-bold pointer-events-none select-none overflow-visible"
                      >
                        {activeGlyph}
                      </span>
                    )}
                  </motion.span>
                );
              })}
            </span>
          );
        })}
      </motion.span>
    </Component>
  );
}

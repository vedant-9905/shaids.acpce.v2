"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, MotionValue, useReducedMotion } from "framer-motion";

interface RandomSplitTextProps {
  text: string;
  className?: string;
  baseOpacity?: number;
  staggerDuration?: number;
  charDuration?: number;
  initialDelay?: number;
  triggerOnView?: boolean;
  scrollYProgress?: MotionValue<number>;
  triggerThreshold?: number;
}

const ANIMATION_TARGET = { opacity: 1, y: 0 };
const EASE_CURVE = [0.25, 0.1, 0.25, 1] as const;

export default function RandomSplitText({
  text,
  className = "",
  baseOpacity = 0.15,
  staggerDuration = 0.045,
  charDuration = 0.35,
  initialDelay = 0.1,
  triggerOnView = false,
  scrollYProgress,
  triggerThreshold = 0.06,
}: RandomSplitTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const characters = useMemo(() => text.split(""), [text]);
  const [isTriggered, setIsTriggered] = useState(!scrollYProgress && !triggerOnView);

  useEffect(() => {
    if (!scrollYProgress || prefersReducedMotion) return;
    const unsubscribe = scrollYProgress.on("change", (latest) => {
      if (latest >= triggerThreshold) {
        setIsTriggered((prev) => (prev ? prev : true));
      } else if (latest < 0.02) {
        setIsTriggered((prev) => (prev ? false : prev));
      }
    });
    return () => unsubscribe();
  }, [scrollYProgress, triggerThreshold, prefersReducedMotion]);

  // Generate a deterministic randomized order per string render
  const randomizedIndices = useMemo(() => {
    let seed = 0;
    for (let i = 0; i < text.length; i++) {
      seed = (seed * 31 + text.charCodeAt(i)) >>> 0;
    }
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const indices = characters.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const orderMap = new Array<number>(characters.length);
    indices.forEach((originalIdx, rank) => {
      orderMap[originalIdx] = rank;
    });
    return orderMap;
  }, [characters, text]);

  const initialTarget = useMemo(
    () => ({ opacity: baseOpacity, y: 2 }),
    [baseOpacity]
  );

  if (prefersReducedMotion) {
    return <span className={`inline-block ${className}`}>{text}</span>;
  }

  return (
    <span className={`inline-block ${className}`}>
      {characters.map((char, idx) => {
        const randomRank = randomizedIndices[idx];
        const delay = initialDelay + randomRank * staggerDuration;

        return (
          <motion.span
            key={idx}
            initial={initialTarget}
            animate={
              scrollYProgress
                ? isTriggered
                  ? ANIMATION_TARGET
                  : initialTarget
                : triggerOnView
                  ? undefined
                  : ANIMATION_TARGET
            }
            whileInView={!scrollYProgress && triggerOnView ? ANIMATION_TARGET : undefined}
            viewport={
              !scrollYProgress && triggerOnView
                ? { once: false, margin: "-5% 0px -5% 0px" }
                : undefined
            }
            transition={{
              duration: charDuration,
              delay: isTriggered || (!scrollYProgress && !triggerOnView) ? delay : 0,
              ease: EASE_CURVE,
            }}
            className="inline-block transform-gpu will-change-transform"
          >
            {char === " " ? "\u00A0" : char}
          </motion.span>
        );
      })}
    </span>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  durationMs?: number;
  className?: string;
}

/**
 * Smooth ease-out viewport-triggered counter.
 * Renders the real target value during SSR (SEO-safe) and counts up once scrolled into view.
 */
export default function AnimatedCounter({
  value,
  suffix = "",
  durationMs = 1300,
  className = "",
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: "some" });
  const prefersReducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!isInView || prefersReducedMotion || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      // Cubic ease-out for crisp landing
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(value * eased));

      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setDisplay(value);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [durationMs, isInView, prefersReducedMotion, value]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {display}
      {suffix}
    </span>
  );
}

"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

export default function FooterShowcase() {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.2,
  });

  const revealY = useTransform(smoothProgress, [0, 0.72], ["70%", "0%"]);
  const revealOpacity = useTransform(smoothProgress, [0, 0.3, 0.72], [0.15, 0.8, 1]);

  return (
    <div
      ref={containerRef}
      className="relative w-full pt-3 sm:pt-4 md:pt-5 pb-0 overflow-hidden"
    >
      {/* Continuing 3-Column Dotted Blueprint Grid Lines */}
      <div className="pointer-events-none absolute inset-0 z-0 px-4 md:px-7" aria-hidden="true">
        <div className="grid grid-cols-1 md:grid-cols-3 h-full">
          <div className="md:border-r border-dotted border-white/[0.12]" />
          <div className="hidden md:block md:border-r border-dotted border-white/[0.12]" />
          <div className="hidden md:block" />
        </div>
      </div>

      {/* Monumental Edge-to-Edge SHAIDS Wordmark (Reveals Smoothly Up From Below on Scroll) */}
      <div className="relative z-10 w-full px-3 sm:px-5 md:px-7 overflow-hidden">
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : {
                  y: revealY,
                  opacity: revealOpacity,
                  willChange: "transform, opacity",
                }
          }
        >
          <svg
            viewBox="0 0 1200 184"
            className="w-full h-auto block select-none overflow-hidden"
            role="img"
            aria-label="SHAIDS"
          >
            <defs>
              <linearGradient id="shaids-glass-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f8fbff" stopOpacity="0.94" />
                <stop offset="32%" stopColor="#dbeafe" stopOpacity="0.72" />
                <stop offset="64%" stopColor="#9ec5ff" stopOpacity="0.32" />
                <stop offset="88%" stopColor="#4c84d6" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#071a3d" stopOpacity="0" />
              </linearGradient>
            </defs>

            <text
              x="600"
              y="206"
              textAnchor="middle"
              fill="url(#shaids-glass-fill)"
              fontFamily="var(--font-archivo), sans-serif"
              fontWeight="600"
              fontSize="272"
              letterSpacing="2"
            >
              SHAIDS
            </text>
          </svg>
        </motion.div>
      </div>

      {/* Subtle Bottom Edge Frosted Veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-9 sm:h-11 md:h-12"
        style={{
          backdropFilter: "blur(5px)",
          WebkitBackdropFilter: "blur(5px)",
          background:
            "linear-gradient(to top, rgba(2, 10, 26, 0.16) 0%, rgba(2, 10, 26, 0) 100%)",
          maskImage:
            "linear-gradient(to top, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.35) 50%, rgba(0, 0, 0, 0) 100%)",
          WebkitMaskImage:
            "linear-gradient(to top, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.35) 50%, rgba(0, 0, 0, 0) 100%)",
        }}
      />
    </div>
  );
}

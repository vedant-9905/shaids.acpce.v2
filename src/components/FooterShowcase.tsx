"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

const LETTERS = ["S", "H", "A", "I", "D", "S"] as const;

interface LetterMetrics {
  x: number;
  width: number;
  boxX: number;
  boxY: number;
  boxW: number;
  boxH: number;
  labelW: number;
  labelH: number;
}

const FONT_SIZE = 272;
const BASELINE_Y = 232;
const LETTER_GAP = 14;
const VIEWBOX_WIDTH = 1200;
const VIEWBOX_HEIGHT = 248;

/* Deterministic optical fallback metrics before font measurement resolves */
const FALLBACK_ADVANCES = [174, 196, 188, 78, 196, 174] as const;

function buildFallbackMetrics(): LetterMetrics[] {
  const totalWidth =
    FALLBACK_ADVANCES.reduce((acc, w) => acc + w, 0) +
    LETTER_GAP * (LETTERS.length - 1);
  let cursor = (VIEWBOX_WIDTH - totalWidth) / 2;

  return LETTERS.map((_, idx) => {
    const w = FALLBACK_ADVANCES[idx];
    const x = cursor + w / 2;
    cursor += w + LETTER_GAP;
    return {
      x,
      width: w,
      boxX: x - w / 2 - 4,
      boxY: 36,
      boxW: w + 8,
      boxH: 198,
      labelW: Math.round(w),
      labelH: 198,
    };
  });
}

const INITIAL_METRICS = buildFallbackMetrics();

export default function FooterShowcase() {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const textRefs = useRef<(SVGTextElement | null)[]>([]);

  const [metrics, setMetrics] = useState<LetterMetrics[]>(INITIAL_METRICS);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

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

  const measureGlyphs = useCallback(() => {
    const nodes = textRefs.current;
    if (nodes.some((n) => !n)) return;

    const rawWidths = nodes.map((node) => {
      try {
        const bbox = node!.getBBox();
        return bbox.width > 1 ? bbox.width : node!.getComputedTextLength();
      } catch {
        return node!.getComputedTextLength();
      }
    });

    if (rawWidths.some((w) => !w || Number.isNaN(w))) return;

    const totalWidth =
      rawWidths.reduce((acc, w) => acc + w, 0) +
      LETTER_GAP * (LETTERS.length - 1);
    let cursor = (VIEWBOX_WIDTH - totalWidth) / 2;

    const computed: LetterMetrics[] = nodes.map((node, idx) => {
      const w = rawWidths[idx];
      const centerX = cursor + w / 2;
      cursor += w + LETTER_GAP;

      let topY = 38;
      let glyphH = 194;
      try {
        const bbox = node!.getBBox();
        if (bbox.height > 1) {
          topY = bbox.y;
          glyphH = bbox.height;
        }
      } catch {
        // Fallback constants already set above
      }

      const padX = 5;
      const padY = 4;

      return {
        x: centerX,
        width: w,
        boxX: centerX - w / 2 - padX,
        boxY: topY - padY,
        boxW: w + padX * 2,
        boxH: glyphH + padY * 2,
        labelW: Math.round(w),
        labelH: Math.round(glyphH),
      };
    });

    setMetrics(computed);
  }, []);

  useEffect(() => {
    measureGlyphs();

    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) measureGlyphs();
      });
    }

    const onResize = () => measureGlyphs();
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
    };
  }, [measureGlyphs]);

  const activeMetric = activeIndex !== null ? metrics[activeIndex] : null;
  const activeLetter = activeIndex !== null ? LETTERS[activeIndex] : null;

  const handleClear = useCallback(() => setActiveIndex(null), []);

  return (
    <div
      ref={containerRef}
      className="relative w-full pt-3 sm:pt-4 md:pt-5 pb-0 overflow-hidden"
    >
      {/* Continuing 3-Column Dotted Blueprint Grid Lines */}
      <div
        className="pointer-events-none absolute inset-0 z-0 px-4 md:px-7"
        aria-hidden="true"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 h-full">
          <div className="md:border-r border-dotted border-white/[0.12]" />
          <div className="hidden md:block md:border-r border-dotted border-white/[0.12]" />
          <div className="hidden md:block" />
        </div>
      </div>

      {/* Monumental Edge-to-Edge Interactive Tech Text SHAIDS Wordmark */}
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
          onPointerLeave={handleClear}
        >
          <svg
            viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
            className="w-full h-auto block select-none overflow-visible"
            role="img"
            aria-label="SHAIDS interactive vector wordmark"
          >
            <defs>
              <linearGradient id="shaids-glass-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f8fbff" stopOpacity="0.94" />
                <stop offset="32%" stopColor="#dbeafe" stopOpacity="0.72" />
                <stop offset="64%" stopColor="#9ec5ff" stopOpacity="0.32" />
                <stop offset="88%" stopColor="#4c84d6" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#071a3d" stopOpacity="0" />
              </linearGradient>

              <linearGradient id="shaids-stroke-fade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
                <stop offset="72%" stopColor="#bfdbfe" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#60a5fa" stopOpacity="0.28" />
              </linearGradient>
            </defs>

            {/* Individual Interactive Letters */}
            {LETTERS.map((letter, idx) => {
              const m = metrics[idx];
              const isActive = activeIndex === idx;

              return (
                <g
                  key={`${letter}-${idx}`}
                  onPointerEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onBlur={handleClear}
                  onClick={() =>
                    setActiveIndex((prev) => (prev === idx ? null : idx))
                  }
                  tabIndex={0}
                  role="presentation"
                  className="cursor-crosshair outline-none"
                >
                  {/* Generous invisible hit box for seamless hover sweep */}
                  <rect
                    x={m.boxX - 4}
                    y={0}
                    width={m.boxW + 8}
                    height={VIEWBOX_HEIGHT}
                    fill="transparent"
                  />

                  <text
                    ref={(el) => {
                      textRefs.current[idx] = el;
                    }}
                    x={m.x}
                    y={BASELINE_Y}
                    textAnchor="middle"
                    fill={isActive ? "rgba(255,255,255,0.03)" : "url(#shaids-glass-fill)"}
                    stroke={isActive ? "url(#shaids-stroke-fade)" : "none"}
                    strokeWidth={isActive ? 2.4 : 0}
                    strokeDasharray={isActive ? "10 7" : undefined}
                    strokeLinejoin="round"
                    fontFamily="var(--font-archivo), sans-serif"
                    fontWeight="600"
                    fontSize={FONT_SIZE}
                    className={
                      isActive
                        ? "tech-text-dash transition-[fill] duration-200"
                        : "transition-[fill] duration-250"
                    }
                  >
                    {letter}
                  </text>
                </g>
              );
            })}

            {/* Vector Inspector Bounding Box, Handles, Telemetry & Floating Nodes */}
            {activeMetric && activeLetter && (
              <g pointerEvents="none" aria-hidden="true">
                {/* CAD Dimension Readout Above Top-Left Corner */}
                <text
                  x={activeMetric.boxX}
                  y={Math.max(16, activeMetric.boxY - 12)}
                  fill="rgba(224, 242, 254, 0.9)"
                  fontFamily="var(--font-archivo-narrow), monospace"
                  fontSize="16"
                  fontWeight="500"
                  letterSpacing="1.6"
                >
                  {activeLetter.toLowerCase()}
                  {"   "}
                  {activeMetric.labelW} × {activeMetric.labelH}
                </text>

                {/* Crisp White Selection Rectangle */}
                <rect
                  x={activeMetric.boxX}
                  y={activeMetric.boxY}
                  width={activeMetric.boxW}
                  height={activeMetric.boxH}
                  fill="none"
                  stroke="rgba(248, 251, 255, 0.88)"
                  strokeWidth="1.5"
                />

                {/* 4 Corner Handles + 4 Midpoint Anchor Handles */}
                {[
                  [activeMetric.boxX, activeMetric.boxY],
                  [activeMetric.boxX + activeMetric.boxW / 2, activeMetric.boxY],
                  [activeMetric.boxX + activeMetric.boxW, activeMetric.boxY],
                  [
                    activeMetric.boxX + activeMetric.boxW,
                    activeMetric.boxY + activeMetric.boxH / 2,
                  ],
                  [
                    activeMetric.boxX + activeMetric.boxW,
                    activeMetric.boxY + activeMetric.boxH,
                  ],
                  [
                    activeMetric.boxX + activeMetric.boxW / 2,
                    activeMetric.boxY + activeMetric.boxH,
                  ],
                  [activeMetric.boxX, activeMetric.boxY + activeMetric.boxH],
                  [activeMetric.boxX, activeMetric.boxY + activeMetric.boxH / 2],
                ].map(([hx, hy], handleIdx) => (
                  <rect
                    key={handleIdx}
                    x={hx - 4}
                    y={hy - 4}
                    width={8}
                    height={8}
                    fill={handleIdx % 2 === 0 ? "#f8fbff" : "#0e76ff"}
                    stroke="#041226"
                    strokeWidth="1"
                  />
                ))}

                {/* Floating Vector Node Accents Inspired by Tech Text */}
                <g className="tech-text-float-a">
                  <rect
                    x={activeMetric.boxX + activeMetric.boxW - 22}
                    y={Math.min(
                      VIEWBOX_HEIGHT - 22,
                      activeMetric.boxY + activeMetric.boxH - 22
                    )}
                    width={14}
                    height={14}
                    fill="#041226"
                    stroke="rgba(248, 251, 255, 0.8)"
                    strokeWidth="1.2"
                  />
                  <rect
                    x={activeMetric.boxX + activeMetric.boxW - 17}
                    y={Math.min(
                      VIEWBOX_HEIGHT - 17,
                      activeMetric.boxY + activeMetric.boxH - 17
                    )}
                    width={4}
                    height={4}
                    fill="#0e76ff"
                  />
                </g>

                <g className="tech-text-float-b">
                  <rect
                    x={activeMetric.boxX + 18}
                    y={Math.min(
                      VIEWBOX_HEIGHT - 14,
                      activeMetric.boxY + activeMetric.boxH - 16
                    )}
                    width={10}
                    height={10}
                    fill="none"
                    stroke="rgba(191, 219, 254, 0.72)"
                    strokeWidth="1.2"
                  />
                  <rect
                    x={activeMetric.boxX + activeMetric.boxW * 0.42}
                    y={Math.min(
                      VIEWBOX_HEIGHT - 12,
                      activeMetric.boxY + activeMetric.boxH - 12
                    )}
                    width={9}
                    height={9}
                    fill="none"
                    stroke="rgba(248, 251, 255, 0.6)"
                    strokeWidth="1.1"
                  />
                </g>

                {/* Tiny Detached Outer Anchor Dot */}
                <rect
                  x={activeMetric.boxX + activeMetric.boxW * 0.28}
                  y={Math.max(6, activeMetric.boxY - 6)}
                  width={5}
                  height={5}
                  fill="none"
                  stroke="rgba(248, 251, 255, 0.65)"
                  strokeWidth="1"
                />
              </g>
            )}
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

"use client";

import { memo, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useContent } from "@/context/content-context";
import { DEFAULT_HERO_CAROUSEL, parseHeroCarousel } from "@/lib/content-types";
import { sanitizeSafeUrl } from "@/lib/utils";

export default memo(function HeroImageCarousel({
  className = "h-[307px] -mt-[55px] -mb-[60px]",
}: {
  className?: string;
}) {
  const { homeConfig } = useContent();
  const [currentIndex, setCurrentIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  const activeSlides = useMemo(() => {
    const parsed = parseHeroCarousel(homeConfig?.about_text);
    const visible = parsed.filter((s) => s.active !== false);
    return visible.length > 0 ? visible : DEFAULT_HERO_CAROUSEL;
  }, [homeConfig?.about_text]);

  useEffect(() => {
    if (prefersReducedMotion || activeSlides.length <= 1) return;

    const timer = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") {
        return;
      }
      setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [prefersReducedMotion, activeSlides.length]);

  const currentSlide = activeSlides[currentIndex % activeSlides.length];
  const safeImageUrl = sanitizeSafeUrl(currentSlide.image_url);

  return (
    <div
      className={`relative w-full p-0 flex flex-col justify-between border border-dashed border-white/25 bg-[#031126]/60 backdrop-blur-md overflow-hidden group select-none ${className}`}
    >
      {/* Dashed Background Grid Effect */}
      <div className="absolute inset-0 pointer-events-none opacity-20 bg-[linear-gradient(to_right,rgba(255,255,255,0.15)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.15)_1px,transparent_1px)] bg-[size:16px_16px]" />

      {/* Morphing Slide Container (Compositor-only opacity + scale) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide.id}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.02 }}
          transition={{ duration: prefersReducedMotion ? 0.15 : 0.5, ease: [0.22, 1, 0.36, 1] }}
          className={`absolute inset-0 p-5 flex flex-col justify-between ${
            safeImageUrl ? "bg-[#031126]" : `bg-gradient-to-br ${currentSlide.gradient}`
          } transform-gpu will-change-transform`}
        >
          {safeImageUrl && (
            <>
              <Image
                src={safeImageUrl}
                alt={currentSlide.title || currentSlide.tag}
                fill
                sizes="(max-width: 1023px) 100vw, 32vw"
                unoptimized={safeImageUrl.startsWith("data:")}
                className="object-cover object-center z-0"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[1]"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(2,10,26,0.58) 0%, rgba(2,10,26,0.16) 44%, rgba(2,10,26,0.86) 100%)",
                }}
              />
            </>
          )}

          {/* Top Metadata Row */}
          <div className="flex items-center justify-between z-10">
            <span className="text-[10px] font-mono tracking-[1.2px] text-white/90 font-semibold px-2 py-0.5 bg-black/45 backdrop-blur-sm border border-white/15 rounded-none uppercase">
              {currentSlide.tag}
            </span>
            <div className="flex items-center gap-1.5">
              <span
                className={`w-1.5 h-1.5 rounded-full ${prefersReducedMotion ? "" : "animate-pulse"}`}
                style={{ backgroundColor: currentSlide.accentColor }}
              />
              <span className="text-[10px] font-mono text-white/80 tracking-wider">LIVE</span>
            </div>
          </div>

          {/* Slide Title & Subtitle (Bottom-aligned when photo is set, centered on graphic fallback) */}
          <div className={`z-10 py-1 ${safeImageUrl ? "mt-auto" : "my-auto"}`}>
            {currentSlide.title && (
              <div className="text-lg md:text-xl font-bold tracking-tight text-white font-sans drop-shadow-sm">
                {currentSlide.title}
              </div>
            )}
            {currentSlide.subtitle && (
              <div className="text-xs font-mono text-white/85 mt-1 tracking-wide flex items-center gap-2">
                <span
                  className="w-1 h-3 inline-block shrink-0"
                  style={{ backgroundColor: currentSlide.accentColor }}
                />
                <span>{currentSlide.subtitle}</span>
              </div>
            )}
          </div>

          {/* Morphing Wave SVG Motif (only shown when no uploaded photo) */}
          {!safeImageUrl && (
            <div className="absolute right-3 bottom-3 opacity-25 pointer-events-none z-0">
              <svg width="120" height="60" viewBox="0 0 120 60" fill="none" aria-hidden="true">
                <path
                  d="M0 45 Q30 15 60 30 T120 15"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-white"
                />
                <path
                  d="M0 55 Q30 25 60 40 T120 25"
                  stroke={currentSlide.accentColor}
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
              </svg>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
});

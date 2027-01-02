"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface KineticGalleryCarouselProps {
  images: string[];
  title: string;
  accentColor?: string;
  cardBgClass?: string;
  size?: "default" | "compact";
  activeIndex?: number;
  onIndexChange?: (index: number) => void;
  onImageClick?: (index: number) => void;
  className?: string;
}

const SLIDE_SPRING = {
  type: "spring" as const,
  stiffness: 245,
  damping: 27,
  mass: 0.92,
};

const ECHO_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function KineticGalleryCarousel({
  images,
  title,
  accentColor = "#0e76ff",
  cardBgClass = "bg-white/10",
  size = "default",
  activeIndex,
  onIndexChange,
  onImageClick,
  className = "",
}: KineticGalleryCarouselProps) {
  const validImages = images.filter(Boolean);
  const count = validImages.length;
  const prefersReducedMotion = useReducedMotion();

  const [virtualIndex, setVirtualIndex] = useState(activeIndex ?? 0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [pulseKey, setPulseKey] = useState(0);
  const [isCenterHovered, setIsCenterHovered] = useState(false);
  const [prevExternalIndex, setPrevExternalIndex] = useState(activeIndex);

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);

  const safeIndex = count > 0 ? ((virtualIndex % count) + count) % count : 0;

  // Adjust internal virtual slot during render when parent changes activeIndex externally (e.g. thumbnail click)
  if (activeIndex !== undefined && count > 0 && activeIndex !== prevExternalIndex) {
    setPrevExternalIndex(activeIndex);
    const currentMod = ((virtualIndex % count) + count) % count;
    const targetMod = ((activeIndex % count) + count) % count;
    if (currentMod !== targetMod) {
      let delta = targetMod - currentMod;
      if (delta > count / 2) delta -= count;
      if (delta < -count / 2) delta += count;
      setDirection(delta >= 0 ? 1 : -1);
      setVirtualIndex(virtualIndex + delta);
      setPulseKey(pulseKey + 1);
    }
  }

  const stepTo = useCallback(
    (delta: number) => {
      if (count <= 1 || delta === 0) return;
      const dir: 1 | -1 = delta > 0 ? 1 : -1;
      const nextVirtual = virtualIndex + delta;
      const nextMod = ((nextVirtual % count) + count) % count;
      setDirection(dir);
      setVirtualIndex(nextVirtual);
      setPulseKey((k) => k + 1);
      if (activeIndex !== undefined) {
        setPrevExternalIndex(nextMod);
      }
      onIndexChange?.(nextMod);
    },
    [activeIndex, count, onIndexChange, virtualIndex]
  );

  if (count === 0) return null;

  const isCompact = size === "compact";
  const cardWidthClass = isCompact
    ? "w-[80%] sm:w-[70%]"
    : "w-[78%] sm:w-[64%] lg:w-[58%]";
  const aspectClass = isCompact ? "aspect-[16/10]" : "aspect-[4/3]";
  const stepPercent = isCompact ? 105 : 106;

  // Single photo view (no carousel controls needed)
  if (count === 1) {
    return (
      <div className={`w-full ${className}`}>
        <button
          type="button"
          onClick={() => onImageClick?.(0)}
          className={`relative block w-full max-w-3xl mx-auto ${aspectClass} rounded-xl overflow-hidden ${cardBgClass} cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80`}
          aria-label={`View ${title} photo 1`}
        >
          <Image
            src={validImages[0]}
            alt={`${title} 1`}
            fill
            sizes={isCompact ? "520px" : "(max-width: 1024px) 92vw, 60vw"}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            unoptimized={validImages[0].startsWith("data:")}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] z-10"
            style={{ backgroundColor: accentColor }}
          />
        </button>
      </div>
    );
  }

  const slotOffsets = [-2, -1, 0, 1, 2];

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={`${title} gallery`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          stepTo(1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          stepTo(-1);
        }
      }}
      className={`w-full select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-xl ${className}`}
    >
      {/* 3-Card Kinetic Stage */}
      <div
        className="relative w-full overflow-hidden py-3 touch-pan-y"
        onPointerDown={(e) => {
          swipeStartRef.current = { x: e.clientX, y: e.clientY };
          didSwipeRef.current = false;
        }}
        onPointerUp={(e) => {
          if (!swipeStartRef.current) return;
          const dx = e.clientX - swipeStartRef.current.x;
          const dy = e.clientY - swipeStartRef.current.y;
          swipeStartRef.current = null;
          if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            didSwipeRef.current = true;
            stepTo(dx < 0 ? 1 : -1);
          }
        }}
        onPointerCancel={() => {
          swipeStartRef.current = null;
        }}
      >
        {/* Intrinsic height spacer matching the centered card */}
        <div
          aria-hidden="true"
          className={`${cardWidthClass} mx-auto ${aspectClass} invisible pointer-events-none`}
        />

        {slotOffsets.map((offset) => {
          const v = virtualIndex + offset;
          const imgIdx = ((v % count) + count) % count;
          const src = validImages[imgIdx];
          const isCenter = offset === 0;
          const isAdjacent = Math.abs(offset) === 1;
          const isSpotlightDim = !isCenter && isCenterHovered && !prefersReducedMotion;

          const targetScale = isCenter
            ? isCenterHovered && !prefersReducedMotion
              ? 1.025
              : 1
            : isAdjacent
              ? 0.92
              : 0.86;

          const targetOpacity = isCenter
            ? 1
            : isAdjacent
              ? isSpotlightDim
                ? 0.34
                : 0.72
              : 0;

          return (
            <motion.div
              key={v}
              initial={
                prefersReducedMotion
                  ? false
                  : {
                      x: `${(offset + direction) * stepPercent}%`,
                      scale: targetScale,
                      opacity: Math.abs(offset) <= 1 ? targetOpacity : 0,
                    }
              }
              animate={{
                x: `${offset * stepPercent}%`,
                scale: targetScale,
                opacity: targetOpacity,
              }}
              transition={prefersReducedMotion ? { duration: 0.15 } : SLIDE_SPRING}
              style={{
                zIndex: isCenter ? 20 : isAdjacent ? 10 : 1,
                filter: isSpotlightDim ? "blur(5px)" : "blur(0px)",
              }}
              className={`absolute top-3 left-0 right-0 mx-auto ${cardWidthClass} ${aspectClass} transition-[filter] duration-300`}
            >
              {/* Layered translucent echo sheets trailing behind moving card edges */}
              {!prefersReducedMotion && pulseKey > 0 && (isCenter || isAdjacent) && (
                <>
                  <motion.span
                    key={`echo-a-${v}-${pulseKey}`}
                    aria-hidden="true"
                    initial={{
                      x: direction * (isCompact ? 34 : 58),
                      scale: 0.97,
                      opacity: isCenter ? 0.34 : 0.18,
                    }}
                    animate={{ x: 0, scale: 1, opacity: 0 }}
                    transition={{ duration: 0.56, ease: ECHO_EASE }}
                    className="pointer-events-none absolute inset-0 rounded-xl bg-white/[0.16] border border-white/[0.26] backdrop-blur-[6px]"
                  />
                  <motion.span
                    key={`echo-b-${v}-${pulseKey}`}
                    aria-hidden="true"
                    initial={{
                      x: direction * (isCompact ? 18 : 30),
                      scale: 0.985,
                      opacity: isCenter ? 0.44 : 0.24,
                    }}
                    animate={{ x: 0, scale: 1, opacity: 0 }}
                    transition={{ duration: 0.42, ease: ECHO_EASE }}
                    className="pointer-events-none absolute inset-0 rounded-xl bg-white/[0.12] border border-white/[0.22]"
                  />
                </>
              )}

              <button
                type="button"
                tabIndex={isCenter || isAdjacent ? 0 : -1}
                onMouseEnter={() => {
                  if (isCenter) setIsCenterHovered(true);
                }}
                onMouseLeave={() => {
                  if (isCenter) setIsCenterHovered(false);
                }}
                onFocus={() => {
                  if (isCenter) setIsCenterHovered(true);
                }}
                onBlur={() => {
                  if (isCenter) setIsCenterHovered(false);
                }}
                onClick={() => {
                  if (didSwipeRef.current) {
                    didSwipeRef.current = false;
                    return;
                  }
                  if (isCenter) {
                    onImageClick?.(imgIdx);
                  } else if (isAdjacent) {
                    stepTo(offset);
                  }
                }}
                aria-label={
                  isCenter
                    ? `Open full-screen photo ${imgIdx + 1} of ${count}`
                    : `Show photo ${imgIdx + 1} of ${count}`
                }
                className={`relative z-10 block w-full h-full rounded-xl overflow-hidden ${cardBgClass} cursor-pointer shadow-[0_18px_50px_-20px_rgba(0,0,0,0.65)] ring-1 ${
                  isCenter ? "ring-white/25" : "ring-white/10"
                } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white`}
              >
                <Image
                  src={src}
                  alt={`${title} ${imgIdx + 1}`}
                  fill
                  sizes={
                    isCompact
                      ? "(max-width: 640px) 80vw, 480px"
                      : "(max-width: 640px) 78vw, (max-width: 1024px) 62vw, 46vw"
                  }
                  className={`object-cover transition-[transform,filter] duration-500 ${
                    isCenter ? "scale-100 grayscale-0" : "grayscale-[35%] contrast-105"
                  }`}
                  unoptimized={src.startsWith("data:")}
                />
                {isCenter && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 left-0 w-[7px] h-[7px] z-20"
                    style={{ backgroundColor: accentColor }}
                  />
                )}
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Minimal Architectural Controls */}
      <div className="mt-4 flex items-center justify-between gap-4 px-1">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-white/80 tabular-nums shrink-0">
            {String(safeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1" role="tablist" aria-label="Select photo">
            {validImages.map((_, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={`dot-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Go to photo ${idx + 1}`}
                  onClick={() => {
                    if (idx === safeIndex) return;
                    let delta = idx - safeIndex;
                    if (delta > count / 2) delta -= count;
                    if (delta < -count / 2) delta += count;
                    stepTo(delta);
                  }}
                  className="h-1.5 rounded-full transition-[width,background-color] duration-300 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                  style={{
                    width: active ? 22 : 6,
                    backgroundColor: active ? accentColor : "rgba(255,255,255,0.28)",
                  }}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-[2px] shrink-0">
          <button
            type="button"
            onClick={() => stepTo(-1)}
            aria-label="Previous photo"
            className="w-[34px] h-[34px] bg-white/[0.12] hover:bg-white/[0.22] text-white transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => stepTo(1)}
            aria-label="Next photo"
            className="w-[34px] h-[34px] text-white transition-opacity hover:opacity-90 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            style={{ backgroundColor: accentColor }}
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

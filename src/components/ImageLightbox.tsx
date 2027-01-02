"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { useDialogBehavior } from "@/lib/use-dialog";

interface ImageLightboxProps {
  images: string[];
  initialIndex?: number;
  isOpen: boolean;
  onClose: () => void;
  title?: string;
}

export default function ImageLightbox({
  images,
  initialIndex = 0,
  isOpen,
  onClose,
  title = "Gallery Preview",
}: ImageLightboxProps) {
  const validImages = images.filter(Boolean);
  const safeInitial =
    validImages.length > 0
      ? ((initialIndex % validImages.length) + validImages.length) % validImages.length
      : 0;

  const [index, setIndex] = useState(safeInitial);
  const [zoom, setZoom] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  useDialogBehavior(isOpen && validImages.length > 0, onClose, containerRef);

  useEffect(() => {
    if (!isOpen || validImages.length === 0) return;

    const handleKeys = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setIndex((prev) => (prev + 1) % validImages.length);
        setZoom(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setIndex((prev) => (prev - 1 + validImages.length) % validImages.length);
        setZoom(1);
      } else if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        setZoom((prev) => Math.min(3, Number((prev + 0.3).toFixed(2))));
      } else if (event.key === "-") {
        event.preventDefault();
        setZoom((prev) => Math.max(0.6, Number((prev - 0.3).toFixed(2))));
      }
    };

    document.addEventListener("keydown", handleKeys);
    return () => document.removeEventListener("keydown", handleKeys);
  }, [isOpen, validImages.length]);

  if (!isOpen || validImages.length === 0 || typeof document === "undefined") return null;

  const currentIndex = ((index % validImages.length) + validImages.length) % validImages.length;
  const currentSrc = validImages[currentIndex];

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + validImages.length) % validImages.length);
    setZoom(1);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % validImages.length);
    setZoom(1);
  };

  return createPortal(
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabIndex={-1}
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[2100] bg-black/92 backdrop-blur-md flex flex-col justify-between pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:p-6"
    >
      {/* Top Toolbar */}
      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="font-mono text-xs text-[#a3a3a3] flex items-center gap-3">
          <span className="text-white font-bold tabular-nums">
            {currentIndex + 1} / {validImages.length}
          </span>
          <span className="hidden sm:inline truncate max-w-xs text-[#a3a3a3]">{title}</span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.3).toFixed(2))))}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center border border-[#262626] bg-[#080d1a] text-white hover:border-[#0e76ff] cursor-pointer"
            aria-label="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="px-2.5 min-h-[40px] border border-[#262626] bg-[#080d1a] text-white hover:border-[#0e76ff] min-w-[54px] cursor-pointer tabular-nums"
            aria-label="Reset zoom"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3, Number((z + 0.3).toFixed(2))))}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center border border-[#262626] bg-[#080d1a] text-white hover:border-[#0e76ff] cursor-pointer"
            aria-label="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center border border-[#262626] bg-[#080d1a] text-white hover:bg-[#0e76ff] hover:border-[#0e76ff] ml-1 sm:ml-2 cursor-pointer"
            aria-label="Close lightbox"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Viewport (supports native horizontal touch swipe when unzoomed) */}
      <div
        className="relative flex-1 flex items-center justify-center overflow-auto my-3 sm:my-4 touch-pan-y"
        onPointerDown={(e) => {
          if (zoom === 1 && validImages.length > 1) {
            swipeStartRef.current = { x: e.clientX, y: e.clientY };
          }
        }}
        onPointerUp={(e) => {
          if (!swipeStartRef.current) return;
          const dx = e.clientX - swipeStartRef.current.x;
          const dy = e.clientY - swipeStartRef.current.y;
          swipeStartRef.current = null;
          if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            if (dx < 0) handleNext();
            else handlePrev();
          }
        }}
        onPointerCancel={() => {
          swipeStartRef.current = null;
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {validImages.length > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            className="fixed left-[max(0.75rem,env(safe-area-inset-left))] md:left-8 top-1/2 -translate-y-1/2 z-20 min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#080d1a]/88 border border-white/15 text-white hover:bg-[#0e76ff] hover:border-[#0e76ff] cursor-pointer"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={currentSrc}
          alt={`${title} ${currentIndex + 1}`}
          style={{ transform: `scale(${zoom})` }}
          className="max-h-[70dvh] max-w-full object-contain transition-transform duration-200 select-none"
        />

        {validImages.length > 1 && (
          <button
            type="button"
            onClick={handleNext}
            className="fixed right-[max(0.75rem,env(safe-area-inset-right))] md:right-8 top-1/2 -translate-y-1/2 z-20 min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#080d1a]/88 border border-white/15 text-white hover:bg-[#0e76ff] hover:border-[#0e76ff] cursor-pointer"
            aria-label="Next image"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Thumbnail Strip */}
      {validImages.length > 1 && (
        <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {validImages.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => {
                setIndex(idx);
                setZoom(1);
              }}
              className={`relative w-16 h-11 shrink-0 border overflow-hidden cursor-pointer ${
                idx === currentIndex
                  ? "border-[#0e76ff] ring-1 ring-[#0e76ff]"
                  : "border-white/15 opacity-60 hover:opacity-100"
              }`}
              aria-label={`View image ${idx + 1}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body
  );
}

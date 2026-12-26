"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

export default function OverlayScrollbar() {
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const idleTimerRef = useRef<number | null>(null);
  const isScrollingRef = useRef(false);
  const draggingRef = useRef(false);
  const dragStartYRef = useRef(0);
  const dragStartScrollRef = useRef(0);

  const [isScrolling, setIsScrolling] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isScrollable, setIsScrollable] = useState(false);

  const syncMetrics = useCallback(() => {
    const trackEl = trackRef.current;
    const thumbEl = thumbRef.current;
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - window.innerHeight;

    if (maxScroll <= 4) {
      setIsScrollable((prev) => (prev ? false : prev));
      return;
    }
    setIsScrollable((prev) => (prev ? prev : true));

    if (!trackEl || !thumbEl) return;
    const trackH = trackEl.clientHeight;
    const ratio = window.innerHeight / doc.scrollHeight;
    const thumbH = Math.max(36, Math.round(trackH * ratio));
    const maxOffset = Math.max(0, trackH - thumbH);
    const progress = Math.min(1, Math.max(0, window.scrollY / (maxScroll || 1)));
    const y = Math.round(progress * maxOffset);

    thumbEl.style.height = `${thumbH}px`;
    thumbEl.style.transform = `translate3d(0, ${y}px, 0)`;
  }, []);

  useEffect(() => {
    let rafId = 0;

    const scheduleSync = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        syncMetrics();
      });
    };

    const handleScroll = () => {
      scheduleSync();
      if (!isScrollingRef.current) {
        isScrollingRef.current = true;
        setIsScrolling(true);
      }
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
      idleTimerRef.current = window.setTimeout(() => {
        if (!draggingRef.current) {
          isScrollingRef.current = false;
          setIsScrolling(false);
        }
      }, 900);
    };

    scheduleSync();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });

    const resizeObserver = new ResizeObserver(scheduleSync);
    resizeObserver.observe(document.documentElement);
    resizeObserver.observe(document.body);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", scheduleSync);
      resizeObserver.disconnect();
    };
  }, [syncMetrics]);

  const handleTrackPointerDown = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const trackEl = trackRef.current;
    const thumbEl = thumbRef.current;
    if (!trackEl || !thumbEl) return;

    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const trackRect = trackEl.getBoundingClientRect();
    const thumbRect = thumbEl.getBoundingClientRect();

    // Clicking on thumb initiates drag; clicking elsewhere on track jumps smoothly
    if (e.clientY >= thumbRect.top && e.clientY <= thumbRect.bottom) {
      draggingRef.current = true;
      dragStartYRef.current = e.clientY;
      dragStartScrollRef.current = window.scrollY;
      if (!isScrollingRef.current) {
        isScrollingRef.current = true;
        setIsScrolling(true);
      }
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }

    const clickRatio = Math.min(
      1,
      Math.max(0, (e.clientY - trackRect.top - thumbRect.height / 2) / Math.max(1, trackRect.height - thumbRect.height))
    );
    window.scrollTo({ top: clickRatio * maxScroll, behavior: "auto" });
  }, []);

  const handleTrackPointerMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const trackEl = trackRef.current;
    const thumbEl = thumbRef.current;
    if (!trackEl || !thumbEl) return;

    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const maxOffset = Math.max(1, trackEl.clientHeight - thumbEl.clientHeight);
    const deltaY = e.clientY - dragStartYRef.current;
    const nextScroll = Math.min(maxScroll, Math.max(0, dragStartScrollRef.current + (deltaY / maxOffset) * maxScroll));
    window.scrollTo({ top: nextScroll, behavior: "auto" });
  }, []);

  const handleTrackPointerUp = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    isScrollingRef.current = false;
    setIsScrolling(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }, []);

  const isActive = isScrolling || isHovered;

  return (
    <div
      aria-hidden="true"
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => {
        if (!draggingRef.current) setIsHovered(false);
      }}
      onPointerDown={handleTrackPointerDown}
      onPointerMove={handleTrackPointerMove}
      onPointerUp={handleTrackPointerUp}
      onPointerCancel={handleTrackPointerUp}
      className={`hidden sm:flex fixed top-2 bottom-2 right-1 z-[998] w-3 justify-end cursor-pointer select-none transition-opacity duration-300 ${
        isScrollable ? (isActive ? "opacity-100" : "opacity-35") : "opacity-0 pointer-events-none"
      }`}
    >
      <div
        ref={trackRef}
        className={`relative h-full rounded-full transition-[width,background-color] duration-200 ${
          isActive
            ? "w-[7px] bg-[#02040a]/75 backdrop-blur-sm ring-1 ring-white/10"
            : "w-[4px] bg-transparent"
        }`}
      >
        <div
          ref={thumbRef}
          className={`absolute top-0 left-0 w-full rounded-full transition-colors duration-200 will-change-transform ${
            isActive
              ? "bg-[#0e76ff] shadow-[0_0_8px_rgba(14,118,255,0.55)]"
              : "bg-[#0e76ff]/65"
          }`}
          style={{ height: "48px" }}
        />
      </div>
    </div>
  );
}

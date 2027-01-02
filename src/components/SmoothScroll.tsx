"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

export default function SmoothScroll({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const isFirstRouteRef = useRef(true);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    // Preserve native OS momentum scrolling on reduced-motion & touch devices
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    if (prefersReduced || isCoarsePointer) {
      return;
    }

    const lenis = new Lenis({
      duration: 0.85,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.21,
      touchMultiplier: 1.55,
    });
    lenisRef.current = lenis;

    let rafId: number | null = null;

    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    const startRaf = () => {
      if (rafId === null && document.visibilityState === "visible") {
        rafId = requestAnimationFrame(raf);
      }
    };

    const stopRaf = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        startRaf();
      } else {
        stopRaf();
      }
    };

    const handleScrollTopEvent = () => {
      lenis.scrollTo(0, { duration: 0.7 });
    };

    startRaf();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("shaids-scroll-top", handleScrollTopEvent);

    return () => {
      stopRaf();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("shaids-scroll-top", handleScrollTopEvent);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Reset both Lenis virtual scroll and native scroll cleanly to top on every route change
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isFirstRouteRef.current) {
      isFirstRouteRef.current = false;
      return;
    }

    const hash = window.location.hash;
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(target, { immediate: true });
        } else {
          target.scrollIntoView({ behavior: "auto" });
        }
        window.dispatchEvent(new Event("shaids-theme-change"));
        return;
      }
    }

    const resetToTop = () => {
      lenisRef.current?.scrollTo(0, { immediate: true, force: true });
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      window.dispatchEvent(new Event("shaids-theme-change"));
    };

    resetToTop();
    const rafId = window.requestAnimationFrame(resetToTop);
    return () => window.cancelAnimationFrame(rafId);
  }, [pathname]);

  return <>{children}</>;
}

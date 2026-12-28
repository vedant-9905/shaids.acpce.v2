"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import PageAtmosphericBackdrop from "@/components/PageAtmosphericBackdrop";
import CopyReveal from "@/components/CopyReveal";
import TextReveal from "@/components/TextReveal";

const ABOUT_TABS = [
  { label: "DEPARTMENT OVERVIEW", href: "/about/overview" },
  { label: "LEADERSHIP MESSAGES", href: "/about/messages" },
  { label: "ACHIEVEMENTS & TOPPERS", href: "/about/achievements" },
] as const;

const DOME_STOPS =
  "#000000 0%, #01040c 9%, #030a1a 16%, #051128 24%, #07193a 33%, #09214a 41%, #0b2a5d 49%, #0e387a 57%, #124898 65%, #1759b5 73%, #2068cc 80%, #3b82e0 86%, #74aaf0 91.5%, #b5d5fb 95.5%, rgba(247, 247, 245, 0) 100%";

export default function AboutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAchievementsRoute = pathname.startsWith("/about/achievements");
  const isOverviewRoute = pathname.startsWith("/about/overview") || pathname === "/about";
  const HeadingTag = isAchievementsRoute ? "p" : "h1";

  const shellRef = useRef<HTMLDivElement>(null);
  const [domeBounds, setDomeBounds] = useState<{ topH: number; bottomH: number } | null>(null);

  useEffect(() => {
    if (!isOverviewRoute) return;
    const shell = shellRef.current;
    if (!shell) return;

    const measure = () => {
      const band = shell.querySelector("[data-medallion-band]");
      if (!band) return;
      const shellRect = shell.getBoundingClientRect();
      const bandRect = band.getBoundingClientRect();
      const topH = Math.max(0, Math.round(bandRect.top - shellRect.top));
      const bottomH = Math.max(0, Math.round(shellRect.bottom - bandRect.bottom));
      setDomeBounds((prev) =>
        prev && prev.topH === topH && prev.bottomH === bottomH ? prev : { topH, bottomH }
      );
    };

    const rafId = window.requestAnimationFrame(measure);
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    observer?.observe(shell);
    window.addEventListener("resize", measure, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [isOverviewRoute]);

  return (
    <div
      ref={shellRef}
      className="relative w-full min-h-dvh overflow-x-clip bg-[#000000] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-0 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-7"
      data-theme="dark"
    >
      {isOverviewRoute ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#f7f7f5]"
        >
          {/* Top downward-facing half-radial dome softly overlapping into medallion band */}
          <div
            className="absolute inset-x-0 top-0"
            style={{
              height: domeBounds ? `${domeBounds.topH + 104}px` : "50%",
              backgroundImage: [
                "radial-gradient(ellipse 79% 44% at 50% 0%, #000000 0%, rgba(1, 4, 12, 0.88) 24%, rgba(3, 10, 26, 0.62) 48%, rgba(6, 20, 48, 0.34) 70%, rgba(8, 28, 66, 0.12) 86%, transparent 100%)",
                `radial-gradient(ellipse 96% 100% at 50% 0%, ${DOME_STOPS})`,
              ].join(", "),
            }}
          />

          {/* Bottom upward-facing half-radial dome softly overlapping into medallion band */}
          <div
            className="absolute inset-x-0 bottom-0"
            style={{
              height: domeBounds ? `${domeBounds.bottomH + 104}px` : "50%",
              backgroundImage: [
                "radial-gradient(ellipse 79% 44% at 50% 100%, #000000 0%, rgba(1, 4, 12, 0.88) 24%, rgba(3, 10, 26, 0.62) 48%, rgba(6, 20, 48, 0.34) 70%, rgba(8, 28, 66, 0.12) 86%, transparent 100%)",
                `radial-gradient(ellipse 96% 100% at 50% 100%, ${DOME_STOPS})`,
              ].join(", "),
            }}
          />
        </div>
      ) : (
        <PageAtmosphericBackdrop />
      )}

      <div className="relative z-10 w-full max-w-[1440px] mx-auto">
        {/* Standardized /staff Top Editorial Heading Band */}
        <header className="pb-12 md:pb-16 border-b border-dotted border-white/[0.16]">
          <HeadingTag className="font-sans font-normal tracking-[-0.04em] leading-[1.02] text-white text-[clamp(2.25rem,6.2vw,4.5rem)]">
            <TextReveal text="Department of" as="span" inline highlight={false} />{" "}
            <TextReveal
              text="Artificial Intelligence & Data Science"
              as="span"
              inline
              delay={0.18}
              textClassName="font-bold tracking-[-0.03em] text-white"
            />
          </HeadingTag>

          <CopyReveal delay={0.12} className="mt-4 text-[17px] md:text-[20px] text-[#eaf0f6]/90 max-w-3xl leading-[1.45]">
            Empowering students through academic excellence, innovation, and industry leadership.
          </CopyReveal>

          <CopyReveal as="div" delay={0.14}>
          {/* Joined rolling frosted tab strip matching Header, AcademicYearSelector, and FilterStrip */}
          <nav
            aria-label="About sections"
            className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-[2px] mt-8 max-w-full"
          >
            {ABOUT_TABS.map((tab) => {
              const active =
                tab.href === "/about/achievements"
                  ? isAchievementsRoute
                  : pathname === tab.href;

              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className="ui-button secondary allow-parent-hover shrink-0"
                >
                  <div
                    className={`content btn-secondary theme-dark ${
                      active ? "!text-white !bg-[rgba(238,238,240,0.18)]" : "!text-white/88"
                    }`}
                  >
                    <div className="btn-content">
                      <span className="flex items-center justify-center gap-1.5">
                        {active && (
                          <span
                            className="w-1.5 h-1.5 bg-[#0e76ff] rounded-[1px] inline-block shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span>{tab.label}</span>
                      </span>
                      <span className="flex items-center justify-center gap-1.5">
                        {active && (
                          <span
                            className="w-1.5 h-1.5 bg-[#0e76ff] rounded-[1px] inline-block shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span>{tab.label}</span>
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </nav>
          </CopyReveal>
        </header>

        {children}
      </div>
    </div>
  );
}

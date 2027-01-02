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

const TOP_DOME_STOPS =
  "#000000 0%, #01040c 10%, #030a1a 18%, #051128 27%, #07193a 36%, #09214a 45%, #0b2a5d 54%, #0e387a 62%, #124898 70%, #1654ad 77%, #1c62c2 83%, #2b73d5 87.5%, #65a2f0 92%, #b0d1fa 96%, rgba(247, 247, 245, 0) 100%";

const BOTTOM_DOME_STOPS =
  "#000000 0%, #01040c 10%, #030a1a 19%, #051128 29%, #07193a 39%, #09214a 49%, #0b2a5d 58%, #0e387a 67%, #124898 75%, #1654ad 82%, #1c62c2 88%, #2b73d5 91.5%, #65a2f0 94.5%, #b0d1fa 97.2%, rgba(247, 247, 245, 0) 100%";

export default function AboutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAchievementsRoute = pathname.startsWith("/about/achievements");
  const isAchievementsSubpage = pathname.startsWith("/about/achievements/");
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

    measure();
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
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          style={{
            background: domeBounds
              ? "#f7f7f5"
              : "linear-gradient(180deg, #000000 0%, #051128 32%, #09214a 68%, #0a234e 100%)",
          }}
        >
          {/* Top downward-facing half-radial dome (hidden until medallion band is measured to prevent 50%/50% white stripe flash) */}
          <div
            className="absolute inset-x-0 top-0"
            style={{
              height: domeBounds ? `${domeBounds.topH + 150}px` : "0px",
              opacity: domeBounds ? 1 : 0,
              backgroundImage: [
                "radial-gradient(ellipse 140% 48% at 50% 0%, #000000 0%, rgba(1, 4, 12, 0.88) 24%, rgba(3, 10, 26, 0.62) 48%, rgba(6, 20, 48, 0.34) 70%, rgba(8, 28, 66, 0.12) 86%, transparent 100%)",
                `radial-gradient(ellipse 220% 100% at 50% 0%, ${TOP_DOME_STOPS})`,
              ].join(", "),
            }}
          />

          {/* Bottom upward-facing half-radial dome */}
          <div
            className="absolute inset-x-0 bottom-0"
            style={{
              height: domeBounds ? `${domeBounds.bottomH + 150}px` : "0px",
              opacity: domeBounds ? 1 : 0,
              backgroundImage: [
                "radial-gradient(ellipse 140% 48% at 50% 100%, #000000 0%, rgba(1, 4, 12, 0.88) 24%, rgba(3, 10, 26, 0.62) 48%, rgba(6, 20, 48, 0.34) 70%, rgba(8, 28, 66, 0.12) 86%, transparent 100%)",
                `radial-gradient(ellipse 235% 100% at 50% 100%, ${BOTTOM_DOME_STOPS})`,
              ].join(", "),
            }}
          />
        </div>
      ) : isAchievementsRoute ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#01050f]"
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, #000000 0px, #020919 200px, #061838 42%, #0a2a5e 74%, #0a234e 100%)",
            }}
          />
          <div
            className="absolute top-[160px] -left-32 w-[62vw] max-w-[920px] h-[620px] rounded-full blur-[130px] opacity-80"
            style={{
              background:
                "radial-gradient(circle, rgba(24, 96, 206, 0.5) 0%, rgba(12, 48, 114, 0.25) 48%, transparent 78%)",
            }}
          />
          <div
            className="absolute top-[42%] -right-28 w-[60vw] max-w-[880px] h-[640px] rounded-full blur-[135px] opacity-75"
            style={{
              background:
                "radial-gradient(circle, rgba(28, 108, 224, 0.44) 0%, rgba(14, 56, 128, 0.2) 50%, transparent 78%)",
            }}
          />
          <div
            className="absolute bottom-[6%] left-[18%] w-[64vw] max-w-[960px] h-[480px] rounded-full blur-[135px] opacity-65"
            style={{
              background:
                "radial-gradient(circle, rgba(20, 82, 178, 0.36) 0%, rgba(10, 35, 78, 0.14) 54%, transparent 80%)",
            }}
          />
          <div
            className="absolute inset-0 opacity-[0.055]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.65) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.65) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
              maskImage:
                "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.85) 22%, rgba(0,0,0,0.6) 72%, rgba(0,0,0,0) 100%)",
              WebkitMaskImage:
                "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.85) 22%, rgba(0,0,0,0.6) 72%, rgba(0,0,0,0) 100%)",
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-56"
            style={{
              background:
                "linear-gradient(180deg, rgba(10, 35, 78, 0) 0%, rgba(10, 35, 78, 0.7) 58%, #0a234e 100%)",
            }}
          />
        </div>
      ) : (
        <PageAtmosphericBackdrop />
      )}

      <div className="relative z-10 w-full max-w-[1440px] mx-auto">
        {!isAchievementsSubpage && (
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
        )}

        {children}
      </div>
    </div>
  );
}

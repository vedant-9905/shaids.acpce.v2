"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import PageAtmosphericBackdrop from "@/components/PageAtmosphericBackdrop";
import TextReveal from "@/components/TextReveal";

const ABOUT_TABS = [
  { label: "DEPARTMENT OVERVIEW", href: "/about/overview" },
  { label: "LEADERSHIP MESSAGES", href: "/about/messages" },
  { label: "ACHIEVEMENTS & TOPPERS", href: "/about/achievements" },
] as const;

export default function AboutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAchievementsRoute = pathname.startsWith("/about/achievements");
  const isOverviewRoute = pathname.startsWith("/about/overview") || pathname === "/about";
  const HeadingTag = isAchievementsRoute ? "p" : "h1";

  return (
    <div
      className="relative w-full min-h-dvh overflow-x-clip bg-[#000000] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-0 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-7"
      data-theme="dark"
    >
      {isOverviewRoute ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#f7f7f5]"
        >
          {/* Top downward-facing half-radial dome: BLACK (top-center) -> BLUE -> OFF-WHITE */}
          <div
            className="absolute inset-x-0 top-0 h-[21%]"
            style={{
              backgroundImage: [
                // Keep top header corners dark for crisp white header nav contrast
                "linear-gradient(180deg, #000000 0%, rgba(7, 30, 70, 0.72) 22%, rgba(18, 70, 152, 0.18) 54%, transparent 78%)",
                // Downward-facing half-circle (black -> sapphire -> VECTORS card blue -> transparent off-white)
                "radial-gradient(ellipse 92% 96% at 50% 0%, #000000 0%, #020816 18%, #071e46 34%, #0a234e 46%, #124698 58%, #1b59b5 67%, #0e76ff 75%, #4a86d4 82%, #7cb2ef 89%, #dcebff 95%, rgba(247, 247, 245, 0) 100%)",
              ].join(", "),
            }}
          />

          {/* Bottom upward-facing half-radial dome: OFF-WHITE -> BLUE -> BLACK (bottom-center) */}
          <div
            className="absolute inset-x-0 bottom-0 h-[66%]"
            style={{
              backgroundImage: [
                // Soft bottom abyssal pool focused in center over deep navy wings
                "radial-gradient(ellipse 68% 42% at 50% 100%, #000000 0%, rgba(2, 8, 22, 0.82) 38%, rgba(7, 30, 70, 0.34) 70%, transparent 100%)",
                // Upward-facing half-circle (black -> sapphire -> VECTORS card blue -> transparent off-white)
                "radial-gradient(ellipse 102% 96% at 50% 100%, #000000 0%, #020816 14%, #071e46 28%, #0a234e 40%, #0e387a 50%, #124698 60%, #1b59b5 68%, #0e76ff 75%, #4a86d4 82%, #7cb2ef 88%, #dcebff 94%, rgba(247, 247, 245, 0) 100%)",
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

          <p className="mt-4 text-[17px] md:text-[20px] text-[#b9cde6]/80 max-w-3xl leading-[1.45]">
            Empowering students through academic excellence, innovation, and industry leadership.
          </p>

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
                      active ? "!text-white !bg-[rgba(238,238,240,0.16)]" : "!text-white/75"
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
        </header>

        {children}
      </div>
    </div>
  );
}

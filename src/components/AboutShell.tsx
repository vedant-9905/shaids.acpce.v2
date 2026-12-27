"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import TextReveal from "@/components/TextReveal";

const ABOUT_TABS = [
  { label: "DEPARTMENT OVERVIEW", href: "/about/overview" },
  { label: "LEADERSHIP MESSAGES", href: "/about/messages" },
  { label: "ACHIEVEMENTS & TOPPERS", href: "/about/achievements" },
] as const;

export default function AboutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAchievementsRoute = pathname.startsWith("/about/achievements");

  return (
    <div
      className="relative w-full min-h-dvh overflow-x-clip bg-[#020816] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-24 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-7"
      data-theme="dark"
    >
      {/* Subtle SharpLink /about Royal-Cobalt Atmospheric Top Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[560px] z-0"
        style={{
          background:
            "radial-gradient(ellipse 90% 65% at 28% 0%, rgba(22, 86, 178, 0.34) 0%, rgba(10, 42, 96, 0.16) 46%, transparent 78%), linear-gradient(180deg, #061b3e 0%, #020816 100%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto">
        <div className="mb-10 md:mb-14 border-b border-dotted border-white/[0.16] pb-8 md:pb-10">
          <TextReveal
            text="Department of Artificial Intelligence & Data Science"
            as={isAchievementsRoute ? "p" : "h1"}
            className="text-[clamp(2rem,6.5vw,4rem)] font-normal tracking-[-0.04em] leading-[0.98] mb-5 font-sans text-white"
          />

          <p className="text-[15.5px] md:text-[17px] text-[#cbd8eb] max-w-3xl font-normal leading-[1.5]">
            Empowering students through academic excellence, innovation, and industry leadership.
          </p>

          {/* SharpLink Joined Architectural Tab Strip */}
          <nav
            aria-label="About sections"
            className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-[2px] mt-8 pt-6 border-t border-dotted border-white/[0.14] font-mono text-[11px] -mx-1 px-1"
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
                  className={`px-4 sm:px-5 min-h-[40px] inline-flex items-center gap-2 shrink-0 uppercase tracking-[1.3px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] ${
                    active
                      ? "bg-[#f3f5f8] text-[#050a14] font-bold"
                      : "bg-white/[0.08] text-white/80 hover:bg-white/[0.14] hover:text-white"
                  }`}
                >
                  {active && (
                    <span className="w-[5px] h-[5px] bg-[#0e76ff] shrink-0" aria-hidden="true" />
                  )}
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {children}
      </div>
    </div>
  );
}

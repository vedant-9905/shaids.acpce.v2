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
      className="w-full min-h-dvh bg-[#02040a] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-24 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-8"
      data-theme="dark"
    >
      <div className="layout-block max-w-7xl mx-auto">
        <div className="mb-12 border-b border-[#262626] pb-10">
          <div className="mono-small text-[#0e76ff] font-bold mb-3 flex items-center gap-2">
            <span className="w-2 h-2 bg-[#0e76ff] animate-ping" />
            DEPARTMENT OF AI & DATA SCIENCE • ACPCE NAVI MUMBAI
          </div>

          <TextReveal
            text="Department of Artificial Intelligence & Data Science"
            as={isAchievementsRoute ? "p" : "h1"}
            className="text-[clamp(2rem,7.8vw,3.75rem)] font-bold tracking-tighter leading-none mb-6 font-sans"
          />

          <p className="body-large text-[#a3a3a3] max-w-3xl font-medium leading-relaxed">
            Empowering students through academic excellence, innovation, and industry leadership.
          </p>

          <nav
            aria-label="About sections"
            className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2.5 sm:gap-3 mt-8 pt-4 border-t border-white/10 font-mono text-xs -mx-1 px-1"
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
                  className={`px-4 sm:px-5 py-2.5 min-h-[42px] inline-flex items-center shrink-0 transition-colors border ${
                    active
                      ? "bg-[#0e76ff] border-[#0e76ff] text-white font-bold"
                      : "bg-[#080d1a] border-[#262626] text-[#a3a3a3] hover:text-white"
                  }`}
                >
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

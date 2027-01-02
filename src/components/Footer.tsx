"use client";

import { useCallback, useSyncExternalStore } from "react";
import { ArrowUp } from "lucide-react";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import FooterShowcase from "@/components/FooterShowcase";

const subscribeNoop = () => () => {};
const getClientYear = () => new Date().getFullYear();
const getServerYear = () => 2026;

export default function Footer() {
  const currentYear = useSyncExternalStore(subscribeNoop, getClientYear, getServerYear);
  const prefersReducedMotion = useReducedMotion();

  const scrollToTop = useCallback(() => {
    if (typeof window === "undefined") return;
    const prefersNative =
      prefersReducedMotion || window.matchMedia("(pointer: coarse)").matches;
    if (prefersNative) {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
      return;
    }
    window.dispatchEvent(new Event("shaids-scroll-top"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [prefersReducedMotion]);

  return (
    <footer
      data-theme="dark"
      className="relative w-full overflow-hidden bg-[#0a234e] text-[#fdfbf7] pb-[env(safe-area-inset-bottom)]"
    >
      {/* Unified Silky Atmospheric Light Canvas (Seamless #0a234e Top Flow -> Sapphire -> Abyssal Floor) */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(180deg, #0a234e 0%, #092556 20%, #051638 56%, #020a1c 100%)",
        }}
      >
        {/* Upper-Left Luminous Sapphire Bloom */}
        <div
          className="absolute top-20 -left-24 w-[60vw] h-[440px] rounded-full blur-[130px] opacity-60"
          style={{ background: "radial-gradient(circle, #1b59b5 0%, #0e387a 55%, transparent 100%)" }}
        />
        {/* Upper-Right Deep Royal Cobalt Glow */}
        <div
          className="absolute top-20 -right-24 w-[62vw] h-[480px] rounded-full blur-[135px] opacity-70"
          style={{ background: "radial-gradient(circle, #1e62ca 0%, #103d85 52%, transparent 100%)" }}
        />
        {/* Lower-Left Side Wing Sapphire Aura (Frames Wordmark Left) */}
        <div
          className="absolute -bottom-32 -left-24 w-[48vw] h-[420px] rounded-full blur-[125px] opacity-55"
          style={{ background: "radial-gradient(circle, #1752ab 0%, #092759 60%, transparent 100%)" }}
        />
        {/* Lower-Right Side Wing Sapphire Aura (Frames Wordmark Right) */}
        <div
          className="absolute -bottom-32 -right-20 w-[52vw] h-[440px] rounded-full blur-[125px] opacity-60"
          style={{ background: "radial-gradient(circle, #1a58b8 0%, #0a2a5e 60%, transparent 100%)" }}
        />
        {/* Deep Abyssal Center Core for Soft Bottom-Center Submergence */}
        <div
          className="absolute inset-x-0 bottom-0 h-[78%]"
          style={{
            background:
              "radial-gradient(ellipse 81% 96% at 50% 96%, rgba(1, 4, 12, 0.96) 0%, rgba(2, 7, 18, 0.68) 44%, rgba(2, 10, 26, 0.22) 74%, transparent 100%)",
          }}
        />
      </div>

      {/* Subtle Top Precision Divider */}
      <div className="relative z-10 w-full border-t border-dotted border-white/[0.14]" />

      {/* 1. Upper 3-Column Blueprint Grid */}
      <div className="relative z-10 w-full px-4 md:px-7 border-b border-dotted border-white/[0.16]">
        <div className="grid grid-cols-1 md:grid-cols-3">
          {/* Column 1: Institutional Lockup */}
          <div className="relative flex flex-col justify-between pt-10 md:pt-12 pb-6 md:pb-8 md:pr-8 lg:pr-12 border-b md:border-b-0 md:border-r border-dotted border-white/[0.16]">
            <div>
              <span className="block w-[5px] h-[5px] bg-white mb-5" aria-hidden="true" />
              <div className="font-sans text-[22px] md:text-[25px] font-medium tracking-[-0.025em] leading-[1.16] text-white mb-6">
                SHAIDS, ACPCE,
                <br />
                Navi Mumbai
              </div>
              <div className="font-mono text-[12px] font-normal tracking-[0.07em] uppercase text-white/70 space-y-2.5 leading-[1.5]">
                <p>
                  <strong className="font-semibold text-white">
                    Student&apos;s Hub of Artificial Intelligence &amp; Data Science
                  </strong>
                </p>
                <p>
                  Department of{" "}
                  <strong className="font-semibold text-white">
                    Artificial Intelligence &amp; Data Science
                  </strong>
                </p>
                <p>
                  <strong className="font-semibold text-white">
                    A. C. Patil College of Engineering
                  </strong>
                  <br />
                  Plot No. 17, Sion-Panvel Expressway,
                  <br />
                  Opp. Kharghar Railway Station,
                  <br />
                  Sector 4, Kharghar, Navi Mumbai - 410 210
                </p>
              </div>
            </div>

            <div className="mt-auto pt-6">
              <div className="font-mono text-[10.5px] font-medium tracking-[0.09em] uppercase text-white/55 mb-1">
                FACULTY COORDINATOR
              </div>
              <a
                href="mailto:suriyakala@acpce.ac.in"
                className="font-sans text-[14px] font-medium tracking-[-0.01em] text-white/90 hover:text-[#93c5fd] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] w-fit"
              >
                suriyakala@acpce.ac.in
              </a>
            </div>
          </div>

          {/* Column 2: Structural Navigation & Policy Baseline */}
          <div className="relative flex flex-col justify-between py-8 md:pt-12 md:pb-8 md:px-8 lg:px-10 border-b md:border-b-0 md:border-r border-dotted border-white/[0.16]">
            <div>
              <h3 className="font-mono text-[11px] font-medium tracking-[0.09em] uppercase text-white/65 mb-3.5">
                NAVIGATION
              </h3>

              <nav
                aria-label="Footer navigation"
                className="grid grid-cols-2 gap-x-6 gap-y-1 text-[16px] md:text-[17px] font-medium font-sans tracking-[-0.015em] leading-[1.35] text-white mb-10"
              >
                <Link
                  href="/"
                  className="hover:text-white/75 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] w-fit"
                >
                  Home
                </Link>
                <Link
                  href="/about"
                  className="hover:text-white/75 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] w-fit"
                >
                  About
                </Link>
                <Link
                  href="/events"
                  className="hover:text-white/75 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] w-fit"
                >
                  Events &amp; Fests
                </Link>
                <Link
                  href="/resources"
                  className="hover:text-white/75 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] w-fit"
                >
                  Resources
                </Link>
                <Link
                  href="/staff"
                  className="hover:text-white/75 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] w-fit"
                >
                  Faculty
                </Link>
                <Link
                  href="/team"
                  className="hover:text-white/75 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] w-fit"
                >
                  Team
                </Link>
                <Link
                  href="/admin"
                  className="hover:text-white/75 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] w-fit"
                >
                  Admin Portal
                </Link>
              </nav>
            </div>

            <div className="mt-auto pt-6 space-y-2">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] font-medium tracking-[0.08em] uppercase text-white/80">
                <Link
                  href="/privacy"
                  className="hover:text-white hover:underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                >
                  Privacy Policy
                </Link>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <Link
                  href="/terms"
                  className="hover:text-white hover:underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                >
                  Terms of Use
                </Link>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <Link
                  href="/terms#terms-disclaimer"
                  className="hover:text-white hover:underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                >
                  Disclaimer
                </Link>
              </div>
              <p className="font-mono text-[10px] font-normal tracking-[0.08em] uppercase text-white/50">
                Updated Jan 2027 · Student body portal
              </p>
            </div>
          </div>

          {/* Column 3: Institutional Channels, Back To Top & Copyright */}
          <div className="relative flex flex-col justify-between pt-8 md:pt-12 pb-6 md:pb-8 md:pl-8 lg:pl-10">
            <div className="relative pr-24">
              <h3 className="font-mono text-[11px] font-medium tracking-[0.09em] uppercase text-white/65 mb-3.5">
                SOCIAL
              </h3>

              <button
                type="button"
                onClick={scrollToTop}
                aria-label="Back to top"
                className="absolute top-0 right-0 inline-flex flex-col items-end gap-3.5 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#04122b]"
              >
                <span className="font-mono text-[11px] font-medium tracking-[0.09em] uppercase text-white/75 group-hover:text-white transition-colors leading-[1.4]">
                  BACK TO TOP
                </span>
                <span className="w-[34px] h-[34px] bg-white/[0.14] group-hover:bg-[#0e76ff] flex items-center justify-center transition-colors backdrop-blur-sm">
                  <ArrowUp className="w-4 h-4 text-white" aria-hidden="true" />
                </span>
              </button>

              <div className="flex flex-col gap-1 text-[16px] md:text-[17px] font-medium font-sans tracking-[-0.015em] leading-[1.35] text-white mb-10">
                <a
                  href="https://instagram.com/shaids_acpce/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="SHAIDS on Instagram"
                  className="hover:text-white/75 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] w-fit"
                >
                  Instagram
                </a>
                <a
                  href="https://www.linkedin.com/company/shaids-acpce"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="SHAIDS on LinkedIn"
                  className="hover:text-white/75 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] w-fit"
                >
                  LinkedIn
                </a>
                <a
                  href="https://acpce.ac.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="A. C. Patil College of Engineering Official Website"
                  className="hover:text-white/75 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] w-fit"
                >
                  ACPCE Site
                </a>
              </div>
            </div>

            <div className="mt-auto pt-2 font-mono text-[11px] font-medium tracking-[0.08em] uppercase text-white/72 space-y-1">
              <div>© {currentYear} Vedant Mahamunkar &amp; Jay Nagavkar.</div>
              <div>All rights reserved.</div>
              <div>Developed for SHAIDS — Dept. of AI &amp; DS, ACPCE.</div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Architectural Blueprint Spacer Band */}
      <div className="relative z-10 w-full px-4 md:px-7 border-b border-dotted border-white/[0.14]" aria-hidden="true">
        <div className="grid grid-cols-1 md:grid-cols-3 h-4 md:h-5">
          <div className="md:border-r border-dotted border-white/[0.14]" />
          <div className="hidden md:block md:border-r border-dotted border-white/[0.14]" />
          <div className="hidden md:block" />
        </div>
      </div>

      {/* 3. Seamless Wordmark Finale (Sharplink Bar + Subtle SHAIDS Aura Animation) */}
      <FooterShowcase />
    </footer>
  );
}

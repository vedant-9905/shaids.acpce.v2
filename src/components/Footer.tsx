"use client";

import { useCallback, useState, useSyncExternalStore, type FormEvent } from "react";
import { ArrowRight, ArrowUp, Check } from "lucide-react";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import FooterShowcase from "@/components/FooterShowcase";

const subscribeNoop = () => () => {};
const getClientYear = () => new Date().getFullYear();
const getServerYear = () => 2026;

export default function Footer() {
  const currentYear = useSyncExternalStore(subscribeNoop, getClientYear, getServerYear);
  const prefersReducedMotion = useReducedMotion();

  const [email, setEmail] = useState("");
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);
  const [formMessage, setFormMessage] = useState<string>("");

  const scrollToTop = useCallback(() => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [prefersReducedMotion]);

  const handleSubscribe = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const trimmed = email.trim();
      if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        setFormMessage("Enter a valid email address to subscribe.");
        toast.error("Please enter a valid email address.");
        return;
      }

      setSubscribedEmail(trimmed);
      setFormMessage(`Subscribed ${trimmed} for SHAIDS updates.`);
      setEmail("");
      toast.success("Subscribed to SHAIDS updates.");
    },
    [email]
  );

  return (
    <footer
      data-theme="dark"
      className="relative w-full overflow-hidden bg-[#0a234e] text-[#fdfbf7]"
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
          className="absolute inset-x-0 bottom-0 h-[55%]"
          style={{
            background:
              "radial-gradient(ellipse 60% 80% at 50% 95%, rgba(2, 8, 20, 0.86) 0%, rgba(2, 10, 26, 0.32) 55%, transparent 100%)",
          }}
        />
      </div>

      {/* Subtle Top Precision Divider */}
      <div className="relative z-10 w-full border-t border-dotted border-white/[0.14]" />

      {/* 1. Upper 3-Column Blueprint Grid */}
      <div className="relative z-10 w-full px-4 md:px-7 border-b border-dotted border-white/[0.16]">
        <div className="grid grid-cols-1 md:grid-cols-3">
          {/* Column 1: Newsletter & Institutional Lockup */}
          <div className="relative flex flex-col justify-between pt-10 md:pt-12 pb-6 md:pb-7 md:pr-8 lg:pr-12 border-b md:border-b-0 md:border-r border-dotted border-white/[0.16]">
            <div>
              <h2 className="font-sans text-[24px] md:text-[28px] font-normal tracking-[-0.025em] leading-[1.15] text-white/95 mb-5 text-balance">
                Subscribe to SHAIDS updates:
              </h2>

              <form onSubmit={handleSubscribe} noValidate className="mb-8 md:mb-10">
                <div className="flex items-center gap-3 pb-3 border-b border-dotted border-white/[0.2] focus-within:border-[#7bb8ff] transition-colors">
                  <label htmlFor="footer-newsletter-email" className="sr-only">
                    Email address for SHAIDS updates
                  </label>
                  <input
                    id="footer-newsletter-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    spellCheck={false}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (formMessage) setFormMessage("");
                    }}
                    placeholder="Enter your email…"
                    className="min-w-0 w-full bg-transparent text-[15px] text-white placeholder:text-white/60 focus:outline-none"
                  />

                  <button
                    type="submit"
                    aria-label={subscribedEmail ? "Subscribed to SHAIDS updates" : "Subscribe to SHAIDS updates"}
                    className="ui-button secondary allow-parent-hover group/sub shrink-0 focus-visible:ring-2 focus-visible:ring-[#0e76ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#04122b]"
                  >
                    <div className="content btn-secondary theme-dark">
                      <div className="btn-content">
                        <span>{subscribedEmail ? "SUBSCRIBED" : "SUBSCRIBE"}</span>
                        <span>{subscribedEmail ? "SUBSCRIBED" : "SUBSCRIBE"}</span>
                      </div>
                    </div>
                    <div className="icon btn-secondary theme-dark transition-colors group-hover/sub:!bg-[#0e76ff]">
                      <div className="btn-icon-roll">
                        <span>
                          {subscribedEmail ? (
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </span>
                        <span>
                          {subscribedEmail ? (
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </div>
                    </div>
                  </button>
                </div>

                {formMessage && (
                  <p className="mt-2 mono-small text-[#8ec5ff]" aria-live="polite">
                    {formMessage}
                  </p>
                )}
              </form>
            </div>

            <div className="mt-auto pt-2">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-1.5 h-1.5 bg-[#0e76ff] shrink-0" aria-hidden="true" />
                <span className="font-sans text-[14px] font-bold tracking-tight text-white uppercase">
                  ACPCE NAVI MUMBAI
                </span>
              </div>
              <p className="mono-small text-white/65 leading-relaxed">
                Department of <span className="text-white/95">Artificial Intelligence &amp; Data Science</span>
                <br />
                A. C. Patil College of Engineering, Kharghar, Navi Mumbai
              </p>
            </div>
          </div>

          {/* Column 2: Structural Navigation & Policy Baseline */}
          <div className="relative flex flex-col justify-between py-8 md:pt-12 md:pb-7 md:px-8 lg:px-12 border-b md:border-b-0 md:border-r border-dotted border-white/[0.16]">
            <div>
              <h3 className="mono-small text-[#8ec5ff] font-medium mb-6">
                NAVIGATION
              </h3>

              <nav
                aria-label="Footer navigation"
                className="grid grid-cols-2 gap-x-6 gap-y-3 text-[15px] font-medium font-sans text-white/90 mb-8"
              >
                <Link
                  href="/"
                  className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] w-fit"
                >
                  Home
                </Link>
                <Link
                  href="/about"
                  className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] w-fit"
                >
                  About
                </Link>
                <Link
                  href="/events"
                  className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] w-fit"
                >
                  Events &amp; Fests
                </Link>
                <Link
                  href="/resources"
                  className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] w-fit"
                >
                  Resources
                </Link>
                <Link
                  href="/team"
                  className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] w-fit"
                >
                  Faculty &amp; Team
                </Link>
                <Link
                  href="/admin"
                  className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] w-fit"
                >
                  Admin Portal
                </Link>
              </nav>
            </div>

            <div className="mt-auto pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 mono-small text-white/65">
              <Link
                href="/about/overview"
                className="underline underline-offset-4 decoration-white/30 hover:text-white hover:decoration-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
              >
                Overview
              </Link>
              <Link
                href="/privacy"
                className="underline underline-offset-4 decoration-white/30 hover:text-white hover:decoration-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="underline underline-offset-4 decoration-white/30 hover:text-white hover:decoration-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
              >
                Terms of Use
              </Link>
            </div>
          </div>

          {/* Column 3: Institutional Channels, Back To Top & Copyright */}
          <div className="relative flex flex-col justify-between pt-8 md:pt-12 pb-6 md:pb-7 md:pl-8 lg:pl-12">
            <div>
              <div className="flex items-center justify-between gap-4 mb-6">
                <h3 className="mono-small text-[#8ec5ff] font-medium">
                  CONNECT &amp; SOCIAL
                </h3>

                <button
                  type="button"
                  onClick={scrollToTop}
                  aria-label="Back to top"
                  className="inline-flex items-center gap-2 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#04122b]"
                >
                  <span className="mono-small text-white/70 group-hover:text-white transition-colors">
                    BACK TO TOP
                  </span>
                  <span className="w-7 h-7 bg-white/[0.08] border border-white/[0.16] flex items-center justify-center group-hover:bg-[#0e76ff] group-hover:border-[#0e76ff] transition-colors">
                    <ArrowUp className="w-3.5 h-3.5 text-white" aria-hidden="true" />
                  </span>
                </button>
              </div>

              <div className="flex flex-col gap-3 text-[15px] font-medium font-sans text-white/90 mb-8">
                <a
                  href="https://instagram.com/shaids_acpce/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="SHAIDS on Instagram"
                  className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] w-fit"
                >
                  Instagram (@shaids_acpce)
                </a>
                <Link
                  href="/about/achievements"
                  className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] w-fit"
                >
                  Achievements &amp; Projects
                </Link>
                <a
                  href="https://acpce.ac.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="A. C. Patil College of Engineering Official Website"
                  className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] w-fit"
                >
                  ACPCE Official Site
                </a>
              </div>
            </div>

            <div className="mt-auto pt-2 mono-small text-white/65 space-y-1">
              <div>© {currentYear} Vedant Mahamunkar. All rights reserved.</div>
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

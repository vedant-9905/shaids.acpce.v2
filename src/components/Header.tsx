"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { name: "ABOUT", href: "/about" },
  { name: "EVENTS & FESTS", href: "/events" },
  { name: "RESOURCES", href: "/resources" },
  { name: "FACULTY", href: "/staff" },
  { name: "TEAM", href: "/team" },
];

const MOBILE_NAV_ITEMS = [{ name: "HOME", href: "/" }, ...NAV_ITEMS];

export default function Header() {
  const [isLightMode, setIsLightMode] = useState(false);
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const pathname = usePathname();
  const isMobileMenuOpen = mobileOpenPath === pathname;
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  useEffect(() => {
    let ticking = false;

    const handleCheckTheme = () => {
      // 1. Check if header is sitting directly over the dark hero card (home page)
      const cardEl = document.getElementById("hero-collapse-card");
      if (cardEl) {
        if (window.scrollY < 30) {
          setIsLightMode(false);
          return;
        }
        const rect = cardEl.getBoundingClientRect();
        // Header sits around y = 35px
        const isOverDarkCard = rect.top <= 45 && rect.bottom >= 35;
        if (isOverDarkCard) {
          setIsLightMode(false);
          return;
        }
      }

      // 2. Check for any section with data-theme attribute underneath header at point (x: center, y: 35)
      const elementsAtPoint = document.elementsFromPoint(window.innerWidth / 2, 35);
      const underlyingEl = elementsAtPoint.find((el) => !el.closest("header"));
      if (underlyingEl) {
        const themeContainer = underlyingEl.closest("[data-theme]");
        if (themeContainer) {
          const theme = themeContainer.getAttribute("data-theme");
          setIsLightMode(theme === "light");
          return;
        }
      }

      // 3. Default to light mode when over light background sections
      setIsLightMode(true);
    };

    const onScrollOrResize = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          handleCheckTheme();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    window.addEventListener("shaids-theme-change", onScrollOrResize);
    handleCheckTheme(); // Initial check on load
    const initRaf = window.requestAnimationFrame(handleCheckTheme);
    return () => {
      window.cancelAnimationFrame(initRaf);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("shaids-theme-change", onScrollOrResize);
    };
  }, [pathname]);

  // Lock body scroll, move/trap keyboard focus, and close on Escape while mobile drawer is open
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const toggleBtn = mobileToggleRef.current;
    const drawer = mobileDrawerRef.current;

    const getFocusable = () =>
      drawer
        ? Array.from(
            drawer.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
          )
        : [];

    const initialFocusables = getFocusable();
    if (initialFocusables.length > 0) {
      initialFocusables[0].focus();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpenPath(null);
        return;
      }
      if (e.key !== "Tab") return;

      const focusables = getFocusable();
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const activeEl = document.activeElement;

      if (e.shiftKey && (activeEl === first || activeEl === toggleBtn)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && activeEl === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      toggleBtn?.focus();
    };
  }, [isMobileMenuOpen]);

  const themeClass = isLightMode ? "theme-light" : "theme-dark";

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-[999] pointer-events-none pt-[max(0.875rem,env(safe-area-inset-top))] pb-3 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:py-5 md:px-7 flex items-center justify-between">
        {/* Top Blur Mask for Dynamic Header Frosting (Balanced Parity) */}
        <div className="absolute inset-0 bottom-[-16px] pointer-events-none -z-10 overflow-hidden">
          <div
            className="absolute inset-0"
            style={{
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
              maskImage:
                "linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 70%, rgba(0,0,0,0) 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 70%, rgba(0,0,0,0) 100%)",
            }}
          />
        </div>

        {/* 1. SHAIDS Platform Logo (Left side) */}
        <Link
          href="/"
          className="pointer-events-auto flex items-center gap-2.5 hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
          aria-label="SHAIDS Platform Home"
        >
          {/* SHAIDS Official Logo Emblem */}
          <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
            <Image
              src="/images/shaids-logo.png"
              alt="SHAIDS Emblem"
              width={32}
              height={32}
              className="w-full h-full object-contain drop-shadow-[0_0_8px_rgba(14,118,255,0.4)]"
              priority
            />
          </div>

          {/* Wordmark Text */}
          <div className="flex flex-col">
            <span
              className="font-bold text-xl md:text-2xl tracking-tight transition-colors duration-300 leading-none"
              style={{
                fontFamily: `'Archivo', sans-serif`,
                color: isLightMode && !isMobileMenuOpen ? "#000000" : "#ffffff",
              }}
            >
              SHAIDS
            </span>
            <span className="text-[9px] font-mono tracking-widest text-[#0e76ff] uppercase font-bold">
              ACPCE AI & DS
            </span>
          </div>
        </Link>

        {/* 2. Menu Navbar Block (Desktop: ABOUT | EVENTS & FESTS | RESOURCES | FACULTY | TEAM | ACPCE WEBSITE | ->) */}
        <nav className="menu hidden md:flex items-center gap-[2px] pointer-events-auto">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className="ui-button secondary allow-parent-hover"
              >
                <div className={`content btn-secondary ${themeClass}`}>
                  <div className="btn-content">
                    <span className="flex items-center justify-center gap-1.5">
                      {active && (
                        <span className="w-1.5 h-1.5 bg-[#0e76ff] rounded-[1px] inline-block shrink-0" />
                      )}
                      <span>{item.name}</span>
                    </span>
                    <span className="flex items-center justify-center gap-1.5">
                      {active && (
                        <span className="w-1.5 h-1.5 bg-[#0e76ff] rounded-[1px] inline-block shrink-0" />
                      )}
                      <span>{item.name}</span>
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}

          {/* Integrated ACPCE WEBSITE + Arrow Cell Button */}
          <a
            href="https://acpce.ac.in"
            target="_blank"
            rel="noopener noreferrer"
            className="ui-button primary allow-parent-hover has-icon"
          >
            <div className="content btn-primary theme-dark">
              <div className="btn-content">
                <span>ACPCE WEBSITE</span>
                <span>ACPCE WEBSITE</span>
              </div>
            </div>
            <div className="icon btn-accent">
              <div className="btn-icon-roll">
                <span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </span>
                <span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </span>
              </div>
            </div>
          </a>
        </nav>

        {/* 3. Mobile Native Menu Toggle (< 768px) */}
        <button
          ref={mobileToggleRef}
          type="button"
          onClick={() =>
            setMobileOpenPath((prev) => (prev === pathname ? null : pathname))
          }
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation-drawer"
          aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          className={`pointer-events-auto md:hidden w-11 h-11 flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] ${
            isMobileMenuOpen
              ? "bg-[#0e76ff] text-white"
              : isLightMode
              ? "bg-black/10 text-black hover:bg-black/18"
              : "bg-white/12 text-white hover:bg-white/20"
          }`}
        >
          {isMobileMenuOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </header>

      {/* Mobile Full-Height Navigation Drawer */}
      {isMobileMenuOpen && (
        <div
          ref={mobileDrawerRef}
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          data-lenis-prevent
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileOpenPath(null);
          }}
          className="fixed inset-0 z-[998] md:hidden bg-[#020713]/88 backdrop-blur-xl flex flex-col justify-between pt-[max(5.5rem,calc(env(safe-area-inset-top)+4.5rem))] pb-[max(1.5rem,env(safe-area-inset-bottom))] pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] overflow-y-auto"
        >
          <nav aria-label="Mobile primary navigation" className="flex flex-col divide-y divide-dotted divide-white/15 border-t border-b border-dotted border-white/15">
            {MOBILE_NAV_ITEMS.map((item, idx) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpenPath(null)}
                  className="flex items-center justify-between min-h-[56px] py-3 text-white active:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[11px] font-bold tracking-[1.4px] text-[#0e76ff] tabular-nums w-6">
                      0{idx + 1}
                    </span>
                    <span
                      className={`font-sans text-2xl tracking-[-0.03em] ${
                        active ? "font-bold text-white" : "font-normal text-white/85"
                      }`}
                    >
                      {item.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {active && <span className="w-2 h-2 bg-[#0e76ff]" aria-hidden="true" />}
                    <ArrowRight className="w-4 h-4 text-white/50" aria-hidden="true" />
                  </div>
                </Link>
              );
            })}
          </nav>

          <div className="pt-8 flex flex-col gap-4">
            <a
              href="https://acpce.ac.in"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpenPath(null)}
              className="w-full flex items-center gap-[2px] min-h-[48px] text-white"
            >
              <span className="flex-1 h-12 bg-white text-[#050a14] font-mono text-xs font-bold tracking-[1.4px] uppercase flex items-center justify-center">
                ACPCE WEBSITE
              </span>
              <span className="w-12 h-12 bg-[#0e76ff] text-white flex items-center justify-center shrink-0">
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </a>

            <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[1.4px] text-white/55">
              <span>ACPCE · AI &amp; DS</span>
              <Link
                href="/admin"
                onClick={() => setMobileOpenPath(null)}
                className="underline underline-offset-4 hover:text-white py-2"
              >
                Admin Portal
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

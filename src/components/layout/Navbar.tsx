"use client";

import { useEffect, useRef, useState } from "react";
import { siteContent } from "@/data/content";
import { scrollToSection, scrollToTop } from "@/lib/scroll";
import Logo from "@/components/ui/Logo";

const HIDDEN_HERO_LOGO_STYLE = { visibility: "hidden", opacity: 0 } as const;

export function Navbar() {
  const headerRef = useRef<HTMLElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [viewportMode, setViewportMode] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [shieldGreenPinGap, setShieldGreenPinGap] = useState(false);

  useEffect(() => {
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktopMq = window.matchMedia("(min-width: 1024px)");
    const tabletMq = window.matchMedia("(min-width: 768px)");

    const sync = () => {
      setReducedMotion(motionMq.matches);
      if (desktopMq.matches) {
        setViewportMode("desktop");
      } else if (tabletMq.matches) {
        setViewportMode("tablet");
      } else {
        setViewportMode("mobile");
      }
    };

    sync();
    motionMq.addEventListener("change", sync);
    desktopMq.addEventListener("change", sync);
    tabletMq.addEventListener("change", sync);

    return () => {
      motionMq.removeEventListener("change", sync);
      desktopMq.removeEventListener("change", sync);
      tabletMq.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    let rafId: number | null = null;

    const checkPinOverlap = () => {
      rafId = null;
      const headerH =
        headerRef.current?.offsetHeight || (window.innerWidth >= 768 ? 64 : 104);
      const footerEl = document.querySelector("footer");
      if (footerEl && footerEl.getBoundingClientRect().top <= headerH) {
        setShieldGreenPinGap((prev) => (prev ? false : prev));
        return;
      }
      const sheetEl = document.getElementById("companies-sheet");
      if (!sheetEl) {
        setShieldGreenPinGap((prev) => (prev ? false : prev));
        return;
      }
      const r = sheetEl.getBoundingClientRect();
      const overlapsHeader = r.top <= headerH && r.bottom > headerH;
      setShieldGreenPinGap((prev) => (prev === overlapsHeader ? prev : overlapsHeader));
    };

    const scheduleCheck = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(checkPinOverlap);
    };

    scheduleCheck();
    window.addEventListener("scroll", scheduleCheck, { passive: true });
    window.addEventListener("resize", scheduleCheck, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleCheck);
      window.removeEventListener("resize", scheduleCheck);
    };
  }, []);

  useEffect(() => {
    const headerEl = headerRef.current;
    if (!headerEl) return;

    const syncHeaderHeightVar = () => {
      if (window.innerWidth < 768) {
        const h = headerEl.offsetHeight;
        if (h > 0) {
          document.documentElement.style.setProperty("--header-h", `${h}px`);
        }
      } else {
        document.documentElement.style.removeProperty("--header-h");
      }
    };

    syncHeaderHeightVar();
    const ro = new ResizeObserver(syncHeaderHeightVar);
    ro.observe(headerEl);
    window.addEventListener("resize", syncHeaderHeightVar, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", syncHeaderHeightVar);
      document.documentElement.style.removeProperty("--header-h");
    };
  }, [viewportMode]);

  const handleNavClick = (href: string) => {
    scrollToSection(href);
  };

  const isPinnedHeroMode = !reducedMotion;

  return (
    <header
      ref={headerRef}
      className="fixed top-0 left-0 right-0 z-[60] h-auto md:h-16 py-0 pointer-events-none"
    >
      {/* MOBILE (<768px): Dedicated two-tier header (Logo row on top -> Navigation row below) */}
      <div className="relative md:hidden w-full pt-[env(safe-area-inset-top)] pointer-events-auto">
        <div
          id="mobile-navbar-backdrop"
          className={`pointer-events-none absolute inset-0 z-0 border-b border-[var(--color-border)] shadow-[0_8px_24px_rgba(11,29,58,0.06)] transition-[background-color] duration-200 ease-out ${
            isPinnedHeroMode ? "mobile-seq-hidden" : ""
          }`}
          style={{
            backgroundColor: shieldGreenPinGap
              ? "rgba(255, 255, 255, 0.99)"
              : "rgba(255, 255, 255, 0.94)",
            WebkitBackdropFilter: "blur(16px) saturate(160%)",
            backdropFilter: "blur(16px) saturate(160%)",
          }}
          aria-hidden="true"
        />

        <div className="relative z-20 flex w-full flex-col">
          {/* Row 1: Dedicated centered logo space */}
          <div
            id="mobile-navbar-logo-row"
            className={`flex w-full items-center justify-center px-3 pt-2.5 pb-1.5 ${
              isPinnedHeroMode ? "mobile-seq-hidden" : ""
            }`}
          >
            <a
              id="mobile-brand-logo"
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                scrollToTop();
              }}
              aria-label={siteContent.brand.name}
              className="inline-flex items-center justify-center py-0.5 focus-visible:rounded-md"
            >
              <Logo size="clamp(6.8px, 2.15vw, 8.2px)" />
            </a>
          </div>

          {/* Row 2: Compact aligned navigation bar ("Since 2011" + "Our Journey" + WhatsApp) */}
          <div
            id="mobile-navbar-nav-row"
            className={`flex w-full items-center justify-between gap-2 border-t border-[var(--color-border)]/45 px-3.5 sm:px-6 pt-1.5 pb-2 ${
              isPinnedHeroMode ? "mobile-seq-hidden" : ""
            }`}
          >
            <span
              aria-hidden="false"
              className="text-xs text-[var(--color-navy-subtle)] whitespace-nowrap"
            >
              {siteContent.brand.since}
            </span>

            <nav
              aria-label={siteContent.footer.navLabel}
              className="flex items-center gap-2 shrink-0"
            >
              <button
                type="button"
                onClick={() => handleNavClick("#companies")}
                className="relative inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-full bg-[var(--color-navy)] px-3.5 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[var(--color-orange)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-blue)] after:content-[''] after:absolute after:-inset-y-1 after:inset-x-0"
              >
                <span>{siteContent.nav.ctaLabel}</span>
              </button>

              <a
                href="https://wa.me/918976104646"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with us on WhatsApp"
                title="Chat on WhatsApp"
                className="relative inline-flex h-9 w-9 items-center justify-center shrink-0 rounded-full bg-[#25D366] text-white shadow-[0_3px_10px_rgba(37,211,102,0.30)] transition-all duration-200 hover:bg-[#1EBE5A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-navy)] after:content-[''] after:absolute after:-inset-1"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-[18px] w-[18px] shrink-0"
                  aria-hidden="true"
                >
                  <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.84 11.84 0 0 0 5.76 1.47h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.44Zm-8.46 18.33h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.38a9.86 9.86 0 0 1-1.51-5.27c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.9 6.99c0 5.46-4.44 9.91-9.9 9.91Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.5s1.07 2.9 1.22 3.1c.15.2 2.11 3.22 5.12 4.52.72.31 1.28.5 1.71.64.72.23 1.38.2 1.9.12.58-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
                </svg>
              </a>
            </nav>
          </div>
        </div>
      </div>

      {/* DESKTOP & TABLET (>=768px): Unchanged pinned-hero header */}
      <div className="hidden md:block relative h-full w-full">
      {/* Navbar frosted glassmorphism backdrop & specular border (preserves crisp white base) */}
      <div
        id="navbar-backdrop"
        className={`absolute inset-0 z-0 border-b border-[var(--color-border)] lg:border-white/55 shadow-[0_8px_32px_rgba(11,29,58,0.08),inset_0_1px_0_rgba(255,255,255,0.85)] transition-[background-color] duration-200 ease-out ${
          isPinnedHeroMode ? "opacity-0" : "opacity-100"
        }`}
        style={{
          backgroundColor: shieldGreenPinGap
            ? "rgba(255, 255, 255, 0.99)"
            : viewportMode === "mobile"
              ? "rgba(255, 255, 255, 0.94)"
              : "rgba(255, 255, 255, 0.84)",
          WebkitBackdropFilter: "blur(16px) saturate(160%)",
          backdropFilter: "blur(16px) saturate(160%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-20 mx-auto flex h-full max-w-7xl items-center justify-between gap-2 px-3 sm:px-10 py-0 min-[721px]:grid min-[721px]:grid-cols-[1fr_auto_1fr]">
        {/* Left: Dock target placeholder matching alliance_logo.png aspect ratio (485:125) */}
        <div
          id="logo-dock"
          className="relative flex items-center shrink-0 pointer-events-auto min-[721px]:justify-self-start"
          style={
            viewportMode !== "mobile"
              ? {
                  width: "200px",
                  height: "52px",
                  minWidth: "200px",
                  minHeight: "52px",
                }
              : {
                  width: "clamp(124px, 36vw, 160px)",
                  aspectRatio: "485 / 125",
                  minWidth: "124px",
                }
          }
        >
          {/* Single logo element: starts hidden on desktop/mobile pinned mode until Hero measures & fades in */}
          <a
            id="brand-logo"
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              scrollToTop();
            }}
            aria-label={siteContent.brand.name}
            className={
              isPinnedHeroMode
                ? "fixed top-0 left-0 z-[60] block pointer-events-auto origin-top-left focus-visible:rounded-md after:content-[''] after:absolute after:-inset-y-2 after:inset-x-0 lg:after:hidden"
                : "relative flex items-center pointer-events-auto focus-visible:rounded-md after:content-[''] after:absolute after:-inset-y-2 after:inset-x-0 lg:after:hidden"
            }
            style={isPinnedHeroMode ? HIDDEN_HERO_LOGO_STYLE : undefined}
          >
            {isPinnedHeroMode ? (
              <Logo size={64} />
            ) : viewportMode === "mobile" ? (
              <Logo size="clamp(6.9px, 2.05vw, 8.4px)" />
            ) : (
              <Logo size={10} />
            )}
          </a>
        </div>

        {/* Centre: Plain-text heritage label matching footer copyright styling */}
        <span
          id="navbar-since"
          aria-hidden="false"
          className={`hidden min-[721px]:inline-block justify-self-center whitespace-nowrap text-xs sm:text-sm text-[var(--color-navy-subtle)] ${
            isPinnedHeroMode ? "opacity-0 invisible" : "opacity-100"
          }`}
        >
          {siteContent.brand.since}
        </span>

        {/* Right: Our Companies CTA + icon-only WhatsApp CTA */}
        <nav
          id="navbar-cta"
          aria-label={siteContent.footer.navLabel}
          className={`flex items-center gap-1.5 sm:gap-3 shrink-0 pointer-events-auto min-[721px]:justify-self-end ${
            isPinnedHeroMode ? "opacity-0 invisible" : "opacity-100"
          }`}
        >
          <button
            type="button"
            onClick={() => handleNavClick("#companies")}
            className="relative inline-flex h-8 sm:h-10 items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-full bg-[var(--color-navy)] px-3 sm:px-4 text-[11px] sm:text-sm font-semibold text-white transition-colors duration-200 hover:bg-[var(--color-orange)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-blue)] after:content-[''] after:absolute after:-inset-y-1 after:inset-x-0 lg:after:hidden"
          >
            <span>{siteContent.nav.ctaLabel}</span>
          </button>

          <a
            href="https://wa.me/918976104646"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with us on WhatsApp"
            title="Chat on WhatsApp"
            className="relative inline-flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center shrink-0 rounded-full bg-[#25D366] text-white shadow-[0_3px_10px_rgba(37,211,102,0.30)] transition-all duration-200 hover:bg-[#1EBE5A] hover:-translate-y-px hover:shadow-[0_5px_14px_rgba(37,211,102,0.38)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-navy)] after:content-[''] after:absolute after:-inset-1 lg:after:hidden"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-4 w-4 sm:h-5 sm:w-5 shrink-0"
              aria-hidden="true"
            >
              <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.84 11.84 0 0 0 5.76 1.47h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.44Zm-8.46 18.33h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.38a9.86 9.86 0 0 1-1.51-5.27c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.9 6.99c0 5.46-4.44 9.91-9.9 9.91Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.5s1.07 2.9 1.22 3.1c.15.2 2.11 3.22 5.12 4.52.72.31 1.28.5 1.71.64.72.23 1.38.2 1.9.12.58-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
            </svg>
          </a>
        </nav>
      </div>
      </div>
    </header>
  );
}

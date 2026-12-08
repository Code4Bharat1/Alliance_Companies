"use client";

import { useEffect, useState } from "react";
import { siteContent } from "@/data/content";
import { scrollToSection, scrollToTop } from "@/lib/scroll";
import Logo from "@/components/ui/Logo";

const HIDDEN_HERO_LOGO_STYLE = { visibility: "hidden", opacity: 0 } as const;

export function Navbar() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [viewportMode, setViewportMode] = useState<"desktop" | "tablet" | "mobile">("desktop");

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

  const handleNavClick = (href: string) => {
    scrollToSection(href);
  };

  const isPinnedHeroMode = !reducedMotion;

  return (
    <header className="fixed top-0 left-0 right-0 z-[60] h-14 md:h-16 py-0 pointer-events-none">
        {/* Navbar frosted glassmorphism backdrop & specular border (sits below logo and controls) */}
        <div
          id="navbar-backdrop"
          className={`absolute inset-0 z-0 bg-white/65 backdrop-blur-xl backdrop-saturate-150 border-b border-white/50 shadow-[0_8px_30px_rgba(11,29,58,0.06),inset_0_1px_0_rgba(255,255,255,0.75)] supports-[backdrop-filter]:bg-white/62 ${
            isPinnedHeroMode ? "opacity-0" : "opacity-100"
          }`}
          aria-hidden="true"
        />

        <div className="relative z-20 mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-10 py-0">
          {/* Left: Dock target placeholder with fixed dimensions matching <Logo /> */}
          <div
            id="logo-dock"
            className="relative flex items-center pointer-events-auto"
            style={
              viewportMode !== "mobile"
                ? {
                    width: "170px",
                    height: "40px",
                    minWidth: "170px",
                    minHeight: "40px",
                  }
                : {
                    width: "130px",
                    height: "33px",
                    minWidth: "130px",
                    minHeight: "33px",
                  }
            }
          >
            {/* Single <Logo /> element: starts hidden on desktop pinned mode until Hero measures & fades in */}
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
                <Logo size={7} compact />
              ) : (
                <Logo size={8.5} />
              )}
            </a>
          </div>

          {/* Right: Our Companies CTA */}
          <nav
            id="navbar-cta"
            aria-label={siteContent.footer.navLabel}
            className={`flex items-center pointer-events-auto ${
              isPinnedHeroMode ? "opacity-0 invisible" : "opacity-100"
            }`}
          >
            <button
              type="button"
              onClick={() => handleNavClick("#companies")}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] lg:min-h-0 rounded-full bg-[var(--color-navy)] px-4 py-2.5 lg:py-2 text-xs sm:text-sm font-semibold text-white whitespace-nowrap transition-colors duration-200 hover:bg-[var(--color-orange)] cursor-pointer"
            >
              <span>{siteContent.nav.ctaLabel}</span>
            </button>
          </nav>
        </div>
      </header>
  );
}

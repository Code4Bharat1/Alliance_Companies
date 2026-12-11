"use client";

import { useEffect, useRef, useState } from "react";
import { siteContent } from "@/data/content";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLocomotiveScroll } from "@/lib/scroll";

export function Hero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const heroBgRef = useRef<HTMLDivElement | null>(null);
  const logoSlotRef = useRef<HTMLDivElement | null>(null);
  const hasRevealedLogoRef = useRef(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener("change", syncMotion);
    return () => mq.removeEventListener("change", syncMotion);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const mm = gsap.matchMedia();

    // MOBILE (<768px): Sequential entrance (Logo settles -> Heading -> Description -> Buttons)
    mm.add("(max-width: 767px)", () => {
      let cancelled = false;
      let innerCtx: gsap.Context | null = null;

      const runMobileSequence = async () => {
        if (document.fonts && document.fonts.ready) {
          try {
            await document.fonts.ready;
          } catch {
            // Proceed safely if font readiness rejects
          }
        }
        if (cancelled) return;

        const mobileBackdrop = document.getElementById("mobile-navbar-backdrop");
        const mobileLogoRow = document.getElementById("mobile-navbar-logo-row");
        const mobileNavRow = document.getElementById("mobile-navbar-nav-row");
        const statementEl = document.getElementById("statement");
        const statementBadge = statementEl?.querySelector("[data-statement-badge]");
        const statementHeading = document.getElementById("statement-heading");
        const statementSubcopy = statementEl?.querySelector("[data-statement-subcopy]");

        innerCtx = gsap.context(() => {
          const seq = gsap.timeline({ defaults: { overwrite: "auto" } });

          // Step 1 & 2: Logo enters at top and smoothly settles into its reserved space
          if (mobileLogoRow) {
            seq.fromTo(
              mobileLogoRow,
              { opacity: 0, y: -10, scale: 0.96 },
              {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.48,
                ease: "power3.out",
                clearProps: "transform",
              },
              0
            );
          }

          // Step 3: Badge & Heading gradually appear below after the logo settles
          const headingTargets = [statementBadge, statementHeading].filter(
            (el): el is Element => Boolean(el)
          );
          if (headingTargets.length > 0) {
            seq.fromTo(
              headingTargets,
              { opacity: 0, y: 18 },
              {
                opacity: 1,
                y: 0,
                duration: 0.52,
                stagger: 0.08,
                ease: "power3.out",
                clearProps: "transform",
              },
              0.42
            );
          }

          // Step 4: Description follows smoothly
          if (statementSubcopy) {
            seq.fromTo(
              statementSubcopy,
              { opacity: 0, y: 12 },
              {
                opacity: 1,
                y: 0,
                duration: 0.45,
                ease: "power2.out",
                clearProps: "transform",
              },
              0.68
            );
          }

          // Step 5: Header navigation row & buttons appear last
          if (mobileBackdrop) {
            seq.fromTo(
              mobileBackdrop,
              { opacity: 0 },
              {
                opacity: 1,
                duration: 0.38,
                ease: "power2.out",
              },
              0.9
            );
          }
          if (mobileNavRow) {
            seq.fromTo(
              mobileNavRow,
              { opacity: 0, y: 6 },
              {
                opacity: 1,
                y: 0,
                duration: 0.38,
                ease: "power2.out",
                clearProps: "transform",
              },
              0.92
            );
          }
        });
      };

      void runMobileSequence();

      return () => {
        cancelled = true;
        innerCtx?.revert();
      };
    });

    // DESKTOP & TABLET (>=768px): Existing pinned-hero logo flight into navbar dock
    mm.add("(min-width: 768px)", () => {
      const section = sectionRef.current;
      const heroBg = heroBgRef.current;
      const logoSlot = logoSlotRef.current;
      const brandLogo = document.getElementById("brand-logo");
      const logoDock = document.getElementById("logo-dock");
      const navbarBackdrop = document.getElementById("navbar-backdrop");
      const navbarSince = document.getElementById("navbar-since");
      const navbarCta = document.getElementById("navbar-cta");
      const statementEl = document.getElementById("statement");

      if (!section || !brandLogo || !logoDock || !logoSlot) return;

      let cancelled = false;
      let ctx: gsap.Context | null = null;
      let revealTween: gsap.core.Tween | null = null;

      const forceTop = () => {
        window.scrollTo(0, 0);
        const loco = getLocomotiveScroll();
        if (loco) {
          loco.scrollTo(0, { immediate: true, force: true });
        }
      };

      const setupPinnedHero = async () => {
        // 1. Scroll restoration & immediate scroll reset
        if ("scrollRestoration" in history) {
          history.scrollRestoration = "manual";
        }
        forceTop();

        // 2. Wait for fonts and logo image before measuring logo / dock rects
        if (document.fonts && document.fonts.ready) {
          try {
            await document.fonts.ready;
          } catch {
            // Proceed safely if font readiness rejects
          }
        }
        const logoImg = brandLogo.querySelector("img");
        if (logoImg && !logoImg.complete) {
          try {
            await logoImg.decode();
          } catch {
            // Proceed safely with explicit image dimensions
          }
        }
        if (cancelled) return;

        // Ensure scroll remains pinned at top right before measuring
        forceTop();

        // 3. Measure, set initial transforms via gsap.set, and build scrubbed timeline
        ctx = gsap.context(() => {
          const syncSlotDimensions = () => {
            const unscaledWidth = brandLogo.offsetWidth;
            const unscaledHeight = brandLogo.offsetHeight;
            if (!unscaledWidth || !unscaledHeight) return;
            const slotScale = logoSlot.offsetWidth / unscaledWidth;
            logoSlot.style.height = `${unscaledHeight * slotScale}px`;
          };

          const getHeroStart = () => {
            syncSlotDimensions();
            const unscaledWidth = brandLogo.offsetWidth || 1;
            const sectionRect = section.getBoundingClientRect();
            const slotRect = logoSlot.getBoundingClientRect();
            const startScale = slotRect.width / unscaledWidth;

            return {
              x: slotRect.left - sectionRect.left,
              y: slotRect.top - sectionRect.top,
              scale: startScale,
            };
          };

          const getDockTarget = () => {
            const unscaledWidth = brandLogo.offsetWidth || 1;
            const unscaledHeight = brandLogo.offsetHeight || 1;
            const dockRect = logoDock.getBoundingClientRect();
            const dockScale = dockRect.width / unscaledWidth;

            return {
              x: dockRect.left,
              y: dockRect.top + (dockRect.height - unscaledHeight * dockScale) / 2,
              scale: dockScale,
            };
          };

          const initialStart = getHeroStart();
          gsap.set(brandLogo, {
            x: initialStart.x,
            y: initialStart.y,
            scale: initialStart.scale,
            transformOrigin: "left top",
            force3D: true,
          });

          if (statementEl) {
            gsap.set(statementEl, { y: () => window.innerHeight });
          }

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "+=100%",
              pin: true,
              pinSpacing: false,
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          // Animate the single fixed <Logo size={64} /> from the flex placeholder into #logo-dock
          tl.fromTo(
            brandLogo,
            {
              x: () => getHeroStart().x,
              y: () => getHeroStart().y,
              scale: () => getHeroStart().scale,
              transformOrigin: "left top",
            },
            {
              x: () => getDockTarget().x,
              y: () => getDockTarget().y,
              scale: () => getDockTarget().scale,
              transformOrigin: "left top",
              ease: "none",
              force3D: true,
              duration: 1,
            },
            0
          );

          // Fade hero gradient out completely before Statement enters at 25%–90%
          if (heroBg) {
            tl.fromTo(
              heroBg,
              { opacity: 1 },
              {
                opacity: 0,
                ease: "none",
                duration: 0.25,
              },
              0
            );
          }

          // Statement rises cleanly from below (100svh -> 0) over 25% -> 90% of the timeline
          if (statementEl) {
            tl.fromTo(
              statementEl,
              { y: () => window.innerHeight },
              {
                y: 0,
                ease: "none",
                force3D: true,
                duration: 0.65,
              },
              0.25
            );
          }

          // Navbar background/border and CTA fade in over the last 40% as the logo arrives
          if (navbarBackdrop) {
            tl.fromTo(
              navbarBackdrop,
              { opacity: 0 },
              {
                opacity: 1,
                ease: "none",
                duration: 0.4,
              },
              0.6
            );
          }

          const navbarRevealTargets = [navbarSince, navbarCta].filter(
            (el): el is HTMLElement => el !== null
          );
          if (navbarRevealTargets.length > 0) {
            tl.fromTo(
              navbarRevealTargets,
              { autoAlpha: 0 },
              {
                autoAlpha: 1,
                ease: "none",
                duration: 0.4,
              },
              0.6
            );
          }
        });

        if (cancelled) {
          ctx?.revert();
          return;
        }

        // 4. Refresh ScrollTrigger ONCE with fonts & initial rects settled
        ScrollTrigger.refresh();
        if (cancelled) return;

        // 5. Reveal hero logo with a one-time 0.4s opacity fade (Strict-Mode idempotent)
        if (!hasRevealedLogoRef.current) {
          hasRevealedLogoRef.current = true;
          revealTween = gsap.fromTo(
            brandLogo,
            { visibility: "visible", opacity: 0 },
            {
              opacity: 1,
              duration: 0.4,
              ease: "power2.out",
              overwrite: "auto",
            }
          );
        } else {
          gsap.set(brandLogo, { visibility: "visible", opacity: 1 });
        }
      };

      void setupPinnedHero();

      return () => {
        cancelled = true;
        revealTween?.kill();
        ctx?.revert();
      };
    });

    return () => {
      mm.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-label={siteContent.hero.ariaLabel}
      className="relative z-10 flex w-full flex-col items-center justify-center pt-[calc(var(--header-h,104px)+20px)] pb-0 md:h-screen md:supports-[height:100svh]:h-[100svh] md:gap-[clamp(1.25rem,2.6vw,3rem)] md:pt-0 md:pb-10 lg:pb-12 overflow-hidden bg-transparent"
    >
      {/* Mobile (<768px) soft top gradient backdrop without bottom seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 md:hidden"
        style={{
          background:
            "linear-gradient(to bottom, rgba(247, 138, 0, 0.22) 0%, rgba(205, 155, 42, 0.05) 65%, transparent 100%)",
        }}
      />

      {/* Desktop & Tablet (>=768px) Hero-only symmetric gradient backdrop (fades out before Statement rises over Hero) */}
      <div
        ref={heroBgRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 hidden md:block"
        style={{ background: "var(--hero-bg-gradient)" }}
      />

      {/* Desktop & Tablet (>=768px) Logo slot: reserves exact space for the fixed logo (z-index 2); static heading only under reducedMotion */}
      {!reducedMotion && (
        <div
          ref={logoSlotRef}
          id="hero-logo-slot"
          className="hidden md:block relative z-[2] w-[clamp(280px,26vw,500px)] h-auto pointer-events-none"
          style={{ aspectRatio: "485 / 125" }}
          aria-hidden="true"
        />
      )}

      {reducedMotion && (
        <div
          className="relative z-[2] hidden md:flex flex-col items-center text-center px-6 gap-2"
        >
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-orange)]">
            {siteContent.brand.since}
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[var(--color-navy)] max-w-xl leading-[1.08]">
            {siteContent.brand.name}
          </h1>
        </div>
      )}
    </section>
  );
}

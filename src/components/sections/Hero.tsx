"use client";

import { useEffect, useRef, useState } from "react";
import { siteContent } from "@/data/content";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLocomotiveScroll } from "@/lib/scroll";
import { Marquee } from "@/components/ui/Marquee";

export function Hero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const heroBgRef = useRef<HTMLDivElement | null>(null);
  const marqueeRow1Ref = useRef<HTMLDivElement | null>(null);
  const marqueeRow2Ref = useRef<HTMLDivElement | null>(null);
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

    const section = sectionRef.current;
    const heroBg = heroBgRef.current;
    const marqueeRow1 = marqueeRow1Ref.current;
    const marqueeRow2 = marqueeRow2Ref.current;
    const logoSlot = logoSlotRef.current;
    const brandLogo = document.getElementById("brand-logo");
    const logoDock = document.getElementById("logo-dock");
    const navbarBackdrop = document.getElementById("navbar-backdrop");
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

        // 2. Wait for fonts before measuring logo / dock rects
        if (document.fonts && document.fonts.ready) {
          try {
            await document.fonts.ready;
          } catch {
            // Proceed safely if font readiness rejects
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

          // Marquee rows fade out completely by 55% of the timeline
          const marqueeFadeTargets = [marqueeRow1, marqueeRow2].filter(
            Boolean
          ) as HTMLElement[];

          if (marqueeFadeTargets.length) {
            tl.fromTo(
              marqueeFadeTargets,
              { opacity: 1 },
              {
                opacity: 0,
                ease: "none",
                duration: 0.55,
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

          if (navbarCta) {
            tl.fromTo(
              navbarCta,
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
  }, [reducedMotion]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-label={siteContent.hero.ariaLabel}
      className="relative z-10 flex h-screen supports-[height:100svh]:h-[100svh] w-full flex-col items-center justify-center gap-[clamp(1.2rem,4.5vh,3.5rem)] md:gap-[clamp(1.25rem,2.6vw,3rem)] overflow-hidden bg-transparent pb-6 sm:pb-10 lg:pb-12"
    >
      {/* Hero-only symmetric gradient backdrop (fades out before Statement rises over Hero) */}
      <div
        ref={heroBgRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: "var(--hero-bg-gradient)" }}
      />
      {/* 1. Marquee row 1 (italic serif, orange tint) */}
      <div
        ref={marqueeRow1Ref}
        className="relative md:-top-[clamp(24px,5vh,56px)] z-0 w-full"
      >
        <Marquee
          items={siteContent.hero.marqueeRow1}
          direction="left"
          variant="serif-accent"
        />
      </div>

      {/* 2. Logo slot: reserves exact space for the fixed <Logo /> (z-index 2) across desktop & mobile; static heading only under reducedMotion */}
      {!reducedMotion && (
        <div
          ref={logoSlotRef}
          id="hero-logo-slot"
          className="block relative z-[2] w-[min(560px,76vw,175svh)] md:w-[clamp(280px,26vw,500px)] md:h-auto pointer-events-none"
          style={{ aspectRatio: "20 / 4.6" }}
          aria-hidden="true"
        />
      )}

      {reducedMotion && (
        <div
          className="relative z-[2] flex flex-col items-center text-center px-6 gap-2"
        >
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-orange)]">
            {siteContent.brand.since}
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[var(--color-navy)] max-w-xl leading-[1.08]">
            {siteContent.brand.name}
          </h1>
        </div>
      )}

      {/* 3. Marquee row 2 (bold grey sans) */}
      <div
        ref={marqueeRow2Ref}
        className="relative md:top-[clamp(24px,5vh,56px)] z-0 w-full"
      >
        <Marquee
          items={siteContent.hero.marqueeRow2}
          direction="right"
          variant="sans-navy"
        />
      </div>
    </section>
  );
}

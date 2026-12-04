"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { PIN_LENGTH as JOURNEY_PIN_LENGTH } from "@/components/sections/JourneyGallery";

export const ENABLE_BG_TWEEN = true;

export const BG_CONFIG = {
  enableTween: ENABLE_BG_TWEEN,
  creamColor: "#F3F2EA",
  farOpacity: 0.1,
  nearOpacity: 0.16,
  parallax: {
    journeyFar: 0.18,
    journeyNear: 0.35,
    pageFarY: -0.08,
    pageNearY: -0.16,
  },
  idleDrift: {
    farX: 6,
    farY: 4,
    farDuration: 20,
    nearX: -6,
    nearY: -5,
    nearDuration: 22,
  },
  journeyPinLength: JOURNEY_PIN_LENGTH,
  journeyColourRange: {
    start: 0.05,
    end: 0.3,
  },
  transitionZone: {
    start: "top 80%",
    end: "top 20%",
  },
  footerZone: {
    start: "top 90%",
    end: "top 40%",
  },
  companiesPinMultiplier: 1.15,
  cssVars: {
    white: "--bg-stop-white",
    cream: "--bg-stop-cream",
    blue: "--bg-stop-blue",
    orange: "--bg-stop-orange",
    green: "--bg-stop-green",
  },
  fallbacks: {
    white: "#ffffff",
    cream: "#f3f2ea",
    blue: "#eef4fd",
    orange: "#fff4e6",
    green: "#eaf6ee",
  },
} as const;

function readCssStops() {
  const styles = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) =>
    styles.getPropertyValue(name).trim() || fallback;

  return {
    white: read(BG_CONFIG.cssVars.white, BG_CONFIG.fallbacks.white),
    cream: read(BG_CONFIG.cssVars.cream, BG_CONFIG.creamColor),
    blue: read(BG_CONFIG.cssVars.blue, BG_CONFIG.fallbacks.blue),
    orange: read(BG_CONFIG.cssVars.orange, BG_CONFIG.fallbacks.orange),
    green: read(BG_CONFIG.cssVars.green, BG_CONFIG.fallbacks.green),
  };
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

export function BackgroundLayer() {
  const layerRef = useRef<HTMLDivElement | null>(null);
  const farParallaxRef = useRef<HTMLDivElement | null>(null);
  const nearParallaxRef = useRef<HTMLDivElement | null>(null);
  const farDriftRef = useRef<HTMLDivElement | null>(null);
  const nearDriftRef = useRef<HTMLDivElement | null>(null);
  const [simpleArtworkMode, setSimpleArtworkMode] = useState(false);

  useEffect(() => {
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktopMq = window.matchMedia("(min-width: 1024px)");
    const sync = () => {
      setSimpleArtworkMode(motionMq.matches || !desktopMq.matches);
    };
    sync();
    motionMq.addEventListener("change", sync);
    desktopMq.addEventListener("change", sync);
    return () => {
      motionMq.removeEventListener("change", sync);
      desktopMq.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

    const stops = readCssStops();
    gsap.set(layer, { backgroundColor: stops.white });

    const bindInstantSwitch = (
      trigger: string,
      enterColor: string,
      backColor: string,
      start = "top 55%"
    ) => {
      ScrollTrigger.create({
        trigger,
        start,
        refreshPriority: -1,
        onEnter: () => gsap.set(layer, { backgroundColor: enterColor }),
        onLeaveBack: () => gsap.set(layer, { backgroundColor: backColor }),
      });
    };

    const bindInstantSectionSwitches = () => {
      if (!BG_CONFIG.enableTween) return;
      bindInstantSwitch("#journey", stops.cream, stops.white, "top 60%");
      bindInstantSwitch("#companies", stops.blue, stops.cream, "top 60%");
      // By position, not company id, so renaming/reordering companies can't break it
      bindInstantSwitch("#companies-stage > article:nth-child(2)", stops.orange, stops.blue);
      bindInstantSwitch("#companies-stage > article:nth-child(3)", stops.green, stops.orange);
      bindInstantSwitch("#companies-stage > article:nth-child(4)", stops.blue, stops.green);
      bindInstantSwitch("footer", stops.white, stops.blue, "top 75%");
    };

    if (prefersReducedMotion()) {
      const ctx = gsap.context(() => {
        bindInstantSectionSwitches();
      }, layerRef);
      return () => ctx.revert();
    }

    const mm = gsap.matchMedia();

    // Desktop (>=1024px): smooth colour morphs + dual-layer SVG parallax + subtle idle drift
    mm.add("(min-width: 1024px)", () => {
      const farParallax = farParallaxRef.current;
      const nearParallax = nearParallaxRef.current;
      const farDrift = farDriftRef.current;
      const nearDrift = nearDriftRef.current;

      if (farDrift) {
        gsap.to(farDrift, {
          x: BG_CONFIG.idleDrift.farX,
          y: BG_CONFIG.idleDrift.farY,
          duration: BG_CONFIG.idleDrift.farDuration,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          force3D: true,
        });
      }

      if (nearDrift) {
        gsap.to(nearDrift, {
          x: BG_CONFIG.idleDrift.nearX,
          y: BG_CONFIG.idleDrift.nearY,
          duration: BG_CONFIG.idleDrift.nearDuration,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          force3D: true,
        });
      }

      // Track baseline canvas start (p = 0) and end (p = 1) so parallax transitions seamlessly
      let startCanvasX = 0;
      let startCanvasY = 0;
      let endDeltaX = 0;
      let endDeltaY = 0;

      const sampleCanvasBounds = () => {
        const journeyTrigger = ScrollTrigger.getById("journey-pin");
        const canvasEl = document.getElementById("journey-canvas");
        if (!journeyTrigger || !canvasEl) return;

        const savedProgress = journeyTrigger.progress;
        const anim = journeyTrigger.animation;
        if (anim) {
          anim.progress(0);
          startCanvasX = Number(gsap.getProperty(canvasEl, "x")) || 0;
          startCanvasY = Number(gsap.getProperty(canvasEl, "y")) || 0;
          anim.progress(1);
          endDeltaX =
            (Number(gsap.getProperty(canvasEl, "x")) || 0) - startCanvasX;
          endDeltaY =
            (Number(gsap.getProperty(canvasEl, "y")) || 0) - startCanvasY;
          anim.progress(savedProgress);
        }
      };

      const setFarX = farParallax
        ? gsap.quickSetter(farParallax, "x", "px")
        : null;
      const setFarY = farParallax
        ? gsap.quickSetter(farParallax, "y", "px")
        : null;
      const setNearX = nearParallax
        ? gsap.quickSetter(nearParallax, "x", "px")
        : null;
      const setNearY = nearParallax
        ? gsap.quickSetter(nearParallax, "y", "px")
        : null;

      let lastKey = "";

      const updateParallax = () => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const scrollY = window.scrollY;
        const journeyTrigger = ScrollTrigger.getById("journey-pin");
        const canvasEl = document.getElementById("journey-canvas");

        let pageY = scrollY;
        let deltaCanvasX = 0;
        let deltaCanvasY = 0;

        if (journeyTrigger && canvasEl) {
          if (scrollY < journeyTrigger.start) {
            pageY = scrollY;
          } else if (scrollY <= journeyTrigger.end) {
            pageY = journeyTrigger.start;
            deltaCanvasX =
              (Number(gsap.getProperty(canvasEl, "x")) || 0) - startCanvasX;
            deltaCanvasY =
              (Number(gsap.getProperty(canvasEl, "y")) || 0) - startCanvasY;
          } else {
            const pinDist = journeyTrigger.end - journeyTrigger.start;
            pageY = scrollY - pinDist;
            deltaCanvasX = endDeltaX;
            deltaCanvasY = endDeltaY;
          }
        }

        // Artwork is 220vw x 320vh placed at left: -50vw, top: -20vh -> safe clamp bounds
        const minX = -0.7 * vw;
        const maxX = 0.5 * vw;
        const minY = -2.0 * vh;
        const maxY = 0.2 * vh;

        const farX = clamp(
          BG_CONFIG.parallax.journeyFar * deltaCanvasX,
          minX,
          maxX
        );
        const farY = clamp(
          BG_CONFIG.parallax.pageFarY * pageY +
            BG_CONFIG.parallax.journeyFar * deltaCanvasY,
          minY,
          maxY
        );
        const nearX = clamp(
          BG_CONFIG.parallax.journeyNear * deltaCanvasX,
          minX,
          maxX
        );
        const nearY = clamp(
          BG_CONFIG.parallax.pageNearY * pageY +
            BG_CONFIG.parallax.journeyNear * deltaCanvasY,
          minY,
          maxY
        );

        const key = `${farX.toFixed(1)},${farY.toFixed(1)},${nearX.toFixed(1)},${nearY.toFixed(1)}`;
        if (key === lastKey) return;
        lastKey = key;

        setFarX?.(farX);
        setFarY?.(farY);
        setNearX?.(nearX);
        setNearY?.(nearY);
      };

      const onRefresh = () => {
        sampleCanvasBounds();
        lastKey = "";
        updateParallax();
      };

      sampleCanvasBounds();
      updateParallax();
      ScrollTrigger.addEventListener("refresh", onRefresh);
      gsap.ticker.add(updateParallax);

      // Colour transitions (guarded by ENABLE_BG_TWEEN)
      if (BG_CONFIG.enableTween) {
        // Journey pin: #FFFFFF -> #F3F2EA between p 0.05 and 0.30, then hold #F3F2EA
        const journeyEl = document.getElementById("journey");
        if (journeyEl) {
          const journeyBgTl = gsap.timeline({
            scrollTrigger: {
              trigger: journeyEl,
              start: "top top",
              end: BG_CONFIG.journeyPinLength,
              scrub: true,
              invalidateOnRefresh: true,
              refreshPriority: -1,
            },
          });

          journeyBgTl
            .fromTo(
              layer,
              { backgroundColor: stops.white },
              {
                backgroundColor: stops.cream,
                ease: "none",
                immediateRender: false,
                duration:
                  BG_CONFIG.journeyColourRange.end -
                  BG_CONFIG.journeyColourRange.start,
              },
              BG_CONFIG.journeyColourRange.start
            )
            .set({}, {}, 1.0);
        }

        // Entering Companies Stack: #F3F2EA -> Company 1 #EEF4FD
        gsap.fromTo(
          layer,
          { backgroundColor: stops.cream },
          {
            backgroundColor: stops.blue,
            ease: "none",
            immediateRender: false,
            scrollTrigger: {
              trigger: "#companies",
              start: BG_CONFIG.transitionZone.start,
              end: BG_CONFIG.transitionZone.end,
              scrub: true,
              refreshPriority: -1,
            },
          }
        );

        // Pinned Companies Stack: Page 1 #EEF4FD -> Page 2 #FFF4E6 -> Page 3 #EAF6EE -> Page 4 #EEF4FD
        const stage = document.getElementById("companies-stage");
        if (stage) {
          const companiesTl = gsap.timeline({
            scrollTrigger: {
              trigger: stage,
              start: "top top",
              end: () =>
                `+=${window.innerHeight * 3 * BG_CONFIG.companiesPinMultiplier}`,
              scrub: true,
              invalidateOnRefresh: true,
              refreshPriority: -1,
            },
          });

          companiesTl
            .fromTo(
              layer,
              { backgroundColor: stops.blue },
              {
                backgroundColor: stops.orange,
                ease: "none",
                immediateRender: false,
                duration: 1,
              },
              0
            )
            .fromTo(
              layer,
              { backgroundColor: stops.orange },
              {
                backgroundColor: stops.green,
                ease: "none",
                immediateRender: false,
                duration: 1,
              },
              1
            )
            .fromTo(
              layer,
              { backgroundColor: stops.green },
              {
                backgroundColor: stops.blue,
                ease: "none",
                immediateRender: false,
                duration: 1,
              },
              2
            );
        }

        // Footer transition: #EEF4FD -> #FFFFFF
        gsap.fromTo(
          layer,
          { backgroundColor: stops.blue },
          {
            backgroundColor: stops.white,
            ease: "none",
            immediateRender: false,
            scrollTrigger: {
              trigger: "footer",
              start: BG_CONFIG.footerZone.start,
              end: BG_CONFIG.footerZone.end,
              scrub: true,
              refreshPriority: -1,
            },
          }
        );
      }

      return () => {
        ScrollTrigger.removeEventListener("refresh", onRefresh);
        gsap.ticker.remove(updateParallax);
      };
    });

    // Below 1024px: instant section colour switch, no parallax or drift
    mm.add("(max-width: 1023px)", () => {
      bindInstantSectionSwitches();
    });

    const refreshId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(refreshId);
      mm.revert();
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden"
      style={{ backgroundColor: "var(--bg-stop-white)" }}
    >
      {/* Far organic contour SVG layer (220vw x 320vh, opacity 0.10) */}
      <div
        ref={farParallaxRef}
        className="absolute -left-[50vw] -top-[20vh] w-[220vw] h-[320vh] will-change-transform"
        style={{ opacity: BG_CONFIG.farOpacity }}
      >
        <div ref={farDriftRef} className="h-full w-full will-change-transform">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/topo-far.svg"
            alt=""
            className="h-full w-full block select-none"
          />
        </div>
      </div>

      {/* Near organic contour SVG layer (220vw x 320vh, opacity 0.16; hidden on mobile/reduced-motion) */}
      {!simpleArtworkMode && (
        <div
          ref={nearParallaxRef}
          className="hidden lg:block absolute -left-[50vw] -top-[20vh] w-[220vw] h-[320vh] will-change-transform"
          style={{ opacity: BG_CONFIG.nearOpacity }}
        >
          <div
            ref={nearDriftRef}
            className="h-full w-full will-change-transform"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/topo-near.svg"
              alt=""
              className="h-full w-full block select-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}

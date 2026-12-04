"use client";

import { useEffect, type ReactNode } from "react";
import LocomotiveScroll from "locomotive-scroll";
import "locomotive-scroll/locomotive-scroll.css";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { setLocomotiveScroll } from "@/lib/scroll";

interface SmoothScrollProps {
  children: ReactNode;
}

export function SmoothScroll({ children }: SmoothScrollProps) {
  useEffect(() => {
    if (prefersReducedMotion()) {
      ScrollTrigger.refresh();
      return;
    }

    let customTickerFn: (() => void) | null = null;

    const locomotive = new LocomotiveScroll({
      lenisOptions: {
        lerp: 0.085,
        wheelMultiplier: 0.8,
        smoothWheel: true,
        touchMultiplier: 1.5,
      },
      scrollCallback: () => {
        ScrollTrigger.update();
      },
      initCustomTicker: (render) => {
        customTickerFn = render;
        gsap.ticker.add(render);
      },
      destroyCustomTicker: (render) => {
        gsap.ticker.remove(render);
        if (customTickerFn === render) {
          customTickerFn = null;
        }
      },
    });

    gsap.ticker.lagSmoothing(0);
    setLocomotiveScroll(locomotive);
    locomotive.scrollTo(0, { immediate: true, force: true });

    const refreshAll = () => {
      ScrollTrigger.refresh();
      locomotive.resize();
    };

    window.addEventListener("load", refreshAll);

    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) refreshAll();
      });
    }

    const refreshTimer = window.setTimeout(refreshAll, 150);

    return () => {
      cancelled = true;
      window.clearTimeout(refreshTimer);
      window.removeEventListener("load", refreshAll);
      if (customTickerFn) {
        gsap.ticker.remove(customTickerFn);
        customTickerFn = null;
      }
      locomotive.destroy();
      setLocomotiveScroll(null);
    };
  }, []);

  return <>{children}</>;
}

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

    let cancelled = false;
    let customTickerFn: (() => void) | null = null;
    let refreshTimer: number | null = null;
    let pendingLateRefresh = false;

    const scheduleDebouncedRefresh = () => {
      if (cancelled) return;
      if (window.scrollY <= 0) {
        pendingLateRefresh = true;
        return;
      }
      pendingLateRefresh = false;
      if (refreshTimer !== null) {
        window.clearTimeout(refreshTimer);
      }
      refreshTimer = window.setTimeout(() => {
        if (!cancelled && window.scrollY > 0) {
          ScrollTrigger.refresh();
        }
      }, 300);
    };

    const locomotive = new LocomotiveScroll({
      lenisOptions: {
        lerp: 0.085,
        wheelMultiplier: 0.8,
        smoothWheel: true,
        touchMultiplier: 1.5,
      },
      scrollCallback: () => {
        ScrollTrigger.update();
        if (pendingLateRefresh && window.scrollY > 0) {
          scheduleDebouncedRefresh();
        }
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

    const onLateLoad = () => {
      if (cancelled) return;
      locomotive.resize();
      scheduleDebouncedRefresh();
    };

    window.addEventListener("load", onLateLoad);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) locomotive.resize();
      });
    }

    return () => {
      cancelled = true;
      if (refreshTimer !== null) {
        window.clearTimeout(refreshTimer);
      }
      window.removeEventListener("load", onLateLoad);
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

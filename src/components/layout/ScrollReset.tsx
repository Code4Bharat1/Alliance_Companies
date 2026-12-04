"use client";

import { useEffect, useLayoutEffect } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { getLocomotiveScroll } from "@/lib/scroll";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function forceScrollTop() {
  if (typeof window === "undefined") return;
  window.scrollTo(0, 0);
  const locomotive = getLocomotiveScroll();
  if (locomotive) {
    locomotive.scrollTo(0, { immediate: true, force: true });
  }
}

export function ScrollReset() {
  useIsomorphicLayoutEffect(() => {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }

    ScrollTrigger.clearScrollMemory("manual");

    if (window.location.hash) {
      history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );
    }

    forceScrollTop();
  }, []);

  useEffect(() => {
    let cancelled = false;

    const resetAndRefresh = () => {
      if (cancelled) return;
      forceScrollTop();
      ScrollTrigger.refresh();
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(resetAndRefresh);
    }

    const onLoad = () => {
      resetAndRefresh();
    };

    const onBeforeExit = () => {
      window.scrollTo(0, 0);
    };

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        resetAndRefresh();
      }
    };

    window.addEventListener("load", onLoad);
    window.addEventListener("pagehide", onBeforeExit);
    window.addEventListener("beforeunload", onBeforeExit);
    window.addEventListener("pageshow", onPageShow);

    return () => {
      cancelled = true;
      window.removeEventListener("load", onLoad);
      window.removeEventListener("pagehide", onBeforeExit);
      window.removeEventListener("beforeunload", onBeforeExit);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  return null;
}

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
    const onBeforeExit = () => {
      window.scrollTo(0, 0);
    };

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        forceScrollTop();
      }
    };

    window.addEventListener("pagehide", onBeforeExit);
    window.addEventListener("beforeunload", onBeforeExit);
    window.addEventListener("pageshow", onPageShow);

    return () => {
      window.removeEventListener("pagehide", onBeforeExit);
      window.removeEventListener("beforeunload", onBeforeExit);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  return null;
}

"use client";

import type LocomotiveScroll from "locomotive-scroll";

let locomotiveInstance: LocomotiveScroll | null = null;
let programmaticTarget: string | null = null;
let programmaticActive = false;
let programmaticTimer: number | null = null;
let programmaticReleaseHook: (() => void) | null = null;

export function setLocomotiveScroll(instance: LocomotiveScroll | null) {
  locomotiveInstance = instance;
}

export function getLocomotiveScroll(): LocomotiveScroll | null {
  return locomotiveInstance;
}

export function registerProgrammaticScrollHook(fn: (() => void) | null) {
  programmaticReleaseHook = fn;
}

export function isProgrammaticNavigation(excludeHref?: string): boolean {
  if (!programmaticActive) return false;
  if (excludeHref && programmaticTarget === excludeHref) return false;
  return true;
}

function beginProgrammaticNavigation(targetHref: string | null, clearMs = 1350) {
  if (typeof window === "undefined") return;
  programmaticTarget = targetHref;
  programmaticActive = true;
  if (programmaticTimer !== null) {
    window.clearTimeout(programmaticTimer);
    programmaticTimer = null;
  }
  programmaticReleaseHook?.();
  programmaticTimer = window.setTimeout(() => {
    programmaticActive = false;
    programmaticTarget = null;
    programmaticTimer = null;
  }, clearMs);
}

function finishProgrammaticNavigation() {
  if (typeof window !== "undefined" && programmaticTimer !== null) {
    window.clearTimeout(programmaticTimer);
    programmaticTimer = null;
  }
  programmaticActive = false;
  programmaticTarget = null;
}

export function scrollToTop() {
  if (typeof window === "undefined") return;
  beginProgrammaticNavigation("#hero");
  if (locomotiveInstance) {
    locomotiveInstance.scrollTo(0, {
      duration: 1.1,
      force: true,
      onComplete: finishProgrammaticNavigation,
    });
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

export function scrollToSection(href: string) {
  if (typeof window === "undefined") return;
  if (href === "#hero") {
    scrollToTop();
    return;
  }

  const target = document.querySelector(href);
  if (!target) return;

  beginProgrammaticNavigation(href);

  const navOffset =
    href === "#statement" || href === "#journey"
      ? -(window.innerWidth >= 768 ? 64 : 56)
      : 0;

  if (locomotiveInstance) {
    locomotiveInstance.scrollTo(target as HTMLElement, {
      offset: navOffset,
      duration: 1.1,
      force: true,
      onComplete: finishProgrammaticNavigation,
    });
  } else {
    target.scrollIntoView({ behavior: "smooth" });
  }
}

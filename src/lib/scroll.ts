"use client";

import type LocomotiveScroll from "locomotive-scroll";

let locomotiveInstance: LocomotiveScroll | null = null;

export function setLocomotiveScroll(instance: LocomotiveScroll | null) {
  locomotiveInstance = instance;
}

export function getLocomotiveScroll(): LocomotiveScroll | null {
  return locomotiveInstance;
}

export function scrollToTop() {
  if (typeof window === "undefined") return;
  if (locomotiveInstance) {
    locomotiveInstance.scrollTo(0, { duration: 1.1 });
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

export function scrollToSection(href: string) {
  if (typeof window === "undefined") return;
  const target = document.querySelector(href);
  if (!target) return;

  if (locomotiveInstance) {
    locomotiveInstance.scrollTo(target as HTMLElement, {
      offset: 0,
      duration: 1.1,
    });
  } else {
    target.scrollIntoView({ behavior: "smooth" });
  }
}

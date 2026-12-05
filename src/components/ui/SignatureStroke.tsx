"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

interface SignatureStrokeProps {
  variant?: "hero" | "mini";
  color?: string;
  className?: string;
  animateOnMount?: boolean;
}

export function SignatureStroke({
  variant = "hero",
  color = "var(--color-orange)",
  className = "",
  animateOnMount = true,
}: SignatureStrokeProps) {
  const pathRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;

    const length = path.getTotalLength();
    if (prefersReducedMotion() || !animateOnMount) {
      path.style.strokeDasharray = `${length}`;
      path.style.strokeDashoffset = "0";
      return;
    }

    const mm = gsap.matchMedia();

    if (variant === "hero") {
      mm.add("all", () => {
        gsap.set(path, {
          strokeDasharray: length,
          strokeDashoffset: length,
        });
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: 1.5,
          delay: 0.25,
          ease: "power3.out",
        });
      });
    } else {
      mm.add("(max-width: 1023px)", () => {
        gsap.set(path, {
          strokeDasharray: length,
          strokeDashoffset: length,
        });
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: path,
            start: "top 88%",
            once: true,
          },
        });
      });
    }

    return () => mm.revert();
  }, [variant, animateOnMount]);

  if (variant === "mini") {
    return (
      <svg
        viewBox="0 0 120 26"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`h-5 w-24 ${className}`}
        aria-hidden="true"
      >
        <path
          ref={pathRef}
          d="M4 18C26 7 44 4 64 13C82 21 96 8 116 6"
          stroke={color}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 540 160"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`h-full w-full pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <path
        ref={pathRef}
        d="M18 116C88 148 164 40 246 72C312 98 358 142 426 88C466 56 498 36 526 24"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

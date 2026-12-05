"use client";

import { useEffect, useRef } from "react";
import { siteContent } from "@/data/content";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { SplitText } from "@/components/ui/SplitText";

function getLayoutTop(el: HTMLElement): number {
  let top = 0;
  let curr: HTMLElement | null = el;
  while (curr) {
    top += curr.offsetTop;
    curr = curr.offsetParent as HTMLElement | null;
  }
  return top;
}

export function Statement() {
  const headlineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const headline = headlineRef.current;
    if (!headline || prefersReducedMotion()) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const words = headline.querySelectorAll<HTMLElement>(".split-word");
      if (!words.length) return;

      gsap.fromTo(
        words,
        { opacity: 0.22 },
        {
          opacity: 1,
          duration: 0.5,
          stagger: 0.04,
          ease: "none",
          scrollTrigger: {
            trigger: headline,
            start: () =>
              Math.max(0, getLayoutTop(headline) - window.innerHeight * 0.85),
            end: () =>
              getLayoutTop(headline) +
              headline.offsetHeight -
              window.innerHeight * 0.5,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        }
      );
    });

    mm.add("(max-width: 1023px)", () => {
      const words = headline.querySelectorAll<HTMLElement>(".split-word");
      if (!words.length) return;

      gsap.fromTo(
        words,
        { opacity: 0.22 },
        {
          opacity: 1,
          duration: 0.5,
          stagger: 0.04,
          ease: "none",
          scrollTrigger: {
            trigger: headline,
            start: "top 85%",
            end: "bottom 55%",
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        }
      );
    });

    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    }

    return () => {
      cancelled = true;
      mm.revert();
    };
  }, []);

  return (
    <section
      id="statement"
      aria-labelledby="statement-heading"
      className="relative z-20 bg-transparent pt-20 sm:pt-24 md:pt-[88px] pb-[10vh] px-6 sm:px-10"
    >
      <div className="mx-auto max-w-5xl text-center flex flex-col items-center gap-8 sm:gap-10">
        {/* Since 2011 laurel badge */}
        <div className="inline-flex items-center gap-2.5 rounded-full border border-[var(--color-border)] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-navy)]">
          {/* Left laurel sprig */}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-4 w-4 text-[var(--color-orange)]"
            aria-hidden="true"
          >
            <path
              d="M15 19C10 18 7 14 7 9C7 7 7.5 5.2 8.5 4M7.2 12.5C5.2 12.2 4 10.7 4 8.8C5.8 9 7 10.3 7.2 12.5ZM8.8 16C6.6 16.2 5 15 4.6 13.2C6.4 13 8 14.1 8.8 16ZM8.3 8.5C6.8 7.5 6.4 5.6 7.2 4C8.8 4.8 9.2 6.8 8.3 8.5Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{siteContent.statement.badge}</span>
          {/* Right laurel sprig */}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-4 w-4 text-[var(--color-orange)]"
            aria-hidden="true"
          >
            <path
              d="M9 19C14 18 17 14 17 9C17 7 16.5 5.2 15.5 4M16.8 12.5C18.8 12.2 20 10.7 20 8.8C18.2 9 17 10.3 16.8 12.5ZM15.2 16C17.4 16.2 19 15 19.4 13.2C17.6 13 16 14.1 15.2 16ZM15.7 8.5C17.2 7.5 17.6 5.6 16.8 4C15.2 4.8 14.8 6.8 15.7 8.5Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div id="statement-heading" ref={headlineRef}>
          <SplitText
            lines={siteContent.statement.lines}
            className="text-[clamp(2rem,5.2vw,4.5rem)] leading-[1.08] tracking-tight"
          />
        </div>

        <p className="max-w-2xl text-base sm:text-lg lg:text-xl text-[var(--color-navy-muted)] leading-relaxed">
          {siteContent.statement.subcopy}
        </p>
      </div>
    </section>
  );
}

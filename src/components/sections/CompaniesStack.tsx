"use client";

import { useEffect, useRef } from "react";
import { siteContent } from "@/data/content";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { CompanyCard } from "@/components/ui/CompanyCard";

export function CompaniesStack() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || prefersReducedMotion()) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const sheets = gsap.utils.toArray<HTMLElement>(".company-sheet", stage);
      if (sheets.length < 2) return;

      // Stack cards cleanly on top of sheet 0
      gsap.set(sheets, {
        position: "absolute",
        inset: 0,
        yPercent: (i: number) => (i === 0 ? 0 : 100),
        opacity: (i: number) => (i === 0 ? 1 : 0),
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: () => `+=${window.innerHeight * (sheets.length - 1) * 1.15}`,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      sheets.forEach((sheet, idx) => {
        if (idx === 0) return;
        const prevSheet = sheets[idx - 1];
        const prevInner = prevSheet.querySelector<HTMLElement>(
          ".company-sheet-inner"
        );

        const stepStart = idx - 1;

        tl.to(
          sheet,
          {
            yPercent: 0,
            opacity: 1,
            ease: "none",
            duration: 1,
          },
          stepStart
        );

        tl.to(
          prevSheet,
          {
            scale: 0.94,
            opacity: 0,
            ease: "none",
            duration: 0.65,
          },
          stepStart
        );

        if (prevInner) {
          tl.to(
            prevInner,
            {
              y: -24,
              ease: "none",
              duration: 0.8,
            },
            stepStart
          );
        }
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="companies"
      ref={sectionRef}
      aria-labelledby="companies-heading"
      className="relative z-10 bg-transparent"
    >
      {/* Intro band above stacked full-viewport pages */}
      <div className="mx-auto max-w-7xl px-6 sm:px-10 pt-[14vh] pb-12 sm:pb-14">
        <div className="max-w-3xl space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-green)]">
            {siteContent.companiesSection.eyebrow}
          </p>
          <h2
            id="companies-heading"
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[var(--color-navy)] leading-[1.05]"
          >
            {siteContent.companiesSection.title}
          </h2>
          <p className="text-base sm:text-lg text-[var(--color-navy-muted)] leading-relaxed">
            {siteContent.companiesSection.subtitle}
          </p>
        </div>
      </div>

      {/* Stacked overlapping pages stage (pinned on lg+, natural stack on mobile/tablet) */}
      <div
        id="companies-stage"
        ref={stageRef}
        className="relative w-full lg:h-[100svh] lg:overflow-hidden flex flex-col lg:block"
      >
        {siteContent.companies.map((company, index) => (
          <CompanyCard
            key={company.id}
            company={company}
            index={index}
            totalLabel={siteContent.companiesSection.totalLabel}
            visitLabel={siteContent.companiesSection.visitLabel}
            servicesLabel={siteContent.companiesSection.servicesLabel}
          />
        ))}
      </div>
    </section>
  );
}

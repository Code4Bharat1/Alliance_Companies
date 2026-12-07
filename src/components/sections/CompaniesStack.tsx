"use client";

import { useEffect, useRef } from "react";
import { siteContent } from "@/data/content";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { CompanyCard } from "@/components/ui/CompanyCard";
import { CompaniesChapters } from "@/components/sections/CompaniesChapters";
import {
  MilestoneHeading,
  MilestoneSubtitle,
} from "@/components/ui/MilestoneHeading";

export function CompaniesStack() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage || prefersReducedMotion()) return;

    const mm = gsap.matchMedia();

    // Mobile / Tablet (<1024px): natural vertical flow, per-card once-only reveals
    mm.add("(max-width: 1023px)", () => {
      const introItems = gsap.utils.toArray<HTMLElement>(
        ".companies-mobile-intro",
        section
      );
      if (introItems.length) {
        gsap.set(introItems, { opacity: 0, y: 20 });
        ScrollTrigger.create({
          trigger: introItems[0],
          start: "top 88%",
          once: true,
          onEnter: () => {
            gsap.to(introItems, {
              opacity: 1,
              y: 0,
              duration: 0.6,
              stagger: 0.06,
              ease: "power3.out",
              clearProps: "transform",
            });
          },
        });
      }

      const sheets = gsap.utils.toArray<HTMLElement>(".company-sheet", stage);
      sheets.forEach((sheet) => {
        const imageEl = sheet.querySelector<HTMLElement>(".company-card-image");
        const textItems = gsap.utils.toArray<HTMLElement>(
          ".company-card-stagger",
          sheet
        );
        const ctaEl = sheet.querySelector<HTMLElement>(".company-card-cta");

        if (imageEl) gsap.set(imageEl, { opacity: 0, y: 24 });
        if (textItems.length) gsap.set(textItems, { opacity: 0, y: 18 });
        if (ctaEl) gsap.set(ctaEl, { opacity: 0, y: 14 });

        const cardTl = gsap.timeline({ paused: true });

        if (imageEl) {
          cardTl.to(
            imageEl,
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              ease: "power3.out",
              clearProps: "transform",
            },
            0
          );
        }

        if (textItems.length) {
          cardTl.to(
            textItems,
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              stagger: 0.06,
              ease: "power3.out",
              clearProps: "transform",
            },
            0.08
          );
        }

        if (ctaEl) {
          cardTl.to(
            ctaEl,
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              ease: "power3.out",
              clearProps: "transform",
            },
            0.28
          );
        }

        ScrollTrigger.create({
          trigger: sheet,
          start: "top 85%",
          once: true,
          onEnter: () => cardTl.play(),
        });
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
      {/* Mobile / Tablet (<1024px) header block */}
      <div className="lg:hidden mx-auto max-w-7xl px-6 sm:px-10 pt-[14vh] pb-12 sm:pb-14">
        <div className="max-w-3xl space-y-4">
          <p className="companies-mobile-intro text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-green)]">
            {siteContent.companiesSection.eyebrow}
          </p>
          <h2 className="companies-mobile-intro text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--color-navy)] leading-[1.05]">
            <MilestoneHeading />
          </h2>
          <p className="companies-mobile-intro text-base sm:text-lg text-[var(--color-navy-muted)] leading-relaxed">
            <MilestoneSubtitle />
          </p>
        </div>
      </div>

      {/* Mobile / Tablet (<1024px): existing natural vertical CompanyCard stack */}
      <div
        id="companies-stage"
        ref={stageRef}
        className="lg:hidden relative w-full flex flex-col"
      >
        {siteContent.companies.map((company, index) => (
          <CompanyCard
            key={company.id}
            company={company}
            index={index}
            visitLabel={siteContent.companiesSection.visitLabel}
          />
        ))}
      </div>

      {/* Desktop (>=1024px): pinned CompaniesChapters colour-flood scenes */}
      <CompaniesChapters />
    </section>
  );
}

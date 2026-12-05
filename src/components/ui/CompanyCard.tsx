"use client";

import Image from "next/image";
import type { CompanyItem } from "@/data/content";

interface CompanyCardProps {
  company: CompanyItem;
  visitLabel: string;
  index: number;
}

export function CompanyCard({
  company,
  visitLabel,
  index,
}: CompanyCardProps) {
  return (
    <article
      id={company.id}
      aria-labelledby={`company-title-${company.id}`}
      className="company-sheet relative w-full lg:h-[100svh] flex items-center bg-transparent overflow-hidden"
      style={{
        zIndex: 10 + index,
      }}
    >
      <div className="company-sheet-inner mx-auto w-full max-w-7xl px-6 sm:px-10 lg:px-14 py-14 lg:pt-16 lg:pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left column: details */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div className="company-card-stagger space-y-3">
              <h3
                id={`company-title-${company.id}`}
                className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--color-navy)] leading-[1.03]"
              >
                {company.name}
              </h3>
              <p className="text-xl sm:text-2xl font-medium text-[var(--color-navy)] leading-snug">
                {company.taglinePrefix}
                <span
                  className="font-serif italic font-normal text-2xl sm:text-3xl"
                  style={{ color: company.accentVar }}
                >
                  {company.taglineAccent}
                </span>
              </p>
            </div>

            <p className="company-card-stagger text-base sm:text-lg text-[var(--color-navy-muted)] leading-relaxed max-w-xl">
              {company.description}
            </p>

            <div className="company-card-cta pt-2">
              <a
                href={company.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-3 rounded-full px-6 py-3.5 text-sm sm:text-base font-semibold text-white transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-offset-4"
                style={{ backgroundColor: company.accentVar }}
              >
                <span>{visitLabel}</span>
                <svg
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M3.5 12.5L12.5 3.5M12.5 3.5H5.5M12.5 3.5V10.5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </div>
          </div>

          {/* Right column: company logo */}
          <div className="company-card-image lg:col-span-6">
            <div className="relative aspect-[4/3] lg:aspect-[5/4] w-full overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white">
              <div className="absolute inset-x-[15%] inset-y-[25%]">
                <Image
                  src={company.logo}
                  alt={`${company.name} logo`}
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 70vw, 34vw"
                  className="object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

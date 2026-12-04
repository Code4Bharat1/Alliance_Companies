"use client";

import Image from "next/image";
import type { CompanyItem } from "@/data/content";

interface CompanyCardProps {
  company: CompanyItem;
  totalLabel: string;
  visitLabel: string;
  servicesLabel: string;
  index: number;
}

export function CompanyCard({
  company,
  totalLabel,
  visitLabel,
  servicesLabel,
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
            <div className="flex items-center gap-4">
              <span
                className="inline-flex items-center justify-center rounded-full px-3.5 py-1 text-xs font-semibold tracking-widest uppercase text-white"
                style={{ backgroundColor: company.accentVar }}
              >
                {company.number} / {totalLabel}
              </span>
              <span
                className="h-px flex-1 max-w-[120px] bg-[var(--color-border)]"
                aria-hidden="true"
              />
            </div>

            <div className="space-y-3">
              <h3
                id={`company-title-${company.id}`}
                className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[var(--color-navy)] leading-[1.03]"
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

            <p className="text-base sm:text-lg text-[var(--color-navy-muted)] leading-relaxed max-w-xl">
              {company.description}
            </p>

            <div className="space-y-3 pt-1">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-navy-subtle)]">
                {servicesLabel}
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {company.services.map((service) => (
                  <li
                    key={service}
                    className="flex items-start gap-2.5 text-sm sm:text-[15px] text-[var(--color-navy)] leading-snug"
                  >
                    <span
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: company.accentVar }}
                      aria-hidden="true"
                    />
                    <span>{service}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2">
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

          {/* Right column: visual */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] lg:aspect-[5/4] w-full overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white">
              <Image
                src={company.image}
                alt={company.alt}
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
              <div
                className="absolute bottom-4 left-4 rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wider uppercase bg-white/90 text-[var(--color-navy)] backdrop-blur-sm"
                aria-hidden="true"
              >
                {company.number} · {company.name}
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

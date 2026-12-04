"use client";

import { siteContent } from "@/data/content";
import { scrollToSection } from "@/lib/scroll";
import Logo from "@/components/ui/Logo";

export function Footer() {
  return (
    <footer className="relative z-30 bg-[var(--color-bg)] border-t border-[var(--color-border)]">
      <div className="mx-auto max-w-7xl px-6 sm:px-10 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[var(--color-border)]">
          {/* Brand */}
          <div className="md:col-span-5 space-y-4">
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("#hero");
              }}
              aria-label={siteContent.brand.name}
              className="inline-block"
            >
              <Logo size={9} />
            </a>
            <p className="text-sm sm:text-base text-[var(--color-navy-muted)] max-w-sm leading-relaxed">
              {siteContent.footer.tagline}
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-navy-subtle)]">
              {siteContent.footer.navLabel}
            </p>
            <ul className="space-y-2.5">
              {siteContent.nav.menuLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(link.href);
                    }}
                    className="text-sm font-medium text-[var(--color-navy)] hover:text-[var(--color-orange)] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* 4 Companies */}
          <div className="md:col-span-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-navy-subtle)]">
              {siteContent.footer.companiesLabel}
            </p>
            <ul className="space-y-2.5">
              {siteContent.companies.map((company) => (
                <li key={company.id}>
                  <a
                    href={company.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2.5 text-sm font-medium text-[var(--color-navy)] hover:underline"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: company.accentVar }}
                      aria-hidden="true"
                    />
                    <span>{company.name}</span>
                    <span
                      className="text-xs text-[var(--color-navy-subtle)] transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    >
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs sm:text-sm text-[var(--color-navy-subtle)]">
          <p>{siteContent.footer.copyright}</p>
          <p>{siteContent.brand.since}</p>
        </div>
      </div>
    </footer>
  );
}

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
              className="inline-flex items-center min-h-[44px] lg:inline-block lg:min-h-0"
            >
              <Logo size={9} />
            </a>
            <p className="text-sm sm:text-base text-[var(--color-navy-muted)] max-w-sm leading-relaxed">
              {siteContent.footer.tagline}
            </p>
            <div className="pt-1">
              <a
                href="https://wa.me/918976104646"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp with 8976104646"
                className="group inline-flex items-center gap-2.5 min-h-[44px] lg:min-h-0 rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-semibold text-[var(--color-navy)] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#25D366]/60 hover:shadow-sm"
              >
                <span
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#25D366] text-white shrink-0"
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  >
                    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.84 11.84 0 0 0 5.76 1.47h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.44Zm-8.46 18.33h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.38a9.86 9.86 0 0 1-1.51-5.27c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.9 6.99c0 5.46-4.44 9.91-9.9 9.91Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.5s1.07 2.9 1.22 3.1c.15.2 2.11 3.22 5.12 4.52.72.31 1.28.5 1.71.64.72.23 1.38.2 1.9.12.58-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
                  </svg>
                </span>
                <span>Chat on WhatsApp</span>
                <span
                  className="text-xs text-[var(--color-navy-subtle)] transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                >
                  ↗
                </span>
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-navy-subtle)]">
              {siteContent.footer.navLabel}
            </p>
            <ul className="space-y-0 lg:space-y-2.5">
              {siteContent.nav.menuLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(link.href);
                    }}
                    className="inline-flex items-center min-h-[44px] lg:min-h-0 text-sm font-medium text-[var(--color-navy)] hover:text-[var(--color-orange)] transition-colors"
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
            <ul className="space-y-0 lg:space-y-2.5">
              {siteContent.companies.map((company) => (
                <li key={company.id}>
                  <a
                    href={company.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2.5 min-h-[44px] lg:min-h-0 text-sm font-medium text-[var(--color-navy)] hover:underline"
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

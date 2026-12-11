"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { gsap, Observer, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import {
  getLocomotiveScroll,
  isProgrammaticNavigation,
  registerProgrammaticScrollHook,
} from "@/lib/scroll";
import {
  MilestoneHeading,
  MilestoneSubtitle,
} from "@/components/ui/MilestoneHeading";
import {
  siteContent,
  type CompanyItem,
  type EraTheme,
  type EraThemeKey,
  type TimelineCompanyKey,
  type TimelineItem,
} from "@/data/content";

// ============================================================================
// Tunable Era Timeline Configuration (One-scroll-one-slide Observer + Center Opening)
// ============================================================================
const FIXED_PIN_VH = 60;

const CONFIG = {
  CONTENT_ENABLED: true,
  ENABLE_RAIL: true,
  ENABLE_YEAR_SNAP: true,
  ERA_WASH_MODE: "deep" as "deep" | "tint",

  navbarHeight: 64,
  sheet: {
    marginTop: "-100svh",
    slideDistance: "calc(100svh - 64px)",
    topRadiusPx: 32,
    shadow: "0 -24px 60px -30px rgba(11,31,58,0.35)",
    shadowCleared: "0 0px 0px 0px rgba(11,31,58,0)",
    radiusZeroStartFrac: 0.85,
  },
  header: {
    paddingTopVh: 6,
    slideOutFracOfMoveLeft: 0.4,
    slideOutEase: "power2.inOut",
  },
  rail: {
    heightPx: 56,
    bottomGapPx: 14,
    sidePaddingVw: 3,
    labelPx: 12,
    dotSizePx: 9,
  },
  timing: {
    introHoldVh: 20,
    moveLeftScrollVh: 60,
    yearStepVh: 15,
    chapterTransitionVh: 14,
    breakVh: 38,
    finaleVh: 40,
    exitReleaseVh: 20,
    moveEase: "power2.inOut",
    fallInDurationSec: 0.28,
    fallInStaggerSec: 0.032,
    fallInTiltDeg: -8,
    fallInEase: "power2.out",
    fallOutDurationSec: 0.18,
    fallOutTiltDeg: 6,
    fallOutEase: "power2.in",
  },
  snap: {
    duration: { min: 0.25, max: 0.45 },
    delay: 0.04,
    inertia: false,
  },
  opening: {
    centerWidthVw: 62,
    leftWidthVw: 40,
    leftPaddingVw: 3,
    trimMarginBlockEm: "-0.08em",
    outlineStrokePx: 3,
    entrance: {
      triggerStart: "top 60%",
      headerDuration: 0.7,
      headerStagger: 0.08,
      headerEase: "power3.out",
      digitDuration: 1.0,
      digitStagger: 0.1,
      digitEase: "power4.out",
      pulseDuration: 1.1,
      pulseStartScale: 0.6,
      pulseEndScale: 1.6,
      pulseStartOpacity: 0.5,
    },
  },
  chapterHeader: {
    titleClamp: "clamp(2.3rem, 3.8vw, 4.25rem)",
    titleMinPx: 24,
  },
  chapterItem: {
    headlineClamp: "clamp(1.35rem, 2.05vw, 2.15rem)",
    bodyPx: 17,
    bodyMinPx: 15,
    statValuePx: "2.5rem",
    stampWidthVw: 10.6,
    stampBorderPx: 1.5,
    stampRadiusPx: 5,
    stampDriftA: 30,
    stampDriftB: -30,
  },
  transition: {
    floodCircleSizePx: 84,
    waveHeightVh: 9,
  },
  marquee: {
    heightPx: 54,
    fontSizePx: 14,
  },
  footprint: {
    heightPx: 42,
    fontSizePx: 12,
  },
  mobile: {
    yearFontClamp: "clamp(3.6rem, 20vw, 6.2rem)",
    revealDuration: 0.6,
    revealYOffsetPx: 24,
    revealEase: "power3.out",
    yearRollDuration: 0.6,
  },
} as const;

const EDITORIAL_DISPLAY_FONT =
  "var(--font-editorial-display), ui-sans-serif, sans-serif";

interface ResolvedEraPalette {
  bg: string;
  bgDeep: string;
  bgCss: string;
  text: string;
  textCss: string;
  accent: string;
  accentCss: string;
  accentText: string;
  accentTextCss: string;
  secondary: string;
  secondaryCss: string;
  outline: string;
  outlineCss: string;
  buttonBgCss: string;
  buttonTextCss: string;
  surfaceBgCss: string;
  surfaceTextCss: string;
  dividerCss: string;
  isDeep: boolean;
}

function getResolvedEraPalette(
  themeKey: EraThemeKey,
  mode: "deep" | "tint" = CONFIG.ERA_WASH_MODE
): ResolvedEraPalette {
  const t: EraTheme = siteContent.eraThemes[themeKey];
  if (mode === "tint") {
    return {
      bg: t.tintBg,
      bgDeep: t.tintBg,
      bgCss: t.tintBg,
      text: t.tintText,
      textCss: t.tintText,
      accent: t.tintAccent,
      accentCss: t.tintAccent,
      accentText: t.tintAccent,
      accentTextCss: t.tintAccent,
      secondary: t.secondary,
      secondaryCss: t.secondaryCss,
      outline: t.tintOutline,
      outlineCss: t.tintOutline,
      buttonBgCss: t.buttonBgCss,
      buttonTextCss: t.buttonTextCss,
      surfaceBgCss: t.surfaceBgCss,
      surfaceTextCss: t.surfaceTextCss,
      dividerCss: t.dividerCss,
      isDeep: false,
    };
  }
  const bgRgb = parseHexColor(t.bg);
  const isDeepBg = bgRgb ? relativeLuminance(bgRgb) < 0.35 : themeKey !== "ecosystem";
  return {
    bg: t.bg,
    bgDeep: t.bgDeep ?? t.bg,
    bgCss: t.bgCss,
    text: t.text,
    textCss: t.textCss,
    accent: t.accent,
    accentCss: t.accentCss,
    accentText: t.accentText,
    accentTextCss: t.accentTextCss,
    secondary: t.secondary,
    secondaryCss: t.secondaryCss,
    outline: t.outline,
    outlineCss: t.outlineCss,
    buttonBgCss: t.buttonBgCss,
    buttonTextCss: t.buttonTextCss,
    surfaceBgCss: t.surfaceBgCss,
    surfaceTextCss: t.surfaceTextCss,
    dividerCss: t.dividerCss,
    isDeep: isDeepBg,
  };
}

function getEraCssVars(palette: ResolvedEraPalette): CSSProperties {
  return {
    "--era-bg": palette.bgCss,
    "--era-bg-deep": palette.bgDeep,
    "--era-text": palette.textCss,
    "--era-accent": palette.accentCss,
    "--era-accent-text": palette.accentTextCss,
    "--era-secondary": palette.secondaryCss,
    "--era-outline": palette.outlineCss,
    "--era-button-bg": palette.buttonBgCss,
    "--era-button-text": palette.buttonTextCss,
    "--era-surface-bg": palette.surfaceBgCss,
    "--era-surface-text": palette.surfaceTextCss,
    "--era-divider": palette.dividerCss,
  } as CSSProperties;
}

function parseFourDigitYear(raw: string | undefined): number | null {
  if (!raw) return null;
  const match = raw.match(/\d{4}/);
  if (!match) return null;
  const parsed = Number.parseInt(match[0], 10);
  return Number.isNaN(parsed) ? null : parsed;
}

function parseHexColor(hex: string): [number, number, number] | null {
  const cleaned = hex.trim().replace("#", "");
  if (cleaned.length !== 6) return null;
  const num = Number.parseInt(cleaned, 16);
  if (Number.isNaN(num)) return null;
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((v) => {
    const srgb = v / 255;
    return srgb <= 0.03928
      ? srgb / 12.92
      : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fgHex: string, bgHex: string): number | null {
  const fg = parseHexColor(fgHex);
  const bg = parseHexColor(bgHex);
  if (!fg || !bg) return null;
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

interface ResolvedTimelineCompany {
  id: string;
  name: string;
  buttonLabel: string;
  logo: string;
  url: string;
}

function resolveTimelineCompany(
  companyKey: TimelineCompanyKey | undefined,
  companiesMap: Map<string, CompanyItem>
): ResolvedTimelineCompany | undefined {
  if (!companyKey) return undefined;
  if (companyKey === "group" || companyKey === "alliance-group") {
    return {
      id: "group",
      name: "Alliance Group",
      buttonLabel: "",
      logo: "/logo/alliance_logo.png",
      url: "",
    };
  }
  const found = companiesMap.get(companyKey);
  if (!found) return undefined;
  const displayMeta: Record<string, { name: string; buttonLabel: string }> = {
    "student-alliance": {
      name: "Student Alliance",
      buttonLabel: "Visit Student Alliance",
    },
    "edu-momentum": {
      name: "Edu Momentum LLP",
      buttonLabel: "Visit Edu Momentum",
    },
    "nexcore-alliance": {
      name: "Nexcore Alliance",
      buttonLabel: "Visit Nexcore Alliance",
    },
    "nexcore-institute": {
      name: "Nexcore Institute of Technology",
      buttonLabel: "Visit Nexcore Institute",
    },
  };
  const meta = displayMeta[found.id] ?? {
    name: found.name,
    buttonLabel: `Visit ${found.name}`,
  };
  return {
    id: found.id,
    name: meta.name,
    buttonLabel: meta.buttonLabel,
    logo: found.logo,
    url: found.url,
  };
}

const FOOTER_COMPANY_ORDER: readonly TimelineCompanyKey[] = [
  "student-alliance",
  "edu-momentum",
  "nexcore-alliance",
  "nexcore-institute",
  "group",
  "alliance-group",
];

function resolveSlideLogos(
  item: TimelineItem,
  companiesMap: Map<string, CompanyItem>
): ResolvedTimelineCompany[] {
  const keys =
    item.logos !== undefined
      ? item.logos
      : item.companyKey
        ? [item.companyKey]
        : [];
  if (!keys.length) return [];
  const orderedKeys = [...keys].sort((a, b) => {
    const idxA = FOOTER_COMPANY_ORDER.indexOf(a);
    const idxB = FOOTER_COMPANY_ORDER.indexOf(b);
    return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
  });
  return orderedKeys
    .map((k) => resolveTimelineCompany(k, companiesMap))
    .filter((c): c is ResolvedTimelineCompany => Boolean(c));
}

function getSlideElements(card: HTMLElement) {
  const headlineEl = card.querySelector<HTMLElement>(".eitem-headline");
  const taglineEl = card.querySelector<HTMLElement>(".eitem-tagline");
  const proofEl = card.querySelector<HTMLElement>(".eitem-proof");
  const pointEls = gsap.utils.toArray<HTMLElement>(".eitem-point", card);
  const footerEl = card.querySelector<HTMLElement>(".eitem-footer");
  const footerCols = gsap.utils.toArray<HTMLElement>(".eitem-footer-col", card);
  const allTargets = [
    ...(headlineEl ? [headlineEl] : []),
    ...(taglineEl ? [taglineEl] : []),
    ...(proofEl ? [proofEl] : []),
    ...pointEls,
    ...(footerEl ? [footerEl] : []),
    ...footerCols,
  ];
  return {
    headerEls: headlineEl ? [headlineEl] : [],
    taglineEl,
    proofEl,
    pointEls,
    footerEl,
    footerCols,
    allTargets,
  };
}

function SlideTextBlock({
  item,
  className = "",
}: {
  item: TimelineItem;
  className?: string;
}) {
  return (
    <div className={`journey-text-block ${className}`.trim()}>
      <h4 className="journey-headline eitem-headline era-color-fade">
        {item.headline}
      </h4>
      <p className="journey-tagline eitem-tagline era-color-fade">
        &ldquo;{item.tagline}&rdquo;
      </p>
      <div className="journey-proof-wrap eitem-proof">
        <span className="journey-proof era-color-fade">{item.proof}</span>
      </div>
      <ul className="journey-points era-color-fade">
        {item.points.slice(0, 4).map((pt, pIdx) => (
          <li key={pIdx} className="journey-point eitem-point">
            <span
              aria-hidden="true"
              className="journey-point-bullet era-color-fade"
            />
            <span className="journey-point-text">{pt}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function buildEraTimelinePlan() {
  const chapters = siteContent.chapters;
  const companiesMap = new Map<string, CompanyItem>(
    siteContent.companies.map((c) => [c.id, c])
  );
  const items: readonly TimelineItem[] = siteContent.timeline.items;

  const firstYearNum = parseFourDigitYear(items[0]?.year) ?? 2011;

  const chapterStartYears = chapters.map((c) => c.years[0]);
  const getChapterForYear = (yr: number): number => {
    let resolved = 0;
    for (let i = 0; i < chapterStartYears.length; i++) {
      if (yr >= chapterStartYears[i]) resolved = i;
    }
    return resolved;
  };
  const getChapterForItem = (item: TimelineItem | undefined): number => {
    if (!item) return 0;
    const byName = chapters.findIndex((c) => c.title === item.chapter);
    if (byName >= 0) return byName;
    return getChapterForYear(parseFourDigitYear(item.year) ?? firstYearNum);
  };
  const getThemeForItem = (item: TimelineItem | undefined): EraThemeKey =>
    item?.eraTheme ??
    chapters[getChapterForItem(item)]?.theme ??
    "student-alliance";

  return {
    items,
    companiesMap,
    firstYearNum,
    firstYearStr: String(firstYearNum),
    getThemeForItem,
  };
}

const PLAN = buildEraTimelinePlan();
export const COMPANIES_PIN_LENGTH = `+=${FIXED_PIN_VH}%`;
export const TOTAL_COMPANIES_PIN_SCREENS = Number(
  (FIXED_PIN_VH / 100).toFixed(2)
);

export function CompaniesChapters() {
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const innerStageRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const yearMoveRef = useRef<HTMLDivElement | null>(null);
  const yearDigitsRef = useRef<HTMLDivElement | null>(null);
  const leftSlotRef = useRef<HTMLDivElement | null>(null);
  const rightSlotRef = useRef<HTMLDivElement | null>(null);
  const rightItemsRef = useRef<HTMLDivElement | null>(null);
  const railFillRef = useRef<HTMLDivElement | null>(null);
  const mobileYearReserveRef = useRef<HTMLDivElement | null>(null);
  const mobileFooterFadeRef = useRef<HTMLDivElement | null>(null);

  const currentIndexRef = useRef<number>(-1);
  const goToSlideRef = useRef<((targetIdx: number) => void) | null>(null);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);

  const {
    items,
    companiesMap,
    firstYearNum,
    firstYearStr,
    getThemeForItem,
  } = PLAN;

  const isSectionActive = currentIndex >= 0;
  const activeSlideIdx = Math.max(0, Math.min(items.length - 1, currentIndex));
  const activeSlide: TimelineItem | undefined = items[activeSlideIdx] ?? items[0];
  const liveAnnouncement = isSectionActive
    ? `Milestone ${activeSlideIdx + 1} of ${items.length}: ${
        activeSlide?.label ?? activeSlide?.year ?? firstYearStr
      }`
    : "";
  const leftIntroCaption =
    isSectionActive && activeSlide?.type === "intro"
      ? activeSlide.eraLabel || activeSlide.headline
      : "";

  useEffect(() => {
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReducedMotion(motionMq.matches);
    };
    sync();
    motionMq.addEventListener("change", sync);

    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) setFontsLoaded(true);
      });
    } else {
      Promise.resolve().then(() => {
        if (!cancelled) setFontsLoaded(true);
      });
    }

    return () => {
      cancelled = true;
      motionMq.removeEventListener("change", sync);
    };
  }, []);

  // Dev-only contrast, ordering, and launch validation
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;

    (Object.keys(siteContent.eraThemes) as EraThemeKey[]).forEach((key) => {
      const p = getResolvedEraPalette(key, CONFIG.ERA_WASH_MODE);
      const checks: [string, string, string, number][] = [
        [`era "${key}" body text on bg`, p.text, p.bg, 4.5],
        [`era "${key}" accentText on bg`, p.accentText, p.bg, 4.5],
        [`era "${key}" proof dark text on accent`, "#0B1D3A", p.accent, 4.5],
      ];
      checks.forEach(([lbl, fg, bg, min]) => {
        const r = contrastRatio(fg, bg);
        if (r !== null && r < min) {
          console.warn(
            `[CompaniesChapters] Contrast check failed for ${lbl}: ${r.toFixed(2)}:1 (< ${min}:1).`
          );
        }
      });
    });

    items.forEach((item) => {
      const comps = resolveSlideLogos(item, companiesMap);
      if (item.logos.length > 0 && !comps.length) {
        console.warn(
          `[CompaniesChapters] Milestone (${item.headline}) is missing company logos.`
        );
      }
      comps.forEach((comp) => {
        if (!comp.logo) {
          console.warn(
            `[CompaniesChapters] Company (${comp.name}) is missing a logo.`
          );
        }
        if (comp.id !== "group" && !comp.url) {
          console.warn(
            `[CompaniesChapters] Company (${comp.name}) is missing a website URL.`
          );
        }
      });
    });
  }, [companiesMap, items]);

  // Unified Pinned Era Scene Stage (Desktop >=1024px & Mobile <1024px; respects reduced-motion with fades-only + 1-slide/scroll)
  useEffect(() => {
    if (!fontsLoaded) return;
    const sheet = sheetRef.current;
    const stage = stageRef.current;
    const innerStage = innerStageRef.current;
    const headerEl = headerRef.current;
    const yearMove = yearMoveRef.current;
    const yearDigits = yearDigitsRef.current;
    const leftSlot = leftSlotRef.current;
    const rightSlot = rightSlotRef.current;
    const rightItems = rightItemsRef.current;

    if (
      !sheet ||
      !stage ||
      !innerStage ||
      !headerEl ||
      !yearMove ||
      !yearDigits ||
      !leftSlot ||
      !rightSlot ||
      !rightItems
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      const setupPinnedStage = (isMobileLayout: boolean) => {
        let cellHeightPx = 100;
        let startX = 0;
        let dockedX = 0;
        let startCenterY = 300;
        let leftCenterY = 300;
        let targetScale = 0.65;

        const getNavHeightPx = () =>
          !isMobileLayout
            ? CONFIG.navbarHeight
            : window.innerWidth >= 768
              ? 64
              : 56;

        const inDigits = [0, 1, 2, 3].map((c) =>
          yearDigits.querySelector<HTMLElement>(`[data-digit-in="${c}"]`)
        );
        const outDigits = [0, 1, 2, 3].map((c) =>
          yearDigits.querySelector<HTMLElement>(`[data-digit-out="${c}"]`)
        );
        const colWraps = [0, 1, 2, 3].map((c) =>
          yearDigits.querySelector<HTMLElement>(`[data-open-col-wrap="${c}"]`)
        );
        const enterDigits = gsap.utils.toArray<HTMLElement>(
          ".open-odo-enter",
          yearDigits
        );
        const allOdoCells = gsap.utils.toArray<HTMLElement>(
          "[data-odo-cell]",
          yearDigits
        );
        const odoCells = [0, 1, 2, 3].map(
          (c) =>
            colWraps[c]?.querySelector<HTMLElement>("[data-odo-cell]") ?? null
        );

        const topoLayer =
          innerStage.querySelector<HTMLElement>(".era-topo-layer");

        const mobileItemTops = new Map<number, number>();
        let currentYearStr = firstYearStr;
        let activeMilestoneTl: gsap.core.Timeline | null = null;

        const setColWrapsOverflow = (overflowValue: "hidden" | "visible") => {
          colWraps.forEach((wrap) => {
            if (wrap) wrap.style.overflow = overflowValue;
          });
        };

        const applyEraCssVars = (themeKey: EraThemeKey) => {
          const pal = getResolvedEraPalette(themeKey, CONFIG.ERA_WASH_MODE);
          const vars = getEraCssVars(pal) as Record<string, string>;
          Object.entries(vars).forEach(([k, v]) => {
            sheet.style.setProperty(k, v);
          });
          if (topoLayer) {
            topoLayer.style.opacity = pal.isDeep ? "0.06" : "0.08";
            topoLayer.style.filter = pal.isDeep ? "invert(1)" : "none";
          }
        };

        const measureAndFitLayout = (runDevChecks: boolean) => {
          const vw = window.innerWidth;
          const stageHeight =
            innerStage.clientHeight || window.innerHeight - getNavHeightPx();
          const railReserve = CONFIG.ENABLE_RAIL
            ? isMobileLayout
              ? 48
              : CONFIG.rail.heightPx + CONFIG.rail.bottomGapPx
            : 20;

          const headerHeightPx = headerEl.offsetHeight;
          const remainingTop = headerHeightPx + 6;
          const remainingBottom = stageHeight - railReserve - 8;
          const remainingH = Math.max(180, remainingBottom - remainingTop);

          // 1. Pixel-measured odometer sizing (normalized against firstYearStr across resizes)
          const savedOdoChars = allOdoCells.map(
            (cell, c) => cell.textContent ?? firstYearStr[c] ?? "0"
          );
          allOdoCells.forEach((cell, c) => {
            cell.style.height = "";
            cell.textContent = firstYearStr[c] ?? "0";
          });
          colWraps.forEach((wrap) => {
            if (wrap) wrap.style.height = "";
          });
          enterDigits.forEach((ent) => {
            ent.style.height = "";
          });

          const probeFontPx = 120;
          yearDigits.style.fontSize = `${probeFontPx}px`;
          const probeWidth = Math.max(1, yearDigits.offsetWidth);
          const targetCenterWidthPx = isMobileLayout
            ? Math.min(vw * 0.78, 360)
            : vw * (CONFIG.opening.centerWidthVw / 100);
          let fittedFontPx = probeFontPx * (targetCenterWidthPx / probeWidth);

          yearDigits.style.fontSize = `${fittedFontPx}px`;
          const probeCell =
            yearDigits.querySelector<HTMLElement>("[data-odo-cell]");
          const rawCellH = probeCell
            ? probeCell.getBoundingClientRect().height /
            (Number(gsap.getProperty(yearMove, "scale")) || 1)
            : fittedFontPx;
          const estBlockH = rawCellH * 1.12 + (isMobileLayout ? 36 : 44);
          const maxAllowedH = remainingH * (isMobileLayout ? 0.56 : 0.86);
          if (estBlockH > maxAllowedH && estBlockH > 0) {
            fittedFontPx *= maxAllowedH / estBlockH;
            yearDigits.style.fontSize = `${fittedFontPx}px`;
          }

          const measuredCell =
            yearDigits.querySelector<HTMLElement>("[data-odo-cell]");
          cellHeightPx = Math.max(
            1,
            Math.round(
              measuredCell?.offsetHeight ||
              measuredCell?.getBoundingClientRect().height ||
              fittedFontPx
            )
          );

          allOdoCells.forEach((cell) => {
            cell.style.height = `${cellHeightPx}px`;
          });
          colWraps.forEach((wrap) => {
            if (wrap) wrap.style.height = `${cellHeightPx}px`;
          });
          enterDigits.forEach((ent) => {
            ent.style.height = `${cellHeightPx}px`;
          });

          const actualCenterWidth = Math.max(1, yearDigits.offsetWidth);
          let widestYearWidth = actualCenterWidth;
          const seenYears = new Set<string>([firstYearStr]);
          items.forEach((it) => {
            const yrNum = parseFourDigitYear(it.year);
            if (yrNum === null) return;
            const yrStr = String(yrNum).padStart(4, "0");
            if (seenYears.has(yrStr)) return;
            seenYears.add(yrStr);
            allOdoCells.forEach((cell, c) => {
              cell.textContent = yrStr[c] ?? "0";
            });
            widestYearWidth = Math.max(widestYearWidth, yearDigits.offsetWidth);
          });
          allOdoCells.forEach((cell, c) => {
            cell.textContent = savedOdoChars[c] ?? firstYearStr[c] ?? "0";
          });
          const leftPadPx = vw * (CONFIG.opening.leftPaddingVw / 100);
          startX = (vw - actualCenterWidth) / 2 - leftPadPx;

          if (isMobileLayout) {
            const dockedTargetWidthPx = Math.min(
              Math.max(vw * 0.34, 124),
              178
            );
            targetScale = Math.min(1, dockedTargetWidthPx / widestYearWidth);
            dockedX = (vw >= 640 ? 24 : 20) - leftPadPx;
            startCenterY = remainingTop + remainingH * 0.44;
            const yearBlockH = Math.max(
              cellHeightPx,
              yearMove.offsetHeight || cellHeightPx
            );
            const dockedBlockH = yearBlockH * targetScale;
            leftCenterY = 6 + dockedBlockH / 2;
          } else {
            const maxDockedWidthPx = vw * 0.42;
            const maxDockedHeightPx = Math.max(
              220,
              stageHeight - railReserve - 100
            );
            const yearBlockH = Math.max(
              cellHeightPx,
              yearMove.offsetHeight || cellHeightPx
            );
            targetScale = Math.min(
              maxDockedWidthPx / widestYearWidth,
              maxDockedHeightPx / yearBlockH
            );
            dockedX = 0;
            startCenterY = remainingTop + remainingH / 2;
            leftCenterY = (stageHeight - railReserve) * 0.46;
          }

          const dockedBottomY = isMobileLayout
            ? leftCenterY +
            (Math.max(cellHeightPx, yearMove.offsetHeight || cellHeightPx) *
              targetScale) /
            2
            : 0;
          if (mobileYearReserveRef.current) {
            mobileYearReserveRef.current.style.height = isMobileLayout
              ? `${Math.round(dockedBottomY + 4)}px`
              : "";
          }

          // 2. Fit items cleanly to full rightSlot height (vertically centred, zero top gap)
          rightItems.style.top = "";

          const itemCards = gsap.utils.toArray<HTMLElement>(
            "[data-era-year-item]",
            rightItems
          );
          const availSlotH = Math.max(
            isMobileLayout ? 200 : 220,
            isMobileLayout ? rightSlot.clientHeight - 4 : rightItems.clientHeight
          );

          itemCards.forEach((card) => {
            const itemIdx = Number(card.dataset.eraYearItem ?? "-1");
            const contentEl = card.querySelector<HTMLElement>(
              ".journey-text-block"
            );
            const footerEl = card.querySelector<HTMLElement>(".eitem-footer");

            card.style.transform = "";
            card.style.transformOrigin = "";
            card.style.top = "";
            card.style.bottom = "";

            if (isMobileLayout) {
              mobileItemTops.set(itemIdx, 0);
              card.style.top = "0px";
              card.style.bottom = "4px";
            }

            const cardMaxH = Math.max(isMobileLayout ? 180 : 220, availSlotH);

            const effectiveCardH =
              (contentEl ? contentEl.scrollHeight : card.scrollHeight) +
              (footerEl ? footerEl.offsetHeight : 0);

            if (
              runDevChecks &&
              process.env.NODE_ENV === "development" &&
              effectiveCardH > cardMaxH + 4
            ) {
              console.warn(
                `[CompaniesChapters] Item #${itemIdx} exceeds vertical column height (${Math.round(effectiveCardH)}px > ${cardMaxH}px).`
              );
            }
          });
        };

        applyEraCssVars(getThemeForItem(items[0]));
        measureAndFitLayout(true);

        // Initial sheet & entry states
        gsap.set(headerEl, { yPercent: 0, opacity: 1, force3D: true });
        gsap.set(yearMove, {
          x: () => startX,
          y: () => startCenterY,
          yPercent: -50,
          scale: 1,
          transformOrigin: "left center",
          force3D: true,
        });

        // Desktop Sheet slide ScrollTrigger: rounded top + shadow clearing over last 15%
        if (!isMobileLayout) {
          const slideTl = gsap.timeline({
            scrollTrigger: {
              id: "companies-sheet-slide",
              trigger: sheet,
              start: "top bottom",
              end: () => `top ${CONFIG.navbarHeight}px`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
          slideTl
            .fromTo(
              sheet,
              {
                borderTopLeftRadius: CONFIG.sheet.topRadiusPx,
                borderTopRightRadius: CONFIG.sheet.topRadiusPx,
                boxShadow: CONFIG.sheet.shadow,
              },
              {
                borderTopLeftRadius: CONFIG.sheet.topRadiusPx,
                borderTopRightRadius: CONFIG.sheet.topRadiusPx,
                boxShadow: CONFIG.sheet.shadow,
                duration: CONFIG.sheet.radiusZeroStartFrac,
                ease: "none",
              },
              0
            )
            .to(
              sheet,
              {
                borderTopLeftRadius: 0,
                borderTopRightRadius: 0,
                boxShadow: CONFIG.sheet.shadowCleared,
                duration: 1 - CONFIG.sheet.radiusZeroStartFrac,
                ease: "none",
              },
              CONFIG.sheet.radiusZeroStartFrac
            );
        } else {
          gsap.set(sheet, {
            clearProps: "borderTopLeftRadius,borderTopRightRadius,boxShadow",
          });
        }

        const headerExpand = headerEl.querySelector<HTMLElement>(
          ".entry-header-expand"
        );
        const yearOpenExpand = yearMove.querySelector<HTMLElement>(
          ".open-year-expand"
        );
        const openLabelEl =
          yearMove.querySelector<HTMLElement>(".open-year-label");

        // Pre-pin Center Opening Animation: expands smoothly from middle as section enters viewport
        if (!reducedMotion) {
          if (headerExpand) {
            gsap.fromTo(
              headerExpand,
              {
                scale: 0.82,
                y: 20,
                opacity: 0,
                transformOrigin: "center center",
                force3D: true,
              },
              {
                scale: 1,
                y: 0,
                opacity: 1,
                ease: "power2.out",
                force3D: true,
                scrollTrigger: {
                  id: isMobileLayout
                    ? "companies-entry-header-mobile"
                    : "companies-entry-header",
                  trigger: sheet,
                  start: "top 92%",
                  end: () => `top ${getNavHeightPx()}px`,
                  scrub: 0.5,
                  invalidateOnRefresh: true,
                },
              }
            );
          }
          if (yearOpenExpand) {
            gsap.fromTo(
              yearOpenExpand,
              {
                scale: 0.64,
                opacity: 0.15,
                transformOrigin: "center center",
                force3D: true,
              },
              {
                scale: 1,
                opacity: 1,
                ease: "power2.out",
                force3D: true,
                scrollTrigger: {
                  id: isMobileLayout
                    ? "companies-entry-year-mobile"
                    : "companies-entry-year",
                  trigger: sheet,
                  start: "top 90%",
                  end: () => `top ${getNavHeightPx()}px`,
                  scrub: 0.5,
                  invalidateOnRefresh: true,
                },
              }
            );
          }
        } else {
          if (headerExpand) {
            gsap.set(headerExpand, { scale: 1, y: 0, opacity: 1 });
          }
          if (yearOpenExpand) {
            gsap.set(yearOpenExpand, { scale: 1, opacity: 1 });
          }
        }

        if (openLabelEl) {
          gsap.set(openLabelEl, { opacity: 1, y: 0, force3D: true });
        }

        const enterY = reducedMotion ? 0 : isMobileLayout ? 40 : 56;
        const exitY = reducedMotion ? 0 : isMobileLayout ? 36 : 52;
        const enterX = reducedMotion ? 0 : isMobileLayout ? 20 : 34;
        const enterScale = reducedMotion ? 1 : 0.92;
        const exitScale = reducedMotion ? 1 : 0.86;

        // Initialize ALL item cards strictly hidden
        const enforceExclusiveVisibility = (activeItem: number) => {
          gsap.killTweensOf(yearMove, "autoAlpha,opacity");
          gsap.set(yearMove, { autoAlpha: 1 });
          gsap.set(yearDigits, { x: 0, scale: 1, opacity: 1 });

          items.forEach((_, idx) => {
            const card = rightItems.querySelector<HTMLElement>(
              `[data-era-year-item="${idx}"]`
            );
            if (!card) return;
            const { allTargets } = getSlideElements(card);
            gsap.killTweensOf([card, ...allTargets]);

            if (idx === activeItem) {
              if (isMobileLayout) {
                card.style.top = `${mobileItemTops.get(idx) ?? 0}px`;
                card.style.bottom = "4px";
              }
              gsap.set(card, {
                autoAlpha: 1,
                opacity: 1,
                x: 0,
                y: 0,
                scale: 1,
                visibility: "visible",
                pointerEvents: "auto",
              });
              if (allTargets.length) {
                gsap.set(allTargets, {
                  x: 0,
                  y: 0,
                  scale: 1,
                  opacity: 1,
                  clearProps: "willChange",
                });
              }
            } else {
              gsap.set(card, {
                autoAlpha: 0,
                opacity: 0,
                x: 0,
                y: 0,
                scale: 1,
                visibility: "hidden",
                pointerEvents: "none",
              });
              if (allTargets.length) {
                gsap.set(allTargets, {
                  x: 0,
                  y: 0,
                  scale: 1,
                  opacity: 0,
                  clearProps: "willChange",
                });
              }
            }
          });
        };

        enforceExclusiveVisibility(-1);

        const maxRailCount = Math.max(1, items.length - 1);
        if (CONFIG.ENABLE_RAIL && railFillRef.current) {
          gsap.set(railFillRef.current, {
            scaleX: 0,
            transformOrigin: "left center",
            force3D: true,
          });
        }

        const assertVisibleOdometerYear = (expectedYear: number) => {
          if (process.env.NODE_ENV !== "development") return;
          const chars = inDigits.map((el) => el?.dataset.digit ?? "?");
          const rendered = chars.join("");
          const expected = String(expectedYear);
          if (rendered !== expected) {
            console.warn(
              `[CompaniesChapters] Year digit mismatch: rendered "${rendered}", expected "${expected}".`
            );
          }
        };

        // Single source of truth for one-scroll-one-slide Observer state
        let currEraThemeKey: EraThemeKey = getThemeForItem(items[0]);
        let currIdx = -1;
        let isAnimating = false;
        let isObserverActive = false;
        let isReleasing = false;
        let isDocked = false;
        let st: ScrollTrigger | null = null;
        let observer: Observer | null = null;
        let cooldownCall: gsap.core.Tween | null = null;
        let releaseTimer: number | null = null;

        const allCardNodes = gsap.utils.toArray<HTMLElement>(
          "[data-era-year-item]",
          rightItems
        );
        const allCardTargetsList = allCardNodes.flatMap(
          (card) => getSlideElements(card).allTargets
        );

        const killAllRunningTweens = () => {
          if (activeMilestoneTl) {
            activeMilestoneTl.kill();
            activeMilestoneTl = null;
          }
          if (cooldownCall) {
            cooldownCall.kill();
            cooldownCall = null;
          }
          gsap.killTweensOf([
            headerEl,
            yearMove,
            yearDigits,
            railFillRef.current,
            topoLayer,
            mobileFooterFadeRef.current,
            ...inDigits,
            ...outDigits,
            ...allCardNodes,
            ...allCardTargetsList,
          ]);
        };

        const transitionEraWash = (targetThemeKey: EraThemeKey) => {
          if (targetThemeKey === currEraThemeKey) return;
          currEraThemeKey = targetThemeKey;
          applyEraCssVars(targetThemeKey);
        };

        const enableObserver = () => {
          if (isObserverActive) return;
          isObserverActive = true;
          document.body.setAttribute("data-lenis-prevent", "true");
          const loco = getLocomotiveScroll();
          if (loco) {
            loco.stop();
            loco.start();
          }
          observer?.enable();
        };

        const disableObserver = () => {
          isObserverActive = false;
          document.body.removeAttribute("data-lenis-prevent");
          observer?.disable();
        };

        const scrollWindowTo = (targetY: number, durationSec: number) => {
          const reduceNow = reducedMotion || prefersReducedMotion();
          const loco = getLocomotiveScroll();
          if (loco && !reduceNow) {
            loco.scrollTo(targetY, {
              duration: durationSec,
              immediate: durationSec === 0,
              lock: true,
              force: true,
            });
          } else {
            window.scrollTo({
              top: targetY,
              behavior: reduceNow || durationSec === 0 ? "auto" : "smooth",
            });
          }
        };

        const anchorScrollInsidePin = () => {
          if (!st) return;
          const pinMidY = Math.round(st.start + (st.end - st.start) * 0.5);
          if (Math.abs(window.scrollY - pinMidY) > 4) {
            window.scrollTo({ top: pinMidY, behavior: "auto" });
            ScrollTrigger.update();
          }
        };

        const syncDockedVisualsImmediate = (docked: boolean) => {
          isDocked = docked;
          if (docked) {
            gsap.set(headerEl, {
              yPercent: -115,
              scale: 0.9,
              opacity: 0,
              force3D: true,
            });
            gsap.set(yearMove, {
              x: dockedX,
              y: leftCenterY,
              yPercent: -50,
              scale: targetScale,
              autoAlpha: 1,
              force3D: true,
            });
          } else {
            gsap.set(headerEl, {
              yPercent: 0,
              scale: 1,
              opacity: 1,
              force3D: true,
            });
            gsap.set(yearMove, {
              x: startX,
              y: startCenterY,
              yPercent: -50,
              scale: 1,
              autoAlpha: 1,
              force3D: true,
            });
          }
        };

        const scheduleCooldownUnlock = () => {
          if (cooldownCall) {
            cooldownCall.kill();
            cooldownCall = null;
          }
          cooldownCall = gsap.delayedCall(0.24, () => {
            isAnimating = false;
            cooldownCall = null;
          });
        };

        const releaseToSection = (dir: -1 | 1) => {
          if (!st || isReleasing) return;
          isReleasing = true;
          isAnimating = true;
          disableObserver();
          if (releaseTimer !== null) {
            window.clearTimeout(releaseTimer);
            releaseTimer = null;
          }

          const reduceNow = reducedMotion || prefersReducedMotion();

          if (dir < 0) {
            const prevIdx = currIdx;
            currIdx = -1;
            currentIndexRef.current = -1;
            setCurrentIndex(-1);
            killAllRunningTweens();
            transitionEraWash(getThemeForItem(items[0]));

            if (prevIdx >= 0) {
              const oldCard = rightItems.querySelector<HTMLElement>(
                `[data-era-year-item="${prevIdx}"]`
              );
              if (oldCard) {
                gsap.to(oldCard, {
                  y: reduceNow ? 0 : 40,
                  scale: reduceNow ? 1 : exitScale,
                  autoAlpha: 0,
                  duration: reduceNow ? 0.15 : 0.26,
                  ease: "power2.inOut",
                  onComplete: () => {
                    gsap.set(oldCard, {
                      x: 0,
                      y: 0,
                      scale: 1,
                      visibility: "hidden",
                      pointerEvents: "none",
                    });
                  },
                });
              }
            }

            isDocked = false;
            gsap.to(headerEl, {
              yPercent: 0,
              scale: 1,
              opacity: 1,
              duration: reduceNow ? 0.15 : 0.38,
              ease: "power2.inOut",
              force3D: true,
            });
            gsap.to(yearMove, {
              x: startX,
              y: startCenterY,
              scale: 1,
              duration: reduceNow ? 0.15 : 0.44,
              ease: "power2.inOut",
              force3D: true,
            });

            if (railFillRef.current) {
              gsap.to(railFillRef.current, {
                scaleX: 0,
                duration: reduceNow ? 0.15 : 0.3,
                ease: "power2.inOut",
              });
            }

            const targetY = Math.max(
              0,
              st.start - Math.max(96, Math.round(window.innerHeight * 0.18))
            );
            scrollWindowTo(targetY, reduceNow ? 0 : 0.55);
          } else {
            const targetY =
              st.end + Math.max(56, Math.round(window.innerHeight * 0.1));
            scrollWindowTo(targetY, reduceNow ? 0 : 0.55);
          }

          releaseTimer = window.setTimeout(
            () => {
              isReleasing = false;
              isAnimating = false;
              releaseTimer = null;
            },
            reduceNow ? 180 : 620
          );
        };

        // One-scroll-one-slide transition combining vertical move, L/R entrance, center scale-down & falling digits
        const goToSlide = (
          targetIdx: number,
          options?: { skipLock?: boolean; immediateDock?: boolean }
        ) => {
          if (targetIdx < 0) {
            if (!options?.skipLock && isAnimating) return;
            releaseToSection(-1);
            return;
          }
          if (targetIdx >= items.length) {
            if (!options?.skipLock && isAnimating) return;
            releaseToSection(1);
            return;
          }
          if (!options?.skipLock && isAnimating) return;
          if (targetIdx === currIdx) return;

          isAnimating = true;
          killAllRunningTweens();

          const reduceNow = reducedMotion || prefersReducedMotion();
          const oldIdx = currIdx;
          const reverse = oldIdx >= 0 && targetIdx < oldIdx;
          currIdx = targetIdx;
          currentIndexRef.current = targetIdx;
          setCurrentIndex(targetIdx);

          const activeItem = items[targetIdx];
          const targetYear = activeItem
            ? (parseFourDigitYear(activeItem.year) ?? firstYearNum)
            : firstYearNum;
          const nextStr = String(targetYear).padStart(4, "0");
          const prevStr = currentYearStr;
          currentYearStr = nextStr;

          const oldCard =
            oldIdx >= 0
              ? rightItems.querySelector<HTMLElement>(
                  `[data-era-year-item="${oldIdx}"]`
                )
              : null;
          const newCard = rightItems.querySelector<HTMLElement>(
            `[data-era-year-item="${targetIdx}"]`
          );

          // Focus management: avoid leaving focus inside an outgoing hidden card
          const activeEl = document.activeElement;
          if (
            activeEl instanceof HTMLElement &&
            rightItems.contains(activeEl) &&
            (!newCard || !newCard.contains(activeEl))
          ) {
            stage.focus({ preventScroll: true });
          }

          // Hide every non-active card cleanly so nothing overlaps on fast input
          items.forEach((_, idx) => {
            if (idx === oldIdx || idx === targetIdx) return;
            const strayCard = rightItems.querySelector<HTMLElement>(
              `[data-era-year-item="${idx}"]`
            );
            if (!strayCard) return;
            const { allTargets } = getSlideElements(strayCard);
            gsap.set(strayCard, {
              autoAlpha: 0,
              opacity: 0,
              x: 0,
              y: 0,
              scale: 1,
              visibility: "hidden",
              pointerEvents: "none",
            });
            if (allTargets.length) {
              gsap.set(allTargets, {
                x: 0,
                y: 0,
                scale: 1,
                opacity: 0,
                clearProps: "willChange",
              });
            }
          });

          // Sync unchanged year digits
          const changedCols: number[] = [];
          for (let c = 0; c < 4; c++) {
            const outEl = outDigits[c];
            const inEl = inDigits[c];
            if (outEl) {
              outEl.textContent = "";
              gsap.set(outEl, { opacity: 0, y: 0, rotation: 0 });
            }
            if (nextStr[c] !== prevStr[c]) {
              changedCols.push(c);
            } else if (inEl) {
              const cellEl = odoCells[c];
              if (cellEl) cellEl.textContent = nextStr[c];
              inEl.textContent = nextStr[c];
              inEl.dataset.digit = nextStr[c];
              gsap.set(inEl, { opacity: 1, y: 0, rotation: 0 });
            }
          }

          // Smooth 700ms era cross-fade ONLY when era changes
          const targetThemeKey = getThemeForItem(activeItem);
          transitionEraWash(targetThemeKey);

          // Update progress bar fill line smoothly
          if (CONFIG.ENABLE_RAIL && railFillRef.current) {
            gsap.to(railFillRef.current, {
              scaleX: targetIdx / maxRailCount,
              duration: reduceNow ? 0.15 : 0.42,
              ease: "power2.out",
              force3D: true,
            });
          }

          // Subtle contour drift
          if (!reduceNow && topoLayer) {
            const fracPos = targetIdx / maxRailCount;
            gsap.to(topoLayer, {
              xPercent: -fracPos * 3.5,
              scale: 1 + fracPos * 0.04,
              duration: 0.7,
              ease: "power2.inOut",
              force3D: true,
            });
          }

          if (mobileFooterFadeRef.current && isMobileLayout) {
            gsap.to(mobileFooterFadeRef.current, {
              autoAlpha: targetIdx === items.length - 1 ? 1 : 0,
              duration: reduceNow ? 0.15 : 0.28,
              ease: "power2.inOut",
            });
          }

          const tl = gsap.timeline({
            defaults: { ease: "power2.inOut" },
            onComplete: () => {
              activeMilestoneTl = null;
              scheduleCooldownUnlock();
            },
          });
          activeMilestoneTl = tl;

          // Dock centered 2011 & header when entering Slide 0
          if (!isDocked) {
            if (options?.immediateDock || reduceNow) {
              syncDockedVisualsImmediate(true);
            } else {
              isDocked = true;
              tl.to(
                headerEl,
                {
                  yPercent: -115,
                  scale: 0.9,
                  opacity: 0,
                  duration: 0.36,
                  force3D: true,
                },
                0
              ).to(
                yearMove,
                {
                  x: dockedX,
                  y: leftCenterY,
                  yPercent: -50,
                  scale: targetScale,
                  autoAlpha: 1,
                  duration: 0.48,
                  force3D: true,
                },
                0
              );
            }
          }

          if (reduceNow) {
            changedCols.forEach((c) => {
              const inEl = inDigits[c];
              const cellEl = odoCells[c];
              if (cellEl) cellEl.textContent = nextStr[c];
              if (inEl) {
                inEl.textContent = nextStr[c];
                inEl.dataset.digit = nextStr[c];
                tl.fromTo(
                  inEl,
                  { opacity: 0.2, y: 0, rotation: 0 },
                  { opacity: 1, y: 0, rotation: 0, duration: 0.15 },
                  0
                );
              }
            });

            if (oldCard) {
              tl.to(oldCard, { autoAlpha: 0, duration: 0.15 }, 0).set(
                oldCard,
                { visibility: "hidden", pointerEvents: "none" },
                0.15
              );
            }

            if (newCard) {
              if (isMobileLayout) {
                newCard.style.top = `${mobileItemTops.get(targetIdx) ?? 0}px`;
                newCard.style.bottom = "4px";
              }
              const { allTargets } = getSlideElements(newCard);
              tl.set(
                allTargets,
                { x: 0, y: 0, scale: 1, opacity: 1, clearProps: "willChange" },
                0
              )
                .set(
                  newCard,
                  {
                    autoAlpha: 0,
                    x: 0,
                    y: 0,
                    scale: 1,
                    visibility: "visible",
                    pointerEvents: "auto",
                  },
                  0
                )
                .to(newCard, { autoAlpha: 1, duration: 0.15 }, 0.04);
            }
            assertVisibleOdometerYear(targetYear);
            return;
          }

          // 1) Outgoing slide gradually scales down from center & moves vertically out of view
          if (oldCard) {
            const { allTargets: oldTargets } = getSlideElements(oldCard);
            tl.to(
              oldCard,
              {
                y: reverse ? exitY : -exitY,
                scale: exitScale,
                autoAlpha: 0,
                duration: 0.32,
                ease: "power2.inOut",
                transformOrigin: "center center",
                force3D: true,
              },
              0
            ).set(
              oldCard,
              {
                x: 0,
                y: 0,
                scale: 1,
                visibility: "hidden",
                pointerEvents: "none",
              },
              0.32
            );
            if (oldTargets.length) {
              tl.set(
                oldTargets,
                { x: 0, y: 0, scale: 1, opacity: 0, clearProps: "willChange" },
                0.32
              );
            }
          }

          // 2) Left-side year digits zoom & slide from left toward center alongside falling digits
          if (changedCols.length) {
            setColWrapsOverflow("visible");
            const dropDist = Math.max(44, Math.round(cellHeightPx * 0.62));
            changedCols.forEach((c, staggerIdx) => {
              const outEl = outDigits[c];
              const inEl = inDigits[c];
              const digitAt = 0.08 + staggerIdx * CONFIG.timing.fallInStaggerSec;

              if (outEl) {
                outEl.textContent = prevStr[c];
                tl.fromTo(
                  outEl,
                  { y: 0, rotation: 0, opacity: 1 },
                  {
                    y: dropDist,
                    rotation: CONFIG.timing.fallOutTiltDeg,
                    opacity: 0,
                    duration: CONFIG.timing.fallOutDurationSec,
                    ease: CONFIG.timing.fallOutEase,
                    force3D: true,
                    onComplete: () => {
                      outEl.textContent = "";
                      gsap.set(outEl, { y: 0, rotation: 0, opacity: 0 });
                    },
                  },
                  digitAt
                );
              }

              const cellEl = odoCells[c];
              if (cellEl) cellEl.textContent = nextStr[c];
              if (inEl) {
                inEl.textContent = nextStr[c];
                inEl.dataset.digit = nextStr[c];
                tl.fromTo(
                  inEl,
                  {
                    y: -dropDist,
                    rotation: CONFIG.timing.fallInTiltDeg,
                    opacity: 0,
                  },
                  {
                    y: 0,
                    rotation: 0,
                    opacity: 1,
                    duration: CONFIG.timing.fallInDurationSec,
                    ease: CONFIG.timing.fallInEase,
                    force3D: true,
                  },
                  digitAt + 0.04
                );
              }
            });
          }

          tl.fromTo(
            yearDigits,
            {
              scale: 0.9,
              x: isMobileLayout ? (reverse ? 10 : -12) : reverse ? 18 : -22,
              opacity: 0.52,
              willChange: "transform, opacity",
            },
            {
              scale: 1,
              x: 0,
              opacity: 1,
              duration: 0.44,
              ease: "power2.out",
              force3D: true,
              onComplete: () => {
                gsap.set(yearDigits, { clearProps: "willChange" });
              },
            },
            0.08
          );

          // 3) Incoming slide enters smoothly from below & right toward center with staggered content
          if (newCard) {
            if (isMobileLayout) {
              newCard.style.top = `${mobileItemTops.get(targetIdx) ?? 0}px`;
              newCard.style.bottom = "4px";
            }
            const {
              headerEls,
              taglineEl,
              proofEl,
              pointEls,
              footerEl,
              footerCols,
              allTargets,
            } = getSlideElements(newCard);

            const enterBase = oldCard ? 0.16 : 0.1;

            tl.set(
              allTargets,
              {
                opacity: 0,
                x: 0,
                y: 0,
                scale: 1,
                willChange: "transform, opacity",
              },
              0
            );
            tl.fromTo(
              newCard,
              {
                y: reverse ? -enterY : enterY,
                x: reverse ? -enterX * 0.7 : enterX,
                scale: enterScale,
                autoAlpha: 0,
                transformOrigin: "center center",
              },
              {
                y: 0,
                x: 0,
                scale: 1,
                autoAlpha: 1,
                visibility: "visible",
                pointerEvents: "auto",
                duration: 0.48,
                ease: "power3.out",
                force3D: true,
              },
              enterBase
            );

            if (headerEls.length) {
              tl.fromTo(
                headerEls,
                { x: reverse ? -18 : 22, y: 14, opacity: 0 },
                {
                  x: 0,
                  y: 0,
                  opacity: 1,
                  duration: 0.3,
                  ease: "power2.out",
                  force3D: true,
                  onComplete: () => {
                    gsap.set(headerEls, { clearProps: "willChange" });
                  },
                },
                enterBase + 0.04
              );
            }
            if (taglineEl) {
              tl.fromTo(
                taglineEl,
                { x: reverse ? -16 : 20, y: 14, opacity: 0 },
                {
                  x: 0,
                  y: 0,
                  opacity: 1,
                  duration: 0.3,
                  ease: "power2.out",
                  force3D: true,
                  onComplete: () => {
                    gsap.set(taglineEl, { clearProps: "willChange" });
                  },
                },
                enterBase + 0.1
              );
            }
            if (proofEl) {
              tl.fromTo(
                proofEl,
                { scale: 0.94, y: 14, opacity: 0 },
                {
                  scale: 1,
                  y: 0,
                  opacity: 1,
                  duration: 0.28,
                  ease: "power2.out",
                  force3D: true,
                  onComplete: () => {
                    gsap.set(proofEl, { clearProps: "willChange" });
                  },
                },
                enterBase + 0.16
              );
            }
            if (pointEls.length) {
              tl.fromTo(
                pointEls,
                { y: 16, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.28,
                  stagger: 0.045,
                  ease: "power2.out",
                  force3D: true,
                  onComplete: () => {
                    gsap.set(pointEls, { clearProps: "willChange" });
                  },
                },
                enterBase + 0.22
              );
            }
            if (footerEl) {
              if (footerCols.length) {
                tl.fromTo(
                  footerCols,
                  { y: 14, opacity: 0 },
                  {
                    y: 0,
                    opacity: 1,
                    duration: 0.26,
                    stagger: 0.05,
                    ease: "power2.out",
                    force3D: true,
                    onComplete: () => {
                      gsap.set(footerCols, { clearProps: "willChange" });
                    },
                  },
                  enterBase + 0.26
                );
              }
              tl.fromTo(
                footerEl,
                { opacity: 0 },
                {
                  opacity: 1,
                  duration: 0.24,
                  onComplete: () => {
                    gsap.set(footerEl, { clearProps: "willChange" });
                  },
                },
                enterBase + 0.24
              );
            }
          }

          assertVisibleOdometerYear(targetYear);
        };

        goToSlideRef.current = (idx: number) => {
          if (isAnimating) return;
          if (!isObserverActive && st) {
            anchorScrollInsidePin();
            enableObserver();
          }
          goToSlide(idx);
        };

        // Short fixed ScrollTrigger pin — engages Observer cleanly without trapping programmatic nav
        st = ScrollTrigger.create({
          id: isMobileLayout
            ? "companies-chapters-pin-mobile"
            : "companies-chapters-pin",
          trigger: stage,
          start: () => `top ${getNavHeightPx()}px`,
          end: () => `+=${FIXED_PIN_VH}%`,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onEnter: () => {
            if (isReleasing || isProgrammaticNavigation("#companies")) return;
            if (st && window.scrollY > st.end + 12) return;
            setColWrapsOverflow("visible");
            anchorScrollInsidePin();
            enableObserver();
            goToSlide(0, { skipLock: true, immediateDock: false });
          },
          onEnterBack: () => {
            if (isReleasing || isProgrammaticNavigation("#companies")) return;
            if (st && window.scrollY < st.start - 12) return;
            setColWrapsOverflow("visible");
            anchorScrollInsidePin();
            enableObserver();
            goToSlide(items.length - 1, { skipLock: true, immediateDock: true });
          },
          onLeave: () => {
            disableObserver();
            isReleasing = false;
            isAnimating = false;
          },
          onLeaveBack: () => {
            disableObserver();
            isReleasing = false;
            isAnimating = false;
            if (currIdx !== -1) {
              currIdx = -1;
              currentIndexRef.current = -1;
              setCurrentIndex(-1);
              killAllRunningTweens();
              enforceExclusiveVisibility(-1);
              syncDockedVisualsImmediate(false);
              transitionEraWash(getThemeForItem(items[0]));
            }
          },
        });

        // GSAP Observer ("full-page sections" pattern): strictly one scroll = one slide
        observer = Observer.create({
          id: isMobileLayout ? "companies-observer-mobile" : "companies-observer",
          target: window,
          type: "wheel,touch",
          tolerance: 36,
          wheelSpeed: -1,
          preventDefault: true,
          allowClicks: true,
          lockAxis: true,
          onUp: () => {
            if (!isObserverActive || isAnimating) return;
            goToSlide(currIdx + 1);
          },
          onDown: () => {
            if (!isObserverActive || isAnimating) return;
            goToSlide(currIdx - 1);
          },
        });
        observer.disable();

        // Keyboard navigation (ArrowDown/ArrowUp/PageDown/PageUp/Space/Home/End)
        const onKeyDown = (e: KeyboardEvent) => {
          const tgt = e.target as HTMLElement | null;
          if (
            tgt &&
            (tgt.tagName === "INPUT" ||
              tgt.tagName === "TEXTAREA" ||
              tgt.tagName === "SELECT" ||
              tgt.isContentEditable)
          ) {
            return;
          }
          const hasFocusInsideStage =
            tgt instanceof Node && sheet.contains(tgt);
          if (!isObserverActive && !hasFocusInsideStage) return;

          if (e.code === "Space" && tgt?.closest("a, button")) {
            return;
          }

          let nextTarget: number | null = null;
          if (
            e.key === "ArrowDown" ||
            e.key === "PageDown" ||
            (e.code === "Space" && !e.shiftKey)
          ) {
            nextTarget = currIdx + 1;
          } else if (
            e.key === "ArrowUp" ||
            e.key === "PageUp" ||
            (e.code === "Space" && e.shiftKey)
          ) {
            nextTarget = currIdx - 1;
          } else if (e.key === "Home") {
            nextTarget = 0;
          } else if (e.key === "End") {
            nextTarget = items.length - 1;
          }

          if (nextTarget === null) return;
          e.preventDefault();
          if (isAnimating) return;

          if (!isObserverActive && st) {
            anchorScrollInsidePin();
            enableObserver();
          }

          if (nextTarget >= 0 && nextTarget < items.length && hasFocusInsideStage) {
            const focusedNavBtn = tgt?.closest("nav button");
            if (focusedNavBtn) {
              const railBtns = stage.querySelectorAll<HTMLButtonElement>(
                "nav button[data-rail-dot]"
              );
              railBtns[nextTarget]?.focus({ preventScroll: true });
            } else {
              stage.focus({ preventScroll: true });
            }
          }

          goToSlide(nextTarget);
        };

        window.addEventListener("keydown", onKeyDown);
        registerProgrammaticScrollHook(() => {
          disableObserver();
          isReleasing = false;
          isAnimating = false;
        });

        const onRefreshInit = () => {
          if (activeMilestoneTl) {
            activeMilestoneTl.progress(1).kill();
            activeMilestoneTl = null;
          }
          measureAndFitLayout(false);
        };
        const onRefresh = () => {
          enforceExclusiveVisibility(currIdx);
          syncDockedVisualsImmediate(isDocked && currIdx >= 0);
        };
        ScrollTrigger.addEventListener("refreshInit", onRefreshInit);
        ScrollTrigger.addEventListener("refresh", onRefresh);

        // Debounced refresh after window load
        let cancelled = false;
        let refreshTimer: number | null = null;
        const scheduleRefresh = () => {
          if (cancelled) return;
          if (refreshTimer !== null) window.clearTimeout(refreshTimer);
          refreshTimer = window.setTimeout(() => {
            if (!cancelled) ScrollTrigger.refresh();
          }, 180);
        };
        window.addEventListener("load", scheduleRefresh);

        return () => {
          cancelled = true;
          registerProgrammaticScrollHook(null);
          goToSlideRef.current = null;
          disableObserver();
          observer?.kill();
          observer = null;
          window.removeEventListener("keydown", onKeyDown);
          if (releaseTimer !== null) {
            window.clearTimeout(releaseTimer);
            releaseTimer = null;
          }
          killAllRunningTweens();
          if (refreshTimer !== null) window.clearTimeout(refreshTimer);
          window.removeEventListener("load", scheduleRefresh);
          ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
          ScrollTrigger.removeEventListener("refresh", onRefresh);

          if (mobileYearReserveRef.current) {
            mobileYearReserveRef.current.style.height = "";
          }
          if (mobileFooterFadeRef.current) {
            gsap.set(mobileFooterFadeRef.current, { autoAlpha: 0 });
          }
          if (headerExpand) {
            gsap.set(headerExpand, { clearProps: "transform,opacity" });
          }
          if (yearOpenExpand) {
            gsap.set(yearOpenExpand, { clearProps: "transform,opacity" });
          }
          rightItems.style.top = "";
          rightItems
            .querySelectorAll<HTMLElement>("[data-era-year-item]")
            .forEach((card) => {
              card.style.top = "";
              card.style.bottom = "";
              card.style.transform = "";
              card.style.transformOrigin = "";
            });
          yearDigits.style.fontSize = "";
          allOdoCells.forEach((cell, c) => {
            cell.style.height = "";
            cell.textContent = firstYearStr[c] ?? "0";
          });
          colWraps.forEach((wrap) => {
            if (wrap) wrap.style.height = "";
          });
          enterDigits.forEach((ent) => {
            ent.style.height = "";
          });
        };
      };

      mm.add("(min-width: 1024px)", () => setupPinnedStage(false));
      mm.add("(max-width: 1023px)", () => setupPinnedStage(true));
    }, sheet);

    return () => {
      ctx.revert();
      ScrollTrigger.getAll().forEach((trigger) => {
        const trigEl = trigger.vars?.trigger;
        if (
          trigEl instanceof Node &&
          (trigEl === sheet || sheet.contains(trigEl))
        ) {
          trigger.kill();
        }
      });
    };
  }, [
    firstYearNum,
    firstYearStr,
    fontsLoaded,
    getThemeForItem,
    items,
    reducedMotion,
  ]);

  const handleRailDotClick = (itemIdx: number) => {
    goToSlideRef.current?.(itemIdx);
  };

  // ============================================================================
  // UNIFIED PINNED STAGE (Desktop >=1024px & Mobile <1024px; fades-only on reduced motion)
  // ============================================================================
  const initialPalette = getResolvedEraPalette(
    getThemeForItem(items[0]),
    CONFIG.ERA_WASH_MODE
  );
  const initialEraVars = getEraCssVars(initialPalette);

  return (
    <div
      ref={sheetRef}
      id="companies-sheet"
      className="era-stage-fade relative z-20 w-full overflow-hidden overscroll-contain mt-0 lg:-mt-[100svh] rounded-none lg:rounded-t-[32px] lg:shadow-[0_-24px_60px_-30px_rgba(11,31,58,0.35)]"
      style={{
        backgroundColor: "var(--era-bg)",
        overscrollBehavior: "contain",
        ...initialEraVars,
      }}
    >
      <div
        ref={stageRef}
        id="companies-chapters-stage"
        tabIndex={-1}
        role="region"
        aria-roledescription="milestone deck"
        aria-label={siteContent.companiesSection.title}
        className="era-stage-fade relative w-full overflow-hidden overscroll-contain outline-none h-[calc(100vh-var(--header-h,56px))] supports-[height:100svh]:h-[calc(100svh-var(--header-h,56px))]"
        style={{
          backgroundColor: "var(--era-bg)",
          overscrollBehavior: "contain",
        }}
      >
        <div
          ref={innerStageRef}
          className="relative z-10 w-full h-full overflow-hidden flex flex-col lg:block"
        >
          {/* Live region announcing active milestone (Milestone N of total) */}
          <div className="sr-only" aria-live="polite" aria-atomic="true">
            {liveAnnouncement}
          </div>

          {/* Subtle Topographic Contour Layer (700ms ease-in-out opacity/filter cross-fade) */}
          <div
            aria-hidden="true"
            className="era-topo-layer pointer-events-none absolute -left-[30vw] -top-[20vh] w-[160vw] h-[160vh] z-[1] will-change-transform"
            style={{
              opacity: initialPalette.isDeep ? 0.06 : 0.08,
              filter: initialPalette.isDeep ? "invert(1)" : "none",
              transition: "opacity 700ms ease-in-out, filter 700ms ease-in-out",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/topo-far.svg"
              alt=""
              className="h-full w-full block select-none object-cover"
            />
          </div>

          {/* Centered Intro Header Block inside pinned stage */}
          <div
            ref={headerRef}
            className="absolute inset-x-0 top-0 lg:relative z-20 mx-auto max-w-4xl px-5 sm:px-10 pt-[3vh] lg:pt-[6vh] pb-2 text-center will-change-transform"
          >
            <div className="entry-header-expand mx-auto max-w-3xl space-y-2 lg:space-y-3 text-center will-change-transform">
              <div className="overflow-hidden">
                <p
                  className="entry-header-line text-xs font-semibold uppercase tracking-[0.2em]"
                  style={{ color: "var(--era-accent-text)" }}
                >
                  {siteContent.companiesSection.eyebrow}
                </p>
              </div>
              <div className="overflow-hidden">
                <h2
                  id="companies-heading"
                  className="entry-header-line text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.05]"
                  style={{ color: "var(--era-text)" }}
                >
                  <MilestoneHeading />
                </h2>
              </div>
              <div className="overflow-hidden">
                <p
                  className="entry-header-line mx-auto max-w-2xl text-sm sm:text-base lg:text-lg leading-relaxed opacity-90"
                  style={{ color: "var(--era-text)" }}
                >
                  <MilestoneSubtitle />
                </p>
              </div>
            </div>
          </div>

          {/* Mobile (<1024px) Top Year Numerals Spacer in flex column */}
          <div
            ref={mobileYearReserveRef}
            aria-hidden="true"
            className="block lg:hidden shrink-0 pointer-events-none"
          />

          {/* Main Responsive Scene Grid (flex-1 min-h-0 on mobile, 12-col split on desktop) */}
          <div className="relative z-20 flex-1 min-h-0 flex flex-col px-5 sm:px-6 lg:px-[3vw] lg:absolute lg:inset-x-0 lg:top-0 lg:bottom-[70px] lg:grid lg:grid-cols-12">
            <div
              ref={leftSlotRef}
              data-slot="chapter-year"
              className="hidden lg:block lg:col-start-1 lg:col-span-6 h-full relative"
            />

            {/* Right / Content Area: Vertically Centred Items + Pinned Footer */}
            <div
              ref={rightSlotRef}
              data-slot="chapter-content"
              className="relative flex-1 min-h-0 lg:col-start-7 lg:col-span-6 lg:h-full"
            >
              {/* Active Slide Copy + Pinned Footer Container */}
              <div
                ref={rightItemsRef}
                className="absolute inset-0 lg:inset-x-0 lg:top-0 lg:bottom-3 z-20 pr-0 lg:pr-[1vw] overflow-visible"
              >
                {items.map((item, idx) => {
                  const footerCompanies = resolveSlideLogos(item, companiesMap);
                  const isSlideActive = isSectionActive && idx === currentIndex;

                  return (
                    <article
                      key={`${item.year}-${item.type}-${idx}`}
                      data-era-year-item={idx}
                      aria-hidden={!isSlideActive}
                      className="absolute inset-0 flex flex-col justify-between gap-2 lg:gap-0 overflow-hidden"
                      style={{ opacity: 0, visibility: "hidden" }}
                    >
                      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain lg:overflow-visible lg:flex lg:items-center pr-0.5 lg:pr-0">
                        <SlideTextBlock
                          item={item}
                          className="py-0.5 lg:py-2"
                        />
                      </div>

                      {footerCompanies.length > 0 && (
                        <footer className="eitem-footer era-color-fade w-full shrink-0 pt-2 sm:pt-3 pb-[max(4px,env(safe-area-inset-bottom))] grid grid-cols-2 min-[700px]:flex min-[700px]:flex-wrap items-stretch min-[700px]:items-start gap-2 sm:gap-3.5 min-[700px]:gap-5 xl:gap-6">
                          {footerCompanies.map((comp) => (
                            <div
                              key={comp.id}
                              className="eitem-footer-col flex flex-col items-stretch min-[700px]:items-start gap-1 sm:gap-2 min-w-0"
                            >
                              <div
                                className="flex min-[700px]:inline-flex items-center justify-center rounded-lg px-2.5 py-1 shadow-sm h-10 min-[700px]:h-auto"
                                style={{
                                  backgroundColor: "var(--era-surface-bg)",
                                  border: "1px solid rgba(11, 29, 58, 0.12)",
                                }}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={comp.logo}
                                  alt={`${comp.name} logo`}
                                  className="block h-full w-auto max-w-full min-[700px]:h-[clamp(28px,4vw,44px)] min-[700px]:max-w-[122px] xl:max-w-[130px] object-contain"
                                />
                              </div>

                              {comp.url && (
                                <a
                                  href={comp.url}
                                  target="_blank"
                                  rel="noopener"
                                  tabIndex={isSlideActive ? undefined : -1}
                                  className="era-color-fade inline-flex items-center justify-center gap-1 rounded-full px-2 sm:px-2.5 py-1 text-[10px] sm:text-xs font-semibold shadow-sm transition-opacity duration-200 hover:opacity-90 whitespace-nowrap truncate"
                                  style={{
                                    backgroundColor: "var(--era-button-bg)",
                                    color: "var(--era-button-text)",
                                  }}
                                >
                                  <span className="truncate">{comp.buttonLabel}</span>
                                  <span aria-hidden="true" className="shrink-0">↗</span>
                                </a>
                              )}
                            </div>
                          ))}
                        </footer>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Left: Giant Year Odometer (Outlined "20", Solid Last Two Digits, No Underline) */}
          <div
            ref={yearMoveRef}
            className="pointer-events-none absolute top-0 z-20 will-change-transform"
            style={{ left: `${CONFIG.opening.leftPaddingVw}vw` }}
          >
            {leftIntroCaption ? (
              <div className="hidden lg:block overflow-hidden mb-3">
                <p
                  className="open-year-label era-color-fade text-center font-serif italic text-lg sm:text-2xl xl:text-3xl will-change-transform"
                  style={{ color: "var(--era-text)" }}
                >
                  {leftIntroCaption}
                </p>
              </div>
            ) : null}

            <div className="open-year-expand will-change-transform">
              <div
                ref={yearDigitsRef}
                aria-hidden="true"
                className="inline-flex items-center select-none font-extrabold [--era-outline-stroke:1.75px] lg:[--era-outline-stroke:3px]"
                style={{
                  fontFamily: EDITORIAL_DISPLAY_FONT,
                  lineHeight: 1,
                  letterSpacing: "-0.025em",
                  marginBlock: CONFIG.opening.trimMarginBlockEm,
                }}
              >
                {/* 4 digit columns: Cols 0–1 outlined, Cols 2–3 solid accent (all animate via diff) */}
                {[0, 1, 2, 3].map((colIdx) => {
                  const digitChar = firstYearStr[colIdx] ?? "0";
                  const isOutline = colIdx < 2;
                  return (
                    <div
                      key={colIdx}
                      data-open-col-wrap={colIdx}
                      className="era-color-fade relative overflow-hidden"
                      style={
                        isOutline
                          ? {
                            WebkitTextStrokeWidth: "var(--era-outline-stroke, 3px)",
                            WebkitTextStrokeColor: "var(--era-outline)",
                            color: "transparent",
                          }
                          : { color: "var(--era-accent)" }
                      }
                    >
                      <div className="open-odo-enter relative flex flex-col">
                        <span
                          data-odo-cell
                          aria-hidden="true"
                          className="invisible pointer-events-none select-none flex items-center justify-center leading-none"
                        >
                          {digitChar}
                        </span>
                        <span
                          data-digit-out={colIdx}
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 flex items-center justify-center leading-none opacity-0"
                        />
                        <span
                          data-digit-in={colIdx}
                          data-digit={digitChar}
                          className="absolute inset-0 flex items-center justify-center leading-none"
                        >
                          {digitChar}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Mobile (<1024px) soft bottom fade into white Footer on final 2026 slide */}
          <div
            ref={mobileFooterFadeRef}
            aria-hidden="true"
            className="lg:hidden pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[72px]"
            style={{
              background: siteContent.timeline.uiColors.fadeToBg,
              opacity: 0,
            }}
          />

          {/* Bottom Horizontal Rail (one dot button per slide, filled in accent up to currentIndex) */}
          {CONFIG.ENABLE_RAIL && (
            <nav
              aria-label={siteContent.companiesSection.title}
              className="relative z-40 shrink-0 mt-auto flex items-center px-3 sm:px-5 pt-3 pb-[calc(14px+env(safe-area-inset-bottom))] lg:mt-0 lg:absolute lg:inset-x-0 lg:bottom-0 lg:h-[60px] lg:px-[3vw] lg:py-0"
            >
              <div className="relative w-full lg:h-full flex flex-col justify-center">
                {/* Connecting track line & accent fill up to active slide */}
                <div className="relative w-full h-[2px] flex items-center">
                  <div className="relative w-full h-full flex overflow-hidden rounded-full">
                    <div
                      className="w-full h-full"
                      style={{
                        backgroundColor: "var(--era-accent)",
                        opacity: 0.25,
                      }}
                    />
                    <div
                      ref={railFillRef}
                      className="absolute inset-0 origin-left will-change-transform"
                      style={{ backgroundColor: "var(--era-accent)" }}
                    />
                  </div>
                </div>

                {/* Clickable Dot Buttons (filled in accent up to currentIndex; year labels visible along rail) */}
                <div className="relative w-full flex items-center justify-between -mt-[6px]">
                  {items.map((item, idx) => {
                    const isActive = isSectionActive && idx === currentIndex;
                    const isFilled = isSectionActive
                      ? idx <= currentIndex
                      : idx === 0;
                    const displayYear = item.year;
                    const compactYear = displayYear.replace(/^20/, "'");
                    const ariaYear = item.label ?? item.year;
                    const adjacentSameYearActive =
                      isSectionActive &&
                      ((idx > 0 &&
                        currentIndex === idx - 1 &&
                        items[idx - 1]?.year === item.year) ||
                        (idx < items.length - 1 &&
                          currentIndex === idx + 1 &&
                          items[idx + 1]?.year === item.year));
                    const showLabel =
                      isActive ||
                      (item.type !== "intro" && !adjacentSameYearActive);
                    const isFirst = idx === 0;
                    const isLast = idx === items.length - 1;
                    const labelAlignClass = isFirst
                      ? "left-0 translate-x-0"
                      : isLast
                        ? "right-0 translate-x-0"
                        : "left-1/2 -translate-x-1/2";

                    return (
                      <button
                        key={`${item.year}-${item.type}-dot-${idx}`}
                        type="button"
                        data-rail-dot={idx}
                        onClick={() => handleRailDotClick(idx)}
                        aria-label={`Milestone ${idx + 1} of ${items.length}: ${ariaYear}${
                          item.eraLabel ? ` — ${item.eraLabel}` : ` — ${item.headline}`
                        }`}
                        aria-current={isActive ? "step" : undefined}
                        className="group relative flex items-center justify-center focus:outline-none cursor-pointer w-[11px] h-[11px] lg:w-[13px] lg:h-[13px] before:content-[''] before:absolute before:-inset-y-3 before:-inset-x-1.5"
                      >
                        <span
                          className="era-rail-dot-active block rounded-full w-[8px] h-[8px] lg:w-[10px] lg:h-[10px]"
                          style={{
                            backgroundColor: isFilled
                              ? "var(--era-accent)"
                              : "var(--era-bg)",
                            border: isActive
                              ? "2px solid var(--era-text)"
                              : "2px solid var(--era-accent)",
                            transform: isActive ? "scale(1.35)" : "scale(1)",
                          }}
                        />
                        {showLabel && (
                          <span
                            className={`era-color-fade pointer-events-none absolute top-full mt-1.5 ${labelAlignClass} leading-none whitespace-nowrap text-[9px] sm:text-[11px] lg:text-[12px] transition-opacity duration-300`}
                            style={{
                              fontWeight: isActive ? 700 : 500,
                              color: "var(--era-text)",
                              opacity: isActive ? 1 : 0.72,
                            }}
                          >
                            <span className="sm:hidden">{compactYear}</span>
                            <span className="hidden sm:inline">{displayYear}</span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}

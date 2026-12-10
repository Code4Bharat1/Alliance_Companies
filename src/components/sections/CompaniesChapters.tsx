"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLocomotiveScroll } from "@/lib/scroll";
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
// Tunable Era Timeline Configuration (<= 5 screens total pinned budget)
// ============================================================================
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
    introHoldVh: 20, // Existing centered dwell after pin engages
    moveLeftScrollVh: 60, // Existing move-left segment
    yearStepVh: 15, // Base scroll window per slide
    chapterTransitionVh: 14, // Extra dwell across chapter changes
    breakVh: 38,
    finaleVh: 40, // Final 2026 scene hold
    exitReleaseVh: 20, // Footer entry release
    moveEase: "power2.inOut",
    fallInDurationSec: 0.36,
    fallInStaggerSec: 0.045,
    fallInTiltDeg: -8,
    fallInEase: "back.out(1.4)",
    fallOutDurationSec: 0.19,
    fallOutTiltDeg: 6,
    fallOutEase: "power2.in",
    wipeDurationSec: 0.7,
    wipeReverseSec: 0.7,
    itemSwapSec: 0.48,
    statCountSec: 1.1,
  },
  snap: {
    duration: { min: 0.3, max: 0.45 },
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

// Exact cubic-bezier(0.22, 1, 0.36, 1) ease-out curve for GSAP without extra plugins
function cubicBezier22_1_36_1(x: number): number {
  const t = Math.min(1, Math.max(0, x));
  const inv = 1 - t;
  return 1 - inv * inv * inv * (1 - 0.12 * t);
}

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
        {item.tagline}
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

interface YearSegmentSpec {
  type: "year" | "break";
  year: number;
  chapterIdx: number;
  itemIdx: number;
  startVh: number;
  endVh: number;
  labelName: string;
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

  // One canonical segment per slide (intros + 14 year milestones)
  let cursorVh = CONFIG.timing.introHoldVh + CONFIG.timing.moveLeftScrollVh;
  const segments: YearSegmentSpec[] = [];
  let prevChapterIdx = 0;

  for (let itemIdx = 0; itemIdx < items.length; itemIdx++) {
    const item = items[itemIdx];
    const yr = parseFourDigitYear(item?.year) ?? firstYearNum;
    const chIdx = getChapterForItem(item);

    const extraTransitionVh =
      itemIdx > 0 && chIdx !== prevChapterIdx
        ? CONFIG.timing.chapterTransitionVh
        : 0;
    const stepVh = CONFIG.timing.yearStepVh + extraTransitionVh;
    const yStart = cursorVh;
    const yEnd = cursorVh + stepVh;
    segments.push({
      type: "year",
      year: yr,
      chapterIdx: chIdx,
      itemIdx,
      startVh: yStart,
      endVh: yEnd,
      labelName: `year-${yr}-${itemIdx}`,
    });
    cursorVh = yEnd;
    prevChapterIdx = chIdx;
  }

  const totalVh = cursorVh + CONFIG.timing.finaleVh;

  // Progress bar ticks: 14 year milestones only (intro slides map to matching year tick)
  const railTicks: { year: string; firstItemIdx: number }[] = [];
  const itemToRailTickIdx: number[] = [];
  const yearToTickIdx = new Map<string, number>();

  items.forEach((item, idx) => {
    if (item.type === "intro") return;
    if (!yearToTickIdx.has(item.year)) {
      const tIdx = railTicks.length;
      yearToTickIdx.set(item.year, tIdx);
      railTicks.push({ year: item.year, firstItemIdx: idx });
    }
  });

  items.forEach((item, idx) => {
    const mapped = yearToTickIdx.get(item.year);
    itemToRailTickIdx[idx] = mapped ?? 0;
  });

  return {
    items,
    companiesMap,
    firstYearNum,
    firstYearStr: String(firstYearNum),
    segments,
    railTicks,
    itemToRailTickIdx,
    getThemeForItem,
    totalVh,
  };
}

const PLAN = buildEraTimelinePlan();
export const COMPANIES_PIN_LENGTH = `+=${PLAN.totalVh}%`;
export const TOTAL_COMPANIES_PIN_SCREENS = Number(
  (PLAN.totalVh / 100).toFixed(2)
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
  const railDotRef = useRef<HTMLSpanElement | null>(null);
  const mobileYearReserveRef = useRef<HTMLDivElement | null>(null);
  const mobileFooterFadeRef = useRef<HTMLDivElement | null>(null);

  const pinStRef = useRef<ScrollTrigger | null>(null);
  const labelProgressMapRef = useRef<Map<number, number>>(new Map());
  const goToSlideRef = useRef<((targetIdx: number) => void) | null>(null);
  const hasOpeningPulsedRef = useRef(false);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [activeSlideIdx, setActiveSlideIdx] = useState<number>(0);

  const {
    items,
    companiesMap,
    firstYearNum,
    firstYearStr,
    segments,
    railTicks,
    itemToRailTickIdx,
    getThemeForItem,
    totalVh,
  } = PLAN;

  const activeSlide: TimelineItem | undefined = items[activeSlideIdx] ?? items[0];
  const announcedYear =
    activeSlide?.year ?? firstYearStr;
  const leftIntroCaption =
    activeSlide?.type === "intro"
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
              Math.max(vw * 0.44, 150),
              235
            );
            targetScale = Math.min(1, dockedTargetWidthPx / widestYearWidth);
            dockedX = (vw >= 640 ? 24 : 20) - leftPadPx;
            startCenterY = remainingTop + remainingH * 0.44;
            const yearBlockH = Math.max(
              cellHeightPx,
              yearMove.offsetHeight || cellHeightPx
            );
            const dockedBlockH = yearBlockH * targetScale;
            leftCenterY = 10 + dockedBlockH / 2;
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
              ? `${Math.round(dockedBottomY + 8)}px`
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

        // Reversible Entry animation at "top 60%"
        const headerLines = gsap.utils.toArray<HTMLElement>(
          ".entry-header-line",
          headerEl
        );
        const openLabelEl =
          yearMove.querySelector<HTMLElement>(".open-year-label");
        const pulseEl = innerStage.querySelector<HTMLElement>(".open-ring-pulse");

        gsap.set(headerLines, { yPercent: reducedMotion ? 0 : 110, opacity: reducedMotion ? 0 : 1, force3D: true });
        gsap.set(enterDigits, {
          yPercent: reducedMotion ? 0 : 110,
          scale: reducedMotion ? 1 : 0.96,
          opacity: reducedMotion ? 0 : 1,
          force3D: true,
        });
        if (openLabelEl) {
          gsap.set(openLabelEl, {
            opacity: 0,
            y: reducedMotion ? 0 : 12,
            force3D: true,
          });
        }
        if (pulseEl) {
          gsap.set(pulseEl, {
            xPercent: -50,
            y: () => startCenterY,
            yPercent: -50,
            scale: CONFIG.opening.entrance.pulseStartScale,
            opacity: 0,
            transformOrigin: "center center",
            force3D: true,
          });
        }

        const entranceTl = gsap.timeline({ paused: true });
        if (headerLines.length) {
          entranceTl.to(
            headerLines,
            {
              yPercent: 0,
              opacity: 1,
              duration: reducedMotion ? 0.25 : CONFIG.opening.entrance.headerDuration,
              stagger: reducedMotion ? 0 : CONFIG.opening.entrance.headerStagger,
              ease: CONFIG.opening.entrance.headerEase,
              force3D: true,
            },
            0
          );
        }
        if (openLabelEl) {
          entranceTl.to(
            openLabelEl,
            {
              opacity: 1,
              y: 0,
              duration: reducedMotion ? 0.22 : 0.6,
              ease: "power3.out",
              force3D: true,
            },
            0.08
          );
        }
        entranceTl.to(
          enterDigits,
          {
            yPercent: 0,
            scale: 1,
            opacity: 1,
            duration: reducedMotion ? 0.25 : CONFIG.opening.entrance.digitDuration,
            stagger: reducedMotion ? 0 : CONFIG.opening.entrance.digitStagger,
            ease: CONFIG.opening.entrance.digitEase,
            force3D: true,
          },
          0.04
        );

        ScrollTrigger.create({
          id: isMobileLayout
            ? "companies-entry-reveal-mobile"
            : "companies-entry-reveal",
          trigger: sheet,
          start: CONFIG.opening.entrance.triggerStart,
          onEnter: () => {
            entranceTl.play();
            if (!reducedMotion && pulseEl && !hasOpeningPulsedRef.current) {
              hasOpeningPulsedRef.current = true;
              gsap.fromTo(
                pulseEl,
                {
                  scale: CONFIG.opening.entrance.pulseStartScale,
                  opacity: CONFIG.opening.entrance.pulseStartOpacity,
                },
                {
                  scale: CONFIG.opening.entrance.pulseEndScale,
                  opacity: 0,
                  duration: CONFIG.opening.entrance.pulseDuration,
                  ease: "power2.out",
                  force3D: true,
                }
              );
            }
          },
          onLeaveBack: () => {
            setColWrapsOverflow("hidden");
            entranceTl.reverse();
          },
        });

        // Initialize ALL item cards strictly hidden
        const enforceExclusiveVisibility = (activeItem: number) => {
          gsap.killTweensOf(yearMove, "autoAlpha,opacity");
          gsap.set(yearMove, { autoAlpha: 1 });
          gsap.set(yearDigits, { scale: 1, opacity: 1 });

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

        const maxRailTicksCount = Math.max(1, railTicks.length - 1);
        if (CONFIG.ENABLE_RAIL && railFillRef.current) {
          gsap.set(railFillRef.current, {
            scaleX: 0,
            transformOrigin: "left center",
            force3D: true,
          });
        }
        if (CONFIG.ENABLE_RAIL && railDotRef.current) {
          railDotRef.current.style.left = "0%";
        }

        // Track current active states for time-based transitions (reverse-safe)
        let currEraThemeKey: EraThemeKey = getThemeForItem(items[0]);
        let currItemIdx = -1;
        let introSettled = false;

        // Unified slide switcher: year zoom + falling digits + era colour cross-fade + ring pulse + Step 2 staggered content sequence + progress rail
        const activateMilestone = (targetIdx: number, reverse = false) => {
          if (targetIdx === currItemIdx) return;

          if (activeMilestoneTl) {
            activeMilestoneTl.kill();
            activeMilestoneTl = null;
          }

          const oldIdx = currItemIdx;
          currItemIdx = targetIdx;

          const activeItem = targetIdx >= 0 ? items[targetIdx] : undefined;
          const targetYear = activeItem
            ? (parseFourDigitYear(activeItem.year) ?? firstYearNum)
            : firstYearNum;
          const nextStr = String(targetYear).padStart(4, "0");
          const prevStr = currentYearStr;
          currentYearStr = nextStr;

          setActiveSlideIdx(Math.max(0, targetIdx));

          // Update progress fill & gliding dot smoothly (300-500ms ease)
          if (CONFIG.ENABLE_RAIL) {
            const activeTick =
              targetIdx >= 0 ? (itemToRailTickIdx[targetIdx] ?? 0) : 0;
            const frac = activeTick / maxRailTicksCount;
            if (railFillRef.current) {
              gsap.to(railFillRef.current, {
                scaleX: frac,
                duration: reducedMotion ? 0.18 : 0.42,
                ease: "power2.out",
                overwrite: "auto",
                force3D: true,
              });
            }
            if (railDotRef.current) {
              railDotRef.current.style.left = `${(frac * 100).toFixed(4)}%`;
            }
          }

          // Clean up ALL running digit tweens first so old & new digits never overlap
          const changedCols: number[] = [];
          for (let c = 0; c < 4; c++) {
            const outEl = outDigits[c];
            const inEl = inDigits[c];
            if (outEl) {
              gsap.killTweensOf(outEl);
              outEl.textContent = "";
              gsap.set(outEl, { opacity: 0, y: 0, rotation: 0 });
            }
            if (inEl) {
              gsap.killTweensOf(inEl);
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

          items.forEach((_, idx) => {
            if (idx !== oldIdx && idx !== targetIdx) {
              const strayCard = rightItems.querySelector<HTMLElement>(
                `[data-era-year-item="${idx}"]`
              );
              if (strayCard) {
                const { allTargets } = getSlideElements(strayCard);
                gsap.killTweensOf([strayCard, ...allTargets]);
                gsap.set(strayCard, {
                  autoAlpha: 0,
                  opacity: 0,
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
            }
          });

          const targetThemeKey = getThemeForItem(activeItem);
          const eraChanged = targetThemeKey !== currEraThemeKey;

          // Cross-fade background & text/accent CSS variables only when era changes (800ms ease-in-out)
          transitionEraWash(targetThemeKey);

          const reduceMotionNow =
            reducedMotion ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;

          // Restored background shapes / ring pulse & contour shift on slide / era transitions
          if (!reduceMotionNow) {
            if (eraChanged && pulseEl && targetIdx >= 0) {
              gsap.fromTo(
                pulseEl,
                {
                  x: isMobileLayout ? 0 : -window.innerWidth * 0.24,
                  y: isMobileLayout ? leftCenterY : startCenterY,
                  scale: 0.72,
                  opacity: 0.34,
                },
                {
                  scale: 1.38,
                  opacity: 0,
                  duration: 0.85,
                  ease: "power2.out",
                  overwrite: "auto",
                  force3D: true,
                }
              );
            }
            if (topoLayer && targetIdx >= 0) {
              const fracPos = targetIdx / Math.max(1, items.length - 1);
              gsap.to(topoLayer, {
                xPercent: -fracPos * 3.5,
                scale: 1 + fracPos * 0.04,
                duration: 0.85,
                ease: "sine.out",
                overwrite: "auto",
                force3D: true,
              });
            }
          }

          if (mobileFooterFadeRef.current && isMobileLayout) {
            const showFooterFade = targetIdx === items.length - 1;
            gsap.to(mobileFooterFadeRef.current, {
              autoAlpha: showFooterFade ? 1 : 0,
              duration: 0.35,
              ease: "power2.out",
              overwrite: "auto",
            });
          }

          const sharedTl = gsap.timeline();
          activeMilestoneTl = sharedTl;

          gsap.killTweensOf(yearMove, "autoAlpha,opacity");
          gsap.killTweensOf(yearDigits);
          if (reduceMotionNow) {
            gsap.set(yearMove, { autoAlpha: 1 });
          } else {
            sharedTl.to(
              yearMove,
              { autoAlpha: 1, duration: 0.24, ease: "power2.out" },
              0.02
            );
          }

          // 1. Falling digits animation + Year Digits zoom in (scale 0.88 -> 1, 780ms ease-out)
          if (changedCols.length) {
            if (reduceMotionNow) {
              changedCols.forEach((c) => {
                const inEl = inDigits[c];
                const cellEl = odoCells[c];
                if (cellEl) cellEl.textContent = nextStr[c];
                if (inEl) {
                  inEl.textContent = nextStr[c];
                  inEl.dataset.digit = nextStr[c];
                  gsap.set(inEl, { opacity: 1, y: 0, rotation: 0 });
                }
              });
            } else {
              setColWrapsOverflow("visible");
              const dropDist = Math.max(44, Math.round(cellHeightPx * 0.62));
              changedCols.forEach((c, staggerIdx) => {
                const outEl = outDigits[c];
                const inEl = inDigits[c];
                const staggerDelay = staggerIdx * CONFIG.timing.fallInStaggerSec;

                if (outEl) {
                  outEl.textContent = prevStr[c];
                  sharedTl.fromTo(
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
                    staggerDelay
                  );
                }

                const cellEl = odoCells[c];
                if (cellEl) {
                  cellEl.textContent = nextStr[c];
                }
                if (inEl) {
                  inEl.textContent = nextStr[c];
                  inEl.dataset.digit = nextStr[c];
                  sharedTl.fromTo(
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
                    staggerDelay + 0.05
                  );
                }
              });
            }
          }

          if (targetIdx >= 0) {
            if (reduceMotionNow) {
              sharedTl.fromTo(
                yearDigits,
                { opacity: 0.4, scale: 1 },
                { opacity: 1, scale: 1, duration: 0.24, ease: "power1.out" },
                0
              );
            } else {
              sharedTl.fromTo(
                yearDigits,
                { scale: 0.88, opacity: 0.25, willChange: "transform, opacity" },
                {
                  scale: 1,
                  opacity: 1,
                  duration: 0.78,
                  ease: cubicBezier22_1_36_1,
                  force3D: true,
                  onComplete: () => {
                    gsap.set(yearDigits, { clearProps: "willChange" });
                  },
                },
                0.04
              );
            }
          }

          // 2. Outgoing card exit FIRST (320ms, fades out + moves slightly left 24px before incoming starts)
          if (oldIdx >= 0) {
            const oldCard = rightItems.querySelector<HTMLElement>(
              `[data-era-year-item="${oldIdx}"]`
            );
            if (oldCard) {
              const { allTargets: oldTargets } = getSlideElements(oldCard);
              gsap.killTweensOf([oldCard, ...oldTargets]);

              if (reduceMotionNow) {
                sharedTl
                  .to(oldCard, { autoAlpha: 0, duration: 0.2 }, 0)
                  .set(
                    oldCard,
                    { visibility: "hidden", pointerEvents: "none" },
                    0.2
                  );
              } else {
                if (oldTargets.length) {
                  gsap.set(oldTargets, { willChange: "transform, opacity" });
                  sharedTl.to(
                    oldTargets,
                    {
                      x: reverse ? 24 : -24,
                      opacity: 0,
                      duration: 0.32,
                      ease: "power2.in",
                      force3D: true,
                      onComplete: () => {
                        gsap.set(oldTargets, {
                          x: 0,
                          y: 0,
                          scale: 1,
                          clearProps: "willChange",
                        });
                      },
                    },
                    0
                  );
                }
                sharedTl
                  .to(oldCard, { autoAlpha: 0, duration: 0.32 }, 0)
                  .set(
                    oldCard,
                    { visibility: "hidden", pointerEvents: "none" },
                    0.32
                  );
              }
            }
          }

          // 3. Incoming card enter AFTER outgoing exit (so two slides never show text at the same time)
          if (targetIdx >= 0) {
            const newCard = rightItems.querySelector<HTMLElement>(
              `[data-era-year-item="${targetIdx}"]`
            );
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
              gsap.killTweensOf([newCard, ...allTargets]);

              const enterBase = oldIdx >= 0 ? (reduceMotionNow ? 0.2 : 0.33) : 0.04;

              sharedTl.set(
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
              sharedTl.set(
                newCard,
                {
                  autoAlpha: 1,
                  opacity: 1,
                  visibility: "visible",
                  pointerEvents: "auto",
                },
                enterBase
              );

              if (reduceMotionNow) {
                if (allTargets.length) {
                  sharedTl.fromTo(
                    allTargets,
                    { opacity: 0 },
                    {
                      opacity: 1,
                      duration: 0.24,
                      stagger: 0.04,
                      ease: "power1.out",
                      onComplete: () => {
                        gsap.set(allTargets, { clearProps: "willChange" });
                      },
                    },
                    enterBase
                  );
                }
              } else {
                const enterX = reverse ? -40 : 40;
                // Step 2.2: Headline (slide from right 40px -> 0, 600ms)
                if (headerEls.length) {
                  sharedTl.fromTo(
                    headerEls,
                    { x: enterX, y: 0, opacity: 0 },
                    {
                      x: 0,
                      opacity: 1,
                      duration: 0.6,
                      ease: cubicBezier22_1_36_1,
                      force3D: true,
                      onComplete: () => {
                        gsap.set(headerEls, { clearProps: "willChange" });
                      },
                    },
                    enterBase
                  );
                }
                // Step 2.3: Tagline (slide from right, 120ms after headline)
                if (taglineEl) {
                  sharedTl.fromTo(
                    taglineEl,
                    { x: enterX, y: 0, opacity: 0 },
                    {
                      x: 0,
                      opacity: 1,
                      duration: 0.6,
                      ease: cubicBezier22_1_36_1,
                      force3D: true,
                      onComplete: () => {
                        gsap.set(taglineEl, { clearProps: "willChange" });
                      },
                    },
                    enterBase + 0.12
                  );
                }
                // Step 2.4: Proof pill (slide in with scale 0.95 -> 1, 120ms later)
                if (proofEl) {
                  sharedTl.fromTo(
                    proofEl,
                    { x: reverse ? -24 : 24, scale: 0.95, opacity: 0 },
                    {
                      x: 0,
                      scale: 1,
                      opacity: 1,
                      duration: 0.55,
                      ease: cubicBezier22_1_36_1,
                      force3D: true,
                      onComplete: () => {
                        gsap.set(proofEl, { clearProps: "willChange" });
                      },
                    },
                    enterBase + 0.24
                  );
                }
                // Step 2.5: Points (y 16px -> 0, 100ms apart)
                if (pointEls.length) {
                  sharedTl.fromTo(
                    pointEls,
                    { x: 0, y: 16, opacity: 0 },
                    {
                      y: 0,
                      opacity: 1,
                      duration: 0.48,
                      stagger: 0.1,
                      ease: cubicBezier22_1_36_1,
                      force3D: true,
                      onComplete: () => {
                        gsap.set(pointEls, { clearProps: "willChange" });
                      },
                    },
                    enterBase + 0.34
                  );
                }
                // Step 2.6: Footer logos & links last (fade & rise, left to right, stagger 95ms)
                if (footerEl) {
                  const footerAt =
                    enterBase + 0.34 + Math.max(1, pointEls.length) * 0.1;
                  sharedTl.fromTo(
                    footerEl,
                    { x: 0, y: 0, opacity: 0 },
                    {
                      y: 0,
                      opacity: 1,
                      duration: 0.32,
                      ease: "power2.out",
                      onComplete: () => {
                        gsap.set(footerEl, { clearProps: "willChange" });
                      },
                    },
                    footerAt
                  );
                  if (footerCols.length) {
                    sharedTl.fromTo(
                      footerCols,
                      { x: 0, y: 14, opacity: 0 },
                      {
                        y: 0,
                        opacity: 1,
                        duration: 0.46,
                        stagger: 0.095,
                        ease: cubicBezier22_1_36_1,
                        force3D: true,
                        onComplete: () => {
                          gsap.set(footerCols, { clearProps: "willChange" });
                        },
                      },
                      footerAt + 0.02
                    );
                  }
                }
              }
            }
          }

          assertVisibleOdometerYear(targetYear);
        };

        const transitionEraWash = (targetThemeKey: EraThemeKey) => {
          if (targetThemeKey === currEraThemeKey) return;
          currEraThemeKey = targetThemeKey;
          applyEraCssVars(targetThemeKey);
        };

        // Build single scrubbed master timeline (<= 5 screens)
        const tl = gsap.timeline({
          defaults: { ease: "none" },
        });

        const introHoldEndP = CONFIG.timing.introHoldVh / totalVh;
        const moveLeftDurP = CONFIG.timing.moveLeftScrollVh / totalVh;
        const introTotalEndP = introHoldEndP + moveLeftDurP;

        tl.addLabel("start", 0);

        // Segment A: 20vh introHold, then 60vh move (header leaves first 40%, year docks)
        tl.to(
          headerEl,
          {
            yPercent: -120,
            opacity: 0,
            duration: moveLeftDurP * CONFIG.header.slideOutFracOfMoveLeft,
            ease: CONFIG.header.slideOutEase,
            force3D: true,
          },
          introHoldEndP
        ).to(
          yearMove,
          {
            x: () => dockedX,
            y: () => leftCenterY,
            scale: () => targetScale,
            duration: moveLeftDurP,
            ease: CONFIG.timing.moveEase,
            force3D: true,
          },
          introHoldEndP
        );
        if (isMobileLayout && openLabelEl) {
          tl.to(
            openLabelEl,
            {
              opacity: 0,
              duration: moveLeftDurP * 0.45,
              ease: "power2.out",
            },
            introHoldEndP
          );
        }

        // Subtle scrubbed contour parallax across the pinned sequence
        if (topoLayer && !reducedMotion) {
          tl.fromTo(
            topoLayer,
            { yPercent: 0 },
            { yPercent: -14, duration: 1.0, ease: "none", force3D: true },
            0
          );
        }

        // Build per-milestone snap targets & label map on single pinned timeline
        const newLabelProgressMap = new Map<number, number>();
        const snapPoints: number[] = [];

        segments.forEach((seg) => {
          const startP = seg.startVh / totalVh;
          const endP = seg.endVh / totalVh;
          const durP = Math.max(0.001, endP - startP);
          const settleP = startP + durP * 0.45;

          if (seg.type === "year") {
            newLabelProgressMap.set(seg.itemIdx, settleP);
            snapPoints.push(settleP);
            tl.addLabel(seg.labelName, settleP);
          }
        });

        labelProgressMapRef.current = newLabelProgressMap;

        // Final hold
        tl.set({}, {}, 1.0);
        tl.addLabel("end", 1.0);

        // Dev-only assertion confirming rendered year digits match target milestone year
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

        let desiredMilestoneIdx = -1;
        let lockUntil = 0;
        let lastWheelTs = 0;
        let wheelGestureActive = false;
        let prevAbsDelta = 0;
        let touchStartY = 0;
        let touchStartX = 0;
        let touchDeckActive = false;
        let thumbSnapTimer: number | null = null;

        const clearThumbSnapTimer = () => {
          if (thumbSnapTimer !== null) {
            window.clearTimeout(thumbSnapTimer);
            thumbSnapTimer = null;
          }
        };

        let st: ScrollTrigger | null = null;

        const scrollWindowTo = (targetY: number, durationSec: number) => {
          const loco = getLocomotiveScroll();
          if (loco) {
            loco.scrollTo(targetY, {
              duration: reducedMotion ? 0 : durationSec,
              immediate: reducedMotion || durationSec === 0,
              lock: true,
            });
          } else {
            window.scrollTo({
              top: targetY,
              behavior: reducedMotion || durationSec === 0 ? "auto" : "smooth",
            });
          }
        };

        const getSlideScrollY = (idx: number): number => {
          const p = labelProgressMapRef.current.get(idx) ?? introTotalEndP;
          if (!st) return window.scrollY;
          return st.start + (st.end - st.start) * p;
        };

        const isDeckPinned = (): boolean => {
          if (!st) return false;
          const y = window.scrollY;
          return y >= st.start - 6 && y <= st.end + 6;
        };

        const navigateToSlide = (targetIdx: number, reverseHint?: boolean) => {
          const clampedIdx = Math.max(0, Math.min(items.length - 1, targetIdx));
          const now = performance.now();
          lockUntil = now + (reducedMotion ? 320 : 980);
          clearThumbSnapTimer();

          if (entranceTl.progress() < 1) {
            entranceTl.progress(1);
          }
          setColWrapsOverflow("visible");
          introSettled = true;

          const isRev =
            reverseHint !== undefined ? reverseHint : clampedIdx < currItemIdx;
          desiredMilestoneIdx = clampedIdx;
          activateMilestone(clampedIdx, isRev);

          scrollWindowTo(getSlideScrollY(clampedIdx), 0.72);
        };

        const exitDeck = (dir: -1 | 1) => {
          clearThumbSnapTimer();
          lockUntil = performance.now() + (reducedMotion ? 260 : 750);
          if (!st) return;
          if (dir < 0) {
            desiredMilestoneIdx = -1;
            introSettled = false;
            activateMilestone(-1, true);
            const targetY = Math.max(0, st.start - Math.round(window.innerHeight * 0.25));
            scrollWindowTo(targetY, 0.65);
          } else {
            const targetY = st.end + Math.round(window.innerHeight * 0.2);
            scrollWindowTo(targetY, 0.65);
          }
        };

        goToSlideRef.current = (idx: number) => {
          navigateToSlide(idx);
        };

        const syncAtProgress = (progress: number) => {
          // Do not interrupt locked discrete transitions / rail jumps
          if (performance.now() < lockUntil) return;

          const showStory = progress >= introTotalEndP - 0.015;
          if (showStory !== introSettled) {
            introSettled = showStory;
            if (!showStory) {
              desiredMilestoneIdx = -1;
              activateMilestone(-1, true);
              return;
            }
            setColWrapsOverflow("visible");
          }
          if (!showStory) return;

          let activeSeg = segments[0];
          for (let i = segments.length - 1; i >= 0; i--) {
            const s = segments[i];
            if (progress >= s.startVh / totalVh - 0.0005) {
              activeSeg = s;
              break;
            }
          }

          if (activeSeg.itemIdx !== desiredMilestoneIdx) {
            desiredMilestoneIdx = activeSeg.itemIdx;
            activateMilestone(
              desiredMilestoneIdx,
              desiredMilestoneIdx < currItemIdx
            );
          }

          clearThumbSnapTimer();
          thumbSnapTimer = window.setTimeout(() => {
            if (!st || performance.now() < lockUntil || !isDeckPinned()) return;
            const currentP = st.progress;
            let nearestIdx = 0;
            let minDist = Number.POSITIVE_INFINITY;
            snapPoints.forEach((sp, i) => {
              const d = Math.abs(sp - currentP);
              if (d < minDist) {
                minDist = d;
                nearestIdx = i;
              }
            });
            if (minDist > 0.008) {
              navigateToSlide(nearestIdx);
            }
          }, 180);
        };

        st = ScrollTrigger.create({
          id: isMobileLayout
            ? "companies-chapters-pin-mobile"
            : "companies-chapters-pin",
          trigger: stage,
          start: () => `top ${getNavHeightPx()}px`,
          end: `+=${totalVh}%`,
          pin: true,
          pinSpacing: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          animation: tl,
          onEnter: () => {
            if (entranceTl.progress() < 1) {
              entranceTl.progress(1);
            }
            setColWrapsOverflow("visible");
            if (performance.now() >= lockUntil && currItemIdx !== 0) {
              navigateToSlide(0, false);
            }
          },
          onEnterBack: () => {
            if (entranceTl.progress() < 1) {
              entranceTl.progress(1);
            }
            setColWrapsOverflow("visible");
            if (
              performance.now() >= lockUntil &&
              currItemIdx !== items.length - 1
            ) {
              navigateToSlide(items.length - 1, true);
            }
          },
          onUpdate: (self) => syncAtProgress(self.progress),
        });
        pinStRef.current = st;

        // One wheel notch / one trackpad swipe = one slide (capture before Lenis)
        const onWheelCapture = (e: WheelEvent) => {
          if (e.ctrlKey || !isDeckPinned()) return;
          if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

          const now = performance.now();
          const gap = now - lastWheelTs;
          lastWheelTs = now;
          const absDelta = Math.abs(e.deltaY);

          if (gap >= 140) {
            wheelGestureActive = false;
          }

          if (now < lockUntil) {
            e.preventDefault();
            e.stopPropagation();
            wheelGestureActive = true;
            prevAbsDelta = absDelta;
            return;
          }

          if (absDelta < 20) {
            e.preventDefault();
            e.stopPropagation();
            prevAbsDelta = absDelta;
            return;
          }

          if (wheelGestureActive && absDelta <= prevAbsDelta * 1.45) {
            e.preventDefault();
            e.stopPropagation();
            prevAbsDelta = absDelta;
            return;
          }

          const dir: -1 | 1 = e.deltaY > 0 ? 1 : -1;
          wheelGestureActive = true;
          prevAbsDelta = absDelta;

          if (currItemIdx <= 0 && dir === -1) {
            e.preventDefault();
            e.stopPropagation();
            exitDeck(-1);
            return;
          }
          if (currItemIdx >= items.length - 1 && dir === 1) {
            e.preventDefault();
            e.stopPropagation();
            exitDeck(1);
            return;
          }

          e.preventDefault();
          e.stopPropagation();
          const currentActive = currItemIdx < 0 ? 0 : currItemIdx;
          navigateToSlide(currentActive + dir, dir === -1);
        };

        const onTouchStartCapture = (e: TouchEvent) => {
          if (e.touches.length !== 1) return;
          touchStartY = e.touches[0].clientY;
          touchStartX = e.touches[0].clientX;
          touchDeckActive = isDeckPinned();
        };

        const onTouchMoveCapture = (e: TouchEvent) => {
          if (!touchDeckActive || e.touches.length !== 1) return;
          const dy = touchStartY - e.touches[0].clientY;
          const dx = touchStartX - e.touches[0].clientX;
          if (Math.abs(dy) <= Math.abs(dx)) return;
          if (Math.abs(dy) < 12) return;
          e.preventDefault();
          e.stopPropagation();
        };

        const onTouchEndCapture = (e: TouchEvent) => {
          if (!touchDeckActive) return;
          touchDeckActive = false;
          if (!e.changedTouches.length) return;
          const dy = touchStartY - e.changedTouches[0].clientY;
          const dx = touchStartX - e.changedTouches[0].clientX;
          if (Math.abs(dy) < 28 || Math.abs(dy) <= Math.abs(dx)) return;
          if (performance.now() < lockUntil) return;

          const dir: -1 | 1 = dy > 0 ? 1 : -1;
          if (currItemIdx <= 0 && dir === -1) {
            exitDeck(-1);
            return;
          }
          if (currItemIdx >= items.length - 1 && dir === 1) {
            exitDeck(1);
            return;
          }
          const currentActive = currItemIdx < 0 ? 0 : currItemIdx;
          navigateToSlide(currentActive + dir, dir === -1);
        };

        const onKeyDownCapture = (e: KeyboardEvent) => {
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
          if (!isDeckPinned()) return;

          let dir: -1 | 1 | 0 = 0;
          if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === "ArrowRight") {
            dir = 1;
          } else if (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "ArrowLeft") {
            dir = -1;
          }
          if (!dir) return;

          if (performance.now() < lockUntil) {
            e.preventDefault();
            return;
          }

          if (currItemIdx <= 0 && dir === -1) {
            e.preventDefault();
            exitDeck(-1);
            return;
          }
          if (currItemIdx >= items.length - 1 && dir === 1) {
            e.preventDefault();
            exitDeck(1);
            return;
          }

          e.preventDefault();
          const currentActive = currItemIdx < 0 ? 0 : currItemIdx;
          navigateToSlide(currentActive + dir, dir === -1);
        };

        window.addEventListener("wheel", onWheelCapture, {
          passive: false,
          capture: true,
        });
        window.addEventListener("touchstart", onTouchStartCapture, {
          passive: true,
          capture: true,
        });
        window.addEventListener("touchmove", onTouchMoveCapture, {
          passive: false,
          capture: true,
        });
        window.addEventListener("touchend", onTouchEndCapture, {
          passive: true,
          capture: true,
        });
        window.addEventListener("keydown", onKeyDownCapture, {
          capture: true,
        });

        const onRefreshInit = () => {
          if (activeMilestoneTl) {
            activeMilestoneTl.progress(1).kill();
            activeMilestoneTl = null;
          }
          measureAndFitLayout(false);
        };
        const onRefresh = () => {
          enforceExclusiveVisibility(currItemIdx);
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
          clearThumbSnapTimer();
          goToSlideRef.current = null;
          window.removeEventListener("wheel", onWheelCapture, true);
          window.removeEventListener("touchstart", onTouchStartCapture, true);
          window.removeEventListener("touchmove", onTouchMoveCapture, true);
          window.removeEventListener("touchend", onTouchEndCapture, true);
          window.removeEventListener("keydown", onKeyDownCapture, true);
          if (activeMilestoneTl) {
            activeMilestoneTl.kill();
            activeMilestoneTl = null;
          }
          if (refreshTimer !== null) window.clearTimeout(refreshTimer);
          window.removeEventListener("load", scheduleRefresh);
          ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
          ScrollTrigger.removeEventListener("refresh", onRefresh);
          pinStRef.current = null;
          entranceTl.kill();

          if (mobileYearReserveRef.current) {
            mobileYearReserveRef.current.style.height = "";
          }
          if (mobileFooterFadeRef.current) {
            gsap.set(mobileFooterFadeRef.current, { autoAlpha: 0 });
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
    itemToRailTickIdx,
    items,
    railTicks,
    reducedMotion,
    segments,
    totalVh,
  ]);

  const handleRailTickClick = (itemIdx: number) => {
    if (goToSlideRef.current) {
      goToSlideRef.current(itemIdx);
      return;
    }
    const st = pinStRef.current;
    const progress = labelProgressMapRef.current.get(itemIdx);
    if (!st || progress === undefined) return;
    const targetY = st.start + (st.end - st.start) * progress;
    const loco = getLocomotiveScroll();
    if (loco) {
      loco.scrollTo(targetY, { duration: reducedMotion ? 0 : 0.72 });
    } else {
      window.scrollTo({
        top: targetY,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    }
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
      className="era-stage-fade relative z-20 w-full overflow-hidden mt-0 lg:-mt-[100svh] rounded-none lg:rounded-t-[32px] lg:shadow-[0_-24px_60px_-30px_rgba(11,31,58,0.35)]"
      style={{
        backgroundColor: "var(--era-bg)",
        ...initialEraVars,
      }}
    >
      <div
        ref={stageRef}
        id="companies-chapters-stage"
        className="era-stage-fade relative w-full overflow-hidden h-[calc(100vh-var(--header-h,56px))] supports-[height:100dvh]:h-[calc(100dvh-var(--header-h,56px))] lg:supports-[height:100svh]:h-[calc(100svh-var(--header-h,56px))]"
        style={{
          backgroundColor: "var(--era-bg)",
        }}
      >
        <div
          ref={innerStageRef}
          className="relative z-10 w-full h-full overflow-hidden flex flex-col lg:block"
        >
          {/* Live region announcing settled years */}
          <div className="sr-only" aria-live="polite" aria-atomic="true">
            {announcedYear}
          </div>

          {/* Subtle Topographic Contour Layer (800ms ease-in-out opacity/filter cross-fade) */}
          <div
            aria-hidden="true"
            className="era-topo-layer pointer-events-none absolute -left-[30vw] -top-[20vh] w-[160vw] h-[160vh] z-[1] will-change-transform"
            style={{
              opacity: initialPalette.isDeep ? 0.06 : 0.08,
              filter: initialPalette.isDeep ? "invert(1)" : "none",
              transition: "opacity 800ms ease-in-out, filter 800ms ease-in-out",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/topo-far.svg"
              alt=""
              className="h-full w-full block select-none object-cover"
            />
          </div>

          {/* Opening Ring Pulse behind giant 2011 */}
          <div
            aria-hidden="true"
            className="open-ring-pulse pointer-events-none absolute left-1/2 top-0 z-[12] h-[56vw] w-[56vw] lg:h-[36vw] lg:w-[36vw] max-h-[480px] max-w-[480px] rounded-full border-2 will-change-transform"
            style={{ borderColor: "var(--era-accent)", opacity: 0 }}
          />

          {/* Centered Intro Header Block inside pinned stage */}
          <div
            ref={headerRef}
            className="absolute inset-x-0 top-0 lg:relative z-20 mx-auto max-w-4xl px-5 sm:px-10 pt-[3vh] lg:pt-[6vh] pb-2 text-center will-change-transform"
          >
            <div className="mx-auto max-w-3xl space-y-2 lg:space-y-3 text-center">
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

                  return (
                    <article
                      key={`${item.year}-${item.type}-${idx}`}
                      data-era-year-item={idx}
                      className="absolute inset-0 flex flex-col justify-between overflow-hidden"
                      style={{ opacity: 0 }}
                    >
                      <SlideTextBlock
                        item={item}
                        className="flex-1 min-h-0 py-1 lg:py-2"
                      />

                      {footerCompanies.length > 0 && (
                        <footer className="eitem-footer era-color-fade w-full shrink-0 pt-2.5 sm:pt-3 pb-[max(4px,env(safe-area-inset-bottom))] grid grid-cols-1 min-[360px]:grid-cols-2 min-[700px]:flex min-[700px]:flex-wrap items-start gap-3 min-[360px]:gap-3.5 min-[700px]:gap-5 xl:gap-6">
                          {footerCompanies.map((comp) => (
                            <div
                              key={comp.id}
                              className="eitem-footer-col flex flex-col items-start gap-2 sm:gap-2.5 min-w-0"
                            >
                              <div
                                className="inline-flex items-center rounded-lg px-2 py-1 shadow-sm"
                                style={{
                                  backgroundColor: "var(--era-surface-bg)",
                                  border: "1px solid rgba(11, 29, 58, 0.1)",
                                }}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={comp.logo}
                                  alt={`${comp.name} logo`}
                                  className="block h-[clamp(28px,4vw,44px)] w-auto max-w-[122px] xl:max-w-[130px] object-contain"
                                />
                              </div>

                              {comp.url && (
                                <a
                                  href={comp.url}
                                  target="_blank"
                                  rel="noopener"
                                  className="era-color-fade inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] sm:text-xs font-semibold shadow-sm transition-opacity duration-200 hover:opacity-90 whitespace-nowrap"
                                  style={{
                                    backgroundColor: "var(--era-button-bg)",
                                    color: "var(--era-button-text)",
                                  }}
                                >
                                  <span>{comp.buttonLabel}</span>
                                  <span aria-hidden="true">↗</span>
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

          {/* Bottom Horizontal Rail */}
          {CONFIG.ENABLE_RAIL && (
            <nav
              aria-label={siteContent.companiesSection.title}
              className="relative z-40 shrink-0 mt-auto flex items-center px-3 sm:px-5 pt-2 pb-[calc(12px+env(safe-area-inset-bottom))] lg:mt-0 lg:absolute lg:inset-x-0 lg:bottom-0 lg:h-[56px] lg:px-[3vw] lg:py-0"
            >
              <div className="relative w-full lg:h-full flex flex-col justify-center">
                {/* Progress track line, fill & gliding active dot in active era's accent colour */}
                <div className="relative w-full h-[2px] flex items-center">
                  <div className="relative w-full h-full flex overflow-hidden rounded-full">
                    <div
                      className="w-full h-full"
                      style={{
                        backgroundColor: "var(--era-accent)",
                        opacity: 0.28,
                      }}
                    />
                    <div
                      ref={railFillRef}
                      className="absolute inset-0 origin-left will-change-transform"
                      style={{ backgroundColor: "var(--era-accent)" }}
                    />
                  </div>
                  <span
                    ref={railDotRef}
                    aria-hidden="true"
                    className="era-rail-dot-active pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 rounded-full w-[11px] h-[11px] lg:w-[13px] lg:h-[13px] shadow-sm"
                    style={{
                      left: "0%",
                      backgroundColor: "var(--era-accent)",
                      border: "2px solid var(--era-text)",
                    }}
                  />
                </div>

                {/* Clickable Year Ticks (dynamically aligned to exact % stops) */}
                <div className="relative w-full flex items-start justify-between -mt-[5px]">
                  {railTicks.map((tick, tickIdx) => {
                    const activeRailTickIdx =
                      itemToRailTickIdx[activeSlideIdx] ?? 0;
                    const isActive = tickIdx === activeRailTickIdx;
                    const compactTickLabel = tick.year.replace(/^20/, "'");
                    return (
                      <button
                        key={tick.year}
                        type="button"
                        onClick={() => handleRailTickClick(tick.firstItemIdx)}
                        aria-label={tick.year}
                        className="group relative flex flex-col items-center focus:outline-none cursor-pointer w-[7px] lg:w-[9px] before:content-[''] before:absolute before:-inset-y-3 before:-inset-x-2"
                        aria-current={isActive ? "step" : undefined}
                      >
                        <span
                          className="block rounded-full transition-transform duration-300 w-[7px] h-[7px] lg:w-[9px] lg:h-[9px]"
                          style={{
                            backgroundColor: isActive
                              ? "transparent"
                              : "var(--era-bg)",
                            border: `2px solid ${
                              isActive ? "transparent" : "var(--era-accent)"
                            }`,
                          }}
                        />
                        <span
                          className="mt-1 leading-none whitespace-nowrap text-[9px] sm:text-[11px] lg:text-[12px] transition-opacity duration-300"
                          style={{
                            fontWeight: isActive ? 700 : 500,
                            color: "var(--era-text)",
                            opacity: isActive ? 1 : 0.72,
                          }}
                        >
                          <span className="sm:hidden">{compactTickLabel}</span>
                          <span className="hidden sm:inline">{tick.year}</span>
                        </span>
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

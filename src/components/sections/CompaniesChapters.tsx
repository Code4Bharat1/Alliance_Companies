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
  type EraChapterSpec,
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

const NO_HYPHEN_WRAP_STYLE: CSSProperties = {
  hyphens: "none",
  overflowWrap: "normal",
  wordBreak: "normal",
};

interface ResolvedEraPalette {
  bg: string;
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
  const t = siteContent.eraThemes[themeKey];
  if (mode === "tint") {
    return {
      bg: t.tintBg,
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

function resolveSlideLogos(
  item: TimelineItem,
  companiesMap: Map<string, CompanyItem>
): ResolvedTimelineCompany[] {
  const keys =
    item.logos && item.logos.length > 0
      ? item.logos
      : item.companyKey
        ? [item.companyKey]
        : [];
  return keys
    .map((k) => resolveTimelineCompany(k, companiesMap))
    .filter((c): c is ResolvedTimelineCompany => Boolean(c));
}

function getChapterYearSpanLabel(chapter: EraChapterSpec): string {
  const first = chapter.years[0];
  const last = chapter.years[chapter.years.length - 1];
  return first === last ? `${first}` : `${first}–${last}`;
}

function getSlideElements(card: HTMLElement) {
  const headerEls = gsap.utils.toArray<HTMLElement>(
    ".eitem-eyebrow, .eitem-headline",
    card
  );
  const taglineEl = card.querySelector<HTMLElement>(".eitem-tagline");
  const proofEl = card.querySelector<HTMLElement>(".eitem-proof");
  const pointEls = gsap.utils.toArray<HTMLElement>(".eitem-point", card);
  const footerEl = card.querySelector<HTMLElement>(".eitem-footer");
  const allTargets = [
    ...headerEls,
    ...(taglineEl ? [taglineEl] : []),
    ...(proofEl ? [proofEl] : []),
    ...pointEls,
    ...(footerEl ? [footerEl] : []),
  ];
  return { headerEls, taglineEl, proofEl, pointEls, footerEl, allTargets };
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

  // Milestone numbering (1..14) excludes intro slides
  const milestoneNumberByItem: (number | null)[] = [];
  let milestoneCounter = 0;
  items.forEach((item, idx) => {
    if (item.type === "intro") {
      milestoneNumberByItem[idx] = null;
    } else {
      milestoneCounter += 1;
      milestoneNumberByItem[idx] = milestoneCounter;
    }
  });
  const milestoneTotal = milestoneCounter;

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
    chapters,
    items,
    companiesMap,
    firstYearNum,
    firstYearStr: String(firstYearNum),
    openingLabel: siteContent.timeline.openingLabel,
    milestoneNumberByItem,
    milestoneTotal,
    segments,
    railTicks,
    itemToRailTickIdx,
    getChapterForYear,
    getChapterForItem,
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
  const rightHeadersRef = useRef<HTMLDivElement | null>(null);
  const rightItemsRef = useRef<HTMLDivElement | null>(null);
  const railFillRef = useRef<HTMLDivElement | null>(null);
  const mobileYearReserveRef = useRef<HTMLDivElement | null>(null);
  const mobileFooterFadeRef = useRef<HTMLDivElement | null>(null);

  const pinStRef = useRef<ScrollTrigger | null>(null);
  const labelProgressMapRef = useRef<Map<number, number>>(new Map());
  const hasOpeningPulsedRef = useRef(false);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [activeSlideIdx, setActiveSlideIdx] = useState<number>(0);

  const {
    chapters,
    items,
    companiesMap,
    firstYearNum,
    firstYearStr,
    openingLabel,
    milestoneNumberByItem,
    milestoneTotal,
    segments,
    railTicks,
    itemToRailTickIdx,
    getChapterForItem,
    getThemeForItem,
    totalVh,
  } = PLAN;

  const activeSlide = items[activeSlideIdx] ?? items[0];
  const announcedYear =
    activeSlide?.year ?? firstYearStr;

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

  // Unified Pinned Era Scene Stage (Desktop >=1024px & Mobile <1024px)
  useEffect(() => {
    if (reducedMotion || !fontsLoaded) return;
    const sheet = sheetRef.current;
    const stage = stageRef.current;
    const innerStage = innerStageRef.current;
    const headerEl = headerRef.current;
    const yearMove = yearMoveRef.current;
    const yearDigits = yearDigitsRef.current;
    const leftSlot = leftSlotRef.current;
    const rightSlot = rightSlotRef.current;
    const rightHeaders = rightHeadersRef.current;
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
      !rightHeaders ||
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

        const mobileHeaderTops = new Map<number, number>();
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
          rightHeaders.style.marginTop = "";

          // 2. FitText on Chapter Titles + Item Headlines + Word-level line splits
          const titleEls = gsap.utils.toArray<HTMLElement>(
            ".era-chapter-title",
            rightHeaders
          );
          titleEls.forEach((tEl) => {
            tEl.style.fontSize = isMobileLayout
              ? "clamp(1.2rem, 2.8svh, 2rem)"
              : CONFIG.chapterHeader.titleClamp;
            const maxW = rightHeaders.clientWidth - (isMobileLayout ? 0 : 8);
            const maxTitleH = stageHeight * (isMobileLayout ? 0.14 : 0.24);
            const minTitlePx = isMobileLayout
              ? 17
              : CONFIG.chapterHeader.titleMinPx;
            let fs = Number.parseFloat(getComputedStyle(tEl).fontSize);
            while (
              (tEl.scrollWidth > maxW || tEl.clientHeight > maxTitleH) &&
              fs > minTitlePx
            ) {
              fs -= 2;
              tEl.style.fontSize = `${fs}px`;
            }
          });

          // 3. Position items below chapter header (desktop) or vertically balanced & fit-to-screen (mobile)
          const chHeadersList = Array.from(
            rightHeaders.querySelectorAll<HTMLElement>("[data-era-ch-header]")
          );
          const maxHeaderH = chHeadersList.reduce(
            (mx, el) => Math.max(mx, el.offsetHeight),
            isMobileLayout ? 48 : 88
          );
          rightItems.style.top = isMobileLayout ? "" : `${maxHeaderH + 12}px`;

          const itemCards = gsap.utils.toArray<HTMLElement>(
            "[data-era-year-item]",
            rightItems
          );
          const availSlotH = Math.max(
            isMobileLayout ? 180 : 200,
            isMobileLayout ? rightSlot.clientHeight - 4 : rightItems.clientHeight
          );

          itemCards.forEach((card) => {
            const itemIdx = Number(card.dataset.eraYearItem ?? "-1");
            const chIdx = Number(card.dataset.eraChIdx ?? "0");
            const contentEl = card.querySelector<HTMLElement>(".eitem-content");
            const headEl = card.querySelector<HTMLElement>(".eitem-headline");
            const taglineEl = card.querySelector<HTMLElement>(".eitem-tagline");
            const pointsListEl = card.querySelector<HTMLElement>(
              ".eitem-points-list"
            );
            const footerEl = card.querySelector<HTMLElement>(".eitem-footer");

            card.style.transform = "";
            card.style.transformOrigin = "";
            card.style.top = "";
            card.style.bottom = "";
            if (contentEl) contentEl.style.gap = "";
            if (headEl) headEl.style.fontSize = "";
            if (taglineEl) taglineEl.style.fontSize = "";
            if (pointsListEl) pointsListEl.style.fontSize = "";

            const chHeadEl = chHeadersList[chIdx];
            const chH = chHeadEl ? chHeadEl.offsetHeight : 52;
            const headerGap = isMobileLayout
              ? stageHeight < 660
                ? 6
                : 10
              : 0;
            const topPad = isMobileLayout ? (stageHeight < 660 ? 2 : 8) : 0;

            if (isMobileLayout) {
              mobileHeaderTops.set(itemIdx, topPad);
              mobileItemTops.set(itemIdx, topPad + chH + headerGap);
              card.style.top = `${topPad + chH + headerGap}px`;
              card.style.bottom = "4px";
            }

            const cardMaxH = isMobileLayout
              ? Math.max(150, availSlotH - (topPad + chH + headerGap) - 4)
              : Math.max(200, availSlotH);

            const getNeededH = () =>
              (contentEl ? contentEl.scrollHeight : card.scrollHeight) +
              (footerEl ? footerEl.offsetHeight : 0);

            if (getNeededH() > cardMaxH && contentEl) {
              contentEl.style.gap = isMobileLayout ? "6px" : "10px";
            }

            if (getNeededH() > cardMaxH && headEl) {
              let hFs = Number.parseFloat(getComputedStyle(headEl).fontSize);
              const minHFs = isMobileLayout ? 17 : 20;
              while (getNeededH() > cardMaxH && hFs > minHFs) {
                hFs -= 1;
                headEl.style.fontSize = `${hFs}px`;
              }
            }

            if (getNeededH() > cardMaxH && taglineEl) {
              let tFs = Number.parseFloat(getComputedStyle(taglineEl).fontSize);
              const minTFs = 13;
              while (getNeededH() > cardMaxH && tFs > minTFs) {
                tFs -= 0.5;
                taglineEl.style.fontSize = `${tFs}px`;
              }
            }

            if (getNeededH() > cardMaxH && pointsListEl) {
              let pFs = Number.parseFloat(getComputedStyle(pointsListEl).fontSize);
              const minPFs = 12.5;
              while (getNeededH() > cardMaxH && pFs > minPFs) {
                pFs -= 0.5;
                pointsListEl.style.fontSize = `${pFs}px`;
              }
            }

            const effectiveCardH = getNeededH();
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

        gsap.set(headerLines, { yPercent: 110, force3D: true });
        gsap.set(enterDigits, { yPercent: 110, scale: 0.96, force3D: true });
        if (openLabelEl) gsap.set(openLabelEl, { opacity: 0, y: 12, force3D: true });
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
              duration: CONFIG.opening.entrance.headerDuration,
              stagger: CONFIG.opening.entrance.headerStagger,
              ease: CONFIG.opening.entrance.headerEase,
              force3D: true,
            },
            0
          );
        }
        if (openLabelEl) {
          entranceTl.to(
            openLabelEl,
            { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", force3D: true },
            0.08
          );
        }
        entranceTl.to(
          enterDigits,
          {
            yPercent: 0,
            scale: 1,
            duration: CONFIG.opening.entrance.digitDuration,
            stagger: CONFIG.opening.entrance.digitStagger,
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
            if (pulseEl && !hasOpeningPulsedRef.current) {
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

        // Initialize ALL chapter headers & item cards strictly hidden
        const enforceExclusiveVisibility = (
          activeItem: number,
          activeChapter: number
        ) => {
          gsap.killTweensOf(yearMove, "autoAlpha,opacity");
          gsap.set(yearMove, { autoAlpha: 1 });

          chapters.forEach((_, cIdx) => {
            const chHead = rightHeaders.querySelector<HTMLElement>(
              `[data-era-ch-header="${cIdx}"]`
            );
            if (!chHead) return;
            gsap.killTweensOf(chHead);
            if (cIdx === activeChapter) {
              if (isMobileLayout && activeItem >= 0) {
                chHead.style.top = `${mobileHeaderTops.get(activeItem) ?? 0}px`;
              }
              gsap.set(chHead, {
                autoAlpha: 1,
                opacity: 1,
                visibility: "visible",
                pointerEvents: "auto",
                y: 0,
                force3D: true,
              });
            } else {
              gsap.set(chHead, {
                autoAlpha: 0,
                opacity: 0,
                visibility: "hidden",
                pointerEvents: "none",
                y: 18,
                force3D: true,
              });
            }
          });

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
                gsap.set(allTargets, { y: 0, opacity: 1 });
              }
            } else {
              gsap.set(card, {
                autoAlpha: 0,
                opacity: 0,
                visibility: "hidden",
                pointerEvents: "none",
              });
              if (allTargets.length) {
                gsap.set(allTargets, { y: 14, opacity: 0 });
              }
            }
          });
        };

        enforceExclusiveVisibility(-1, -1);

        if (CONFIG.ENABLE_RAIL && railFillRef.current) {
          gsap.set(railFillRef.current, {
            scaleX: 0,
            transformOrigin: "left center",
            force3D: true,
          });
        }

        // Track current active states for time-based transitions (reverse-safe)
        let currChapterIdx = -1;
        let currEraThemeKey: EraThemeKey = getThemeForItem(items[0]);
        let currItemIdx = -1;
        let introSettled = false;

        // Unified single-source-of-truth milestone switcher (drives year digits + header + content + era wash + rail in ONE shared timeline)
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

          const targetEra = activeItem ? getChapterForItem(activeItem) : 0;
          const oldChIdx = currChapterIdx;
          const newChIdx = targetIdx >= 0 ? targetEra : -1;
          currChapterIdx = newChIdx;

          setActiveSlideIdx(Math.max(0, targetIdx));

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

          // Force-hide ALL non-active chapter headers and non-active milestone cards first (zero overlap)
          chapters.forEach((_, cIdx) => {
            const chEl = rightHeaders.querySelector<HTMLElement>(
              `[data-era-ch-header="${cIdx}"]`
            );
            if (!chEl) return;
            gsap.killTweensOf(chEl);
            if (cIdx !== oldChIdx && cIdx !== newChIdx) {
              gsap.set(chEl, {
                autoAlpha: 0,
                opacity: 0,
                visibility: "hidden",
                pointerEvents: "none",
                y: 0,
              });
            }
          });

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
              }
            }
          });

          const targetThemeKey = getThemeForItem(activeItem);

          // Cross-fade background & text/accent CSS variables only when era changes
          transitionEraWash(targetThemeKey);
          if (mobileFooterFadeRef.current && isMobileLayout) {
            const showFooterFade =
              targetIdx >= 0 && newChIdx === chapters.length - 1;
            gsap.to(mobileFooterFadeRef.current, {
              autoAlpha: showFooterFade ? 1 : 0,
              duration: 0.35,
              ease: "power2.out",
              overwrite: "auto",
            });
          }

          const sharedTl = gsap.timeline();
          activeMilestoneTl = sharedTl;
          const reduceMotionNow = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
          ).matches;

          gsap.killTweensOf(yearMove, "autoAlpha,opacity");
          if (reduceMotionNow) {
            gsap.set(yearMove, { autoAlpha: 1 });
          } else {
            sharedTl.to(
              yearMove,
              { autoAlpha: 1, duration: 0.24, ease: "power2.out" },
              0.04
            );
          }

          // 0. Chapter Header transition INSIDE the same shared timeline
          if (oldChIdx >= 0 && oldChIdx !== newChIdx) {
            const oldChEl = rightHeaders.querySelector<HTMLElement>(
              `[data-era-ch-header="${oldChIdx}"]`
            );
            if (oldChEl) {
              if (reduceMotionNow) {
                sharedTl.set(
                  oldChEl,
                  {
                    autoAlpha: 0,
                    opacity: 0,
                    visibility: "hidden",
                    pointerEvents: "none",
                  },
                  0
                );
              } else {
                sharedTl
                  .to(
                    oldChEl,
                    {
                      autoAlpha: 0,
                      y: reverse ? 16 : -16,
                      duration: 0.18,
                      ease: "power2.in",
                    },
                    0
                  )
                  .set(
                    oldChEl,
                    {
                      visibility: "hidden",
                      pointerEvents: "none",
                    },
                    0.18
                  );
              }
            }
          }
          if (newChIdx >= 0) {
            const newChEl = rightHeaders.querySelector<HTMLElement>(
              `[data-era-ch-header="${newChIdx}"]`
            );
            if (newChEl) {
              if (isMobileLayout && targetIdx >= 0) {
                newChEl.style.top = `${mobileHeaderTops.get(targetIdx) ?? 0}px`;
              }
              if (reduceMotionNow) {
                sharedTl.set(
                  newChEl,
                  {
                    autoAlpha: 1,
                    opacity: 1,
                    visibility: "visible",
                    pointerEvents: "auto",
                    y: 0,
                  },
                  0
                );
              } else if (newChIdx === oldChIdx) {
                sharedTl.to(
                  newChEl,
                  {
                    autoAlpha: 1,
                    y: 0,
                    duration: 0.22,
                    ease: "power2.out",
                    pointerEvents: "auto",
                  },
                  0
                );
              } else {
                sharedTl.fromTo(
                  newChEl,
                  {
                    autoAlpha: 0,
                    y: reverse ? -16 : 16,
                    visibility: "visible",
                    pointerEvents: "auto",
                  },
                  {
                    autoAlpha: 1,
                    y: 0,
                    duration: 0.34,
                    ease: "power3.out",
                  },
                  0.06
                );
              }
            }
          }

          // 1. Falling digits animation (part of the same shared timeline as content)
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

          // 2. Outgoing card exit in the SAME shared timeline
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
                  sharedTl.to(
                    oldTargets,
                    {
                      y: reverse ? 10 : -10,
                      opacity: 0,
                      duration: 0.18,
                      ease: "power2.in",
                    },
                    0
                  );
                }
                sharedTl
                  .to(oldCard, { autoAlpha: 0, duration: 0.18 }, 0)
                  .set(
                    oldCard,
                    { visibility: "hidden", pointerEvents: "none" },
                    0.18
                  );
              }
            }
          }

          // 3. Incoming card enter: headline -> tagline -> proof -> points (95ms stagger) -> footer last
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
                allTargets,
              } = getSlideElements(newCard);
              gsap.killTweensOf([newCard, ...allTargets]);

              sharedTl.set(
                newCard,
                {
                  autoAlpha: 1,
                  opacity: 1,
                  visibility: "visible",
                  pointerEvents: "auto",
                },
                0
              );

              const dur = CONFIG.timing.itemSwapSec;
              const startOffset = 0.04;
              const enterY = reduceMotionNow ? 0 : reverse ? -14 : 14;
              const step = 0.095;

              if (headerEls.length) {
                sharedTl.fromTo(
                  headerEls,
                  { y: enterY, opacity: 0 },
                  {
                    y: 0,
                    opacity: 1,
                    duration: dur,
                    ease: "power2.out",
                    force3D: !reduceMotionNow,
                  },
                  startOffset
                );
              }
              if (taglineEl) {
                sharedTl.fromTo(
                  taglineEl,
                  { y: enterY, opacity: 0 },
                  {
                    y: 0,
                    opacity: 1,
                    duration: dur,
                    ease: "power2.out",
                    force3D: !reduceMotionNow,
                  },
                  startOffset + step
                );
              }
              if (proofEl) {
                sharedTl.fromTo(
                  proofEl,
                  { y: enterY, opacity: 0 },
                  {
                    y: 0,
                    opacity: 1,
                    duration: dur,
                    ease: "power2.out",
                    force3D: !reduceMotionNow,
                  },
                  startOffset + step * 2
                );
              }
              if (pointEls.length) {
                sharedTl.fromTo(
                  pointEls,
                  { y: enterY, opacity: 0 },
                  {
                    y: 0,
                    opacity: 1,
                    duration: dur,
                    stagger: step,
                    ease: "power2.out",
                    force3D: !reduceMotionNow,
                  },
                  startOffset + step * 3
                );
              }
              if (footerEl) {
                const footerAt =
                  startOffset + step * (3 + Math.max(1, pointEls.length));
                sharedTl.fromTo(
                  footerEl,
                  { y: enterY, opacity: 0 },
                  {
                    y: 0,
                    opacity: 1,
                    duration: dur,
                    ease: "power2.out",
                    force3D: !reduceMotionNow,
                  },
                  footerAt
                );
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
        if (topoLayer) {
          tl.fromTo(
            topoLayer,
            { yPercent: 0 },
            { yPercent: -14, duration: 1.0, ease: "none", force3D: true },
            0
          );
        }

        // Build per-milestone snap targets, rail progress & stamp drift on single scrubbed timeline
        const newLabelProgressMap = new Map<number, number>();
        const snapPoints: number[] = [0];
        const maxRailTicks = Math.max(1, railTicks.length - 1);
        let prevScheduledTickIdx = 0;

        segments.forEach((seg) => {
          const startP = seg.startVh / totalVh;
          const endP = seg.endVh / totalVh;
          const durP = Math.max(0.001, endP - startP);
          const settleP = startP + durP * 0.45;

          if (seg.type === "year") {
            const segTickIdx = itemToRailTickIdx[seg.itemIdx] ?? 0;
            if (
              segTickIdx > prevScheduledTickIdx &&
              CONFIG.ENABLE_RAIL &&
              railFillRef.current
            ) {
              prevScheduledTickIdx = segTickIdx;
              tl.to(
                railFillRef.current,
                {
                  scaleX: segTickIdx / maxRailTicks,
                  duration: durP * 0.72,
                  ease: "power2.out",
                  immediateRender: false,
                  force3D: true,
                },
                startP
              );
            }

            newLabelProgressMap.set(seg.itemIdx, settleP);
            snapPoints.push(settleP);
            tl.addLabel(seg.labelName, settleP);
          } else {
            snapPoints.push(settleP);
            tl.addLabel(seg.labelName, settleP);
          }
        });

        snapPoints.push(1.0);
        labelProgressMapRef.current = newLabelProgressMap;

        // Final hold through 500vh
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
        let stepTimer: number | null = null;

        const clearStepTimer = () => {
          if (stepTimer !== null) {
            window.clearTimeout(stepTimer);
            stepTimer = null;
          }
        };

        const stepTowardDesired = () => {
          clearStepTimer();
          if (desiredMilestoneIdx === currItemIdx) return;

          if (desiredMilestoneIdx < 0) {
            activateMilestone(-1, true);
            return;
          }

          const gap = desiredMilestoneIdx - currItemIdx;
          if (Math.abs(gap) <= 3 && Math.abs(gap) > 1 && currItemIdx >= 0) {
            const nextIdx = currItemIdx + Math.sign(gap);
            activateMilestone(nextIdx, nextIdx < currItemIdx);
            stepTimer = window.setTimeout(stepTowardDesired, 120);
          } else {
            activateMilestone(
              desiredMilestoneIdx,
              desiredMilestoneIdx < currItemIdx
            );
          }
        };

        const syncAtProgress = (progress: number) => {
          // 1. Before moveLeft finishes: stay clean on opening 2011
          const showStory = progress >= introTotalEndP - 0.015;
          if (showStory !== introSettled) {
            introSettled = showStory;
            if (!showStory) {
              desiredMilestoneIdx = -1;
              clearStepTimer();
              activateMilestone(-1, true);
              return;
            }
            setColWrapsOverflow("visible");
          }
          if (!showStory) return;

          // 2. Compute active milestone from scroll position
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
            stepTowardDesired();
          }
        };

        const st = ScrollTrigger.create({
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
          snap: CONFIG.ENABLE_YEAR_SNAP
            ? {
              snapTo: snapPoints,
              duration: CONFIG.snap.duration,
              delay: CONFIG.snap.delay,
              inertia: CONFIG.snap.inertia,
            }
            : undefined,
          onEnter: () => {
            if (entranceTl.progress() < 1) {
              entranceTl.progress(1);
            }
            setColWrapsOverflow("visible");
          },
          onUpdate: (self) => syncAtProgress(self.progress),
        });
        pinStRef.current = st;

        const onRefreshInit = () => {
          if (activeMilestoneTl) {
            activeMilestoneTl.progress(1).kill();
            activeMilestoneTl = null;
          }
          measureAndFitLayout(false);
        };
        const onRefresh = () => {
          enforceExclusiveVisibility(currItemIdx, currChapterIdx);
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
          clearStepTimer();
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
          rightHeaders.style.marginTop = "";
          rightItems.style.top = "";
          rightHeaders
            .querySelectorAll<HTMLElement>("[data-era-ch-header]")
            .forEach((el) => {
              el.style.top = "";
            });
          rightItems
            .querySelectorAll<HTMLElement>("[data-era-year-item]")
            .forEach((card) => {
              card.style.top = "";
              card.style.bottom = "";
              card.style.transform = "";
              card.style.transformOrigin = "";
            });
          rightItems
            .querySelectorAll<HTMLElement>(
              ".eitem-content, .eitem-headline, .eitem-tagline, .eitem-points-list"
            )
            .forEach((el) => {
              el.style.gap = "";
              el.style.fontSize = "";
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
    chapters,
    firstYearNum,
    firstYearStr,
    fontsLoaded,
    getChapterForItem,
    getThemeForItem,
    itemToRailTickIdx,
    items,
    railTicks,
    reducedMotion,
    segments,
    totalVh,
  ]);

  const handleRailTickClick = (itemIdx: number) => {
    const st = pinStRef.current;
    const progress = labelProgressMapRef.current.get(itemIdx);
    if (!st || progress === undefined) return;
    const targetY = st.start + (st.end - st.start) * progress;
    const loco = getLocomotiveScroll();
    if (loco) {
      loco.scrollTo(targetY, { duration: 1.0 });
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  // ============================================================================
  // REDUCED MOTION: Static, all chapters visible immediately
  // ============================================================================
  if (reducedMotion) {
    return (
      <div className="space-y-12 pb-16">
        <div
          className="mx-auto max-w-7xl px-6 sm:px-10 text-center pb-[4vh]"
          style={{ paddingTop: `${CONFIG.header.paddingTopVh}vh` }}
        >
          <div className="mx-auto max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-green)]">
              {siteContent.companiesSection.eyebrow}
            </p>
            <h2
              id="companies-heading"
              className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--color-navy)] leading-[1.05]"
            >
              <MilestoneHeading />
            </h2>
            <p className="text-base sm:text-lg text-[var(--color-navy-muted)] leading-relaxed">
              <MilestoneSubtitle />
            </p>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-[3vw] space-y-10">
          {chapters.map((ch, cIdx) => {
            const pal = getResolvedEraPalette(ch.theme, CONFIG.ERA_WASH_MODE);
            const chItems = items.filter((it) => getChapterForItem(it) === cIdx);
            return (
              <section
                key={ch.id}
                className="rounded-[28px] p-10 space-y-8 shadow-sm"
                style={{ backgroundColor: pal.bg, color: pal.text }}
              >
                <div className="flex items-baseline justify-between border-b border-current/15 pb-4">
                  <h3
                    className="text-5xl font-extrabold uppercase tracking-[-0.015em]"
                    style={{ fontFamily: EDITORIAL_DISPLAY_FONT }}
                  >
                    {ch.no} / 0{chapters.length} — {ch.title}
                  </h3>
                  <span
                    className="text-xs font-semibold uppercase tracking-[0.2em]"
                    style={{ color: pal.accentText }}
                  >
                    {ch.label} · {getChapterYearSpanLabel(ch)}
                  </span>
                </div>
                <div className="space-y-8">
                  {chItems.map((it, itIdx) => {
                    const globalIdx = items.indexOf(it);
                    const milestoneNum =
                      globalIdx >= 0 ? milestoneNumberByItem[globalIdx] : null;
                    const displayYear = it.label ?? it.year;
                    const eyebrowText =
                      milestoneNum !== null
                        ? `${displayYear} · ${it.chapter} · Milestone ${milestoneNum} of ${milestoneTotal}`
                        : `${it.eraLabel ?? it.headline} · ${it.chapter}`;
                    const footerCompanies = resolveSlideLogos(it, companiesMap);
                    const footerLinks = footerCompanies.filter((c) => Boolean(c.url));
                    const itemPal = getResolvedEraPalette(
                      getThemeForItem(it),
                      CONFIG.ERA_WASH_MODE
                    );
                    return (
                      <div
                        key={`${it.year}-${it.type}-${itIdx}`}
                        className="flex flex-col gap-6 rounded-2xl p-6 sm:p-8"
                        style={{
                          backgroundColor: itemPal.bgCss,
                          color: itemPal.textCss,
                        }}
                      >
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                          <div className="lg:col-span-4">
                            <p
                              className="text-6xl sm:text-7xl font-extrabold tracking-[-0.02em] leading-none"
                              style={{ fontFamily: EDITORIAL_DISPLAY_FONT }}
                            >
                              <span
                                style={{
                                  WebkitTextStroke: `2.5px ${itemPal.outlineCss}`,
                                  color: "transparent",
                                }}
                              >
                                {it.year.slice(0, 2)}
                              </span>
                              <span style={{ color: itemPal.accentCss }}>
                                {it.year.slice(2)}
                              </span>
                            </p>
                          </div>
                          <div className="lg:col-span-8 space-y-4">
                            <p
                              className="text-xs font-bold uppercase tracking-[0.16em]"
                              style={{ color: itemPal.accentTextCss }}
                            >
                              {eyebrowText}
                            </p>
                            <h4
                              className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight leading-[1.06]"
                              style={NO_HYPHEN_WRAP_STYLE}
                            >
                              {it.headline}
                            </h4>
                            <p
                              className="font-serif italic text-lg sm:text-xl leading-snug"
                              style={{ color: itemPal.accentTextCss }}
                            >
                              {it.tagline}
                            </p>
                            <div>
                              <span
                                className="inline-flex items-center rounded-full px-3 py-1 text-xs sm:text-sm font-semibold"
                                style={{
                                  border: `1px solid color-mix(in srgb, ${itemPal.accentCss} 55%, transparent)`,
                                  backgroundColor: `color-mix(in srgb, ${itemPal.accentCss} 14%, transparent)`,
                                  color: itemPal.accentTextCss,
                                }}
                              >
                                {it.proof}
                              </span>
                            </div>
                            <ul className="space-y-2 text-[15px] sm:text-[16px] leading-[1.5] max-w-[54ch]">
                              {it.points.slice(0, 4).map((pt, pIdx) => (
                                <li key={pIdx} className="flex items-start gap-2.5">
                                  <span
                                    aria-hidden="true"
                                    className="mt-[0.5em] h-1.5 w-1.5 rounded-full shrink-0"
                                    style={{ backgroundColor: itemPal.accentCss }}
                                  />
                                  <span>{pt}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {(footerCompanies.length > 0 || footerLinks.length > 0) && (
                          <footer
                            className="w-full pt-4 border-t flex flex-wrap items-center justify-between gap-3"
                            style={{ borderColor: itemPal.dividerCss }}
                          >
                            <div className="flex flex-wrap items-center gap-2.5">
                              {footerCompanies.map((comp) => (
                                <div
                                  key={comp.id}
                                  className="inline-flex items-center rounded-lg px-2 py-1 shadow-sm"
                                  style={{
                                    backgroundColor: itemPal.surfaceBgCss,
                                    border: "1px solid rgba(11, 29, 58, 0.1)",
                                  }}
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={comp.logo}
                                    alt={`${comp.name} logo`}
                                    className="block h-[clamp(28px,4vw,44px)] w-auto max-w-[130px] object-contain"
                                  />
                                </div>
                              ))}
                            </div>
                            {footerLinks.length > 0 && (
                              <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
                                {footerLinks.map((comp) => (
                                  <a
                                    key={comp.id}
                                    href={comp.url}
                                    target="_blank"
                                    rel="noopener"
                                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm whitespace-nowrap"
                                    style={{
                                      backgroundColor: itemPal.buttonBgCss,
                                      color: itemPal.buttonTextCss,
                                    }}
                                  >
                                    <span>
                                      {footerLinks.length === 1
                                        ? "Visit website"
                                        : comp.buttonLabel}
                                    </span>
                                    <span aria-hidden="true">↗</span>
                                  </a>
                                ))}
                              </div>
                            )}
                          </footer>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    );
  }

  // ============================================================================
  // DESKTOP (>=1024px) Pinned 7-Era Scenes Stage (<= 5 screens scroll budget)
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

            {/* Right / Content Area: Stacked Chapter Header + Time-Swapped Items */}
            <div
              ref={rightSlotRef}
              data-slot="chapter-content"
              className="relative flex-1 min-h-0 lg:col-start-7 lg:col-span-6 lg:h-full"
            >
              {/* Chapter Titles Container */}
              <div
                ref={rightHeadersRef}
                className="absolute inset-x-0 top-0 z-20 lg:relative pt-0 lg:pt-5 pr-0 lg:pr-[1vw] min-h-0 lg:min-h-[96px]"
              >
                {chapters.map((ch, cIdx) => (
                  <div
                    key={ch.id}
                    data-era-ch-header={cIdx}
                    className={`space-y-1 lg:space-y-1.5 ${
                      cIdx === 0
                        ? "absolute top-0 inset-x-0 lg:relative"
                        : "absolute top-0 lg:top-5 left-0 right-0 lg:right-[1vw]"
                    }`}
                    style={{ opacity: 0 }}
                  >
                    <div
                      className="era-color-fade mb-2 h-[1.5px] w-14"
                      style={{ backgroundColor: "var(--era-secondary)" }}
                    />
                    <p
                      className="era-color-fade text-xs font-bold uppercase tracking-[0.2em]"
                      style={{ color: "var(--era-accent-text)" }}
                    >
                      {ch.no} / 0{chapters.length} · {ch.label}
                    </p>
                    <h3
                      className="era-chapter-title era-color-fade font-extrabold uppercase tracking-[-0.015em] leading-[0.88]"
                      style={{
                        fontFamily: EDITORIAL_DISPLAY_FONT,
                        fontSize: CONFIG.chapterHeader.titleClamp,
                        color: "var(--era-text)",
                        ...NO_HYPHEN_WRAP_STYLE,
                      }}
                    >
                      {ch.title}
                    </h3>
                  </div>
                ))}
              </div>

              {/* Active Slide Copy + Pinned Footer Container (below chapter title, clear of bottom rail) */}
              <div
                ref={rightItemsRef}
                className="absolute inset-0 lg:inset-x-0 lg:bottom-3 z-20 pr-0 lg:pr-[1vw] overflow-visible"
              >
                {items.map((item, idx) => {
                  const chIdx = getChapterForItem(item);
                  const milestoneNum = milestoneNumberByItem[idx];
                  const displayYear = item.label ?? item.year;
                  const eyebrowText =
                    milestoneNum !== null
                      ? `${displayYear} · ${item.chapter} · Milestone ${milestoneNum} of ${milestoneTotal}`
                      : `${item.eraLabel ?? item.headline} · ${item.chapter}`;
                  const footerCompanies = resolveSlideLogos(item, companiesMap);
                  const footerLinks = footerCompanies.filter((c) => Boolean(c.url));

                  return (
                    <article
                      key={`${item.year}-${item.type}-${idx}`}
                      data-era-year-item={idx}
                      data-era-ch-idx={chIdx}
                      className="absolute inset-0 flex flex-col justify-between overflow-hidden"
                      style={{ opacity: 0 }}
                    >
                      <div className="eitem-content flex-1 min-h-0 flex flex-col justify-center gap-3 sm:gap-4 lg:gap-5 max-w-[54ch] py-1 lg:py-2">
                        <p
                          className="eitem-eyebrow era-color-fade text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em]"
                          style={{ color: "var(--era-accent-text)" }}
                        >
                          {eyebrowText}
                        </p>

                        <h4
                          className="eitem-headline era-color-fade font-extrabold uppercase tracking-tight leading-[1.06]"
                          style={{
                            fontSize: "clamp(1.3rem, 2.7vw, 2.35rem)",
                            color: "var(--era-text)",
                            ...NO_HYPHEN_WRAP_STYLE,
                          }}
                        >
                          {item.headline}
                        </h4>

                        <p
                          className="eitem-tagline era-color-fade font-serif italic leading-snug"
                          style={{
                            fontSize: "clamp(0.95rem, 1.35vw, 1.25rem)",
                            color: "var(--era-accent-text)",
                          }}
                        >
                          {item.tagline}
                        </p>

                        <div className="eitem-proof">
                          <span
                            className="era-color-fade inline-flex items-center rounded-full px-3 py-1 text-xs sm:text-[13px] font-semibold tracking-wide"
                            style={{
                              border:
                                "1px solid color-mix(in srgb, var(--era-accent) 55%, transparent)",
                              backgroundColor:
                                "color-mix(in srgb, var(--era-accent) 14%, transparent)",
                              color: "var(--era-accent-text)",
                            }}
                          >
                            {item.proof}
                          </span>
                        </div>

                        <ul
                          className="eitem-points-list era-color-fade space-y-1.5 sm:space-y-2 leading-[1.48]"
                          style={{
                            fontSize: "clamp(0.84rem, 1.08vw, 1.02rem)",
                            color: "var(--era-text)",
                            ...NO_HYPHEN_WRAP_STYLE,
                          }}
                        >
                          {item.points.slice(0, 4).map((pt, pIdx) => (
                            <li
                              key={pIdx}
                              className="eitem-point flex items-start gap-2.5"
                            >
                              <span
                                aria-hidden="true"
                                className="era-color-fade mt-[0.48em] h-1.5 w-1.5 rounded-full shrink-0"
                                style={{ backgroundColor: "var(--era-accent)" }}
                              />
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {(footerCompanies.length > 0 || footerLinks.length > 0) && (
                        <footer
                          className="eitem-footer era-color-fade w-full shrink-0 pt-2.5 sm:pt-3 pb-[max(4px,env(safe-area-inset-bottom))] border-t flex flex-wrap items-center justify-between gap-2.5 sm:gap-3"
                          style={{ borderColor: "var(--era-divider)" }}
                        >
                          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                            {footerCompanies.map((comp) => (
                              <div
                                key={comp.id}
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
                                  className="block h-[clamp(28px,4vw,44px)] w-auto max-w-[116px] lg:max-w-[128px] object-contain"
                                />
                              </div>
                            ))}
                          </div>

                          {footerLinks.length > 0 && (
                            <div className="ml-auto flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
                              {footerLinks.map((comp) => (
                                <a
                                  key={comp.id}
                                  href={comp.url}
                                  target="_blank"
                                  rel="noopener"
                                  className="era-color-fade inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] sm:text-xs font-semibold shadow-sm transition-opacity duration-200 hover:opacity-90 whitespace-nowrap"
                                  style={{
                                    backgroundColor: "var(--era-button-bg)",
                                    color: "var(--era-button-text)",
                                  }}
                                >
                                  <span>
                                    {footerLinks.length === 1
                                      ? "Visit website"
                                      : comp.buttonLabel}
                                  </span>
                                  <span aria-hidden="true">↗</span>
                                </a>
                              ))}
                            </div>
                          )}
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
            <div className="overflow-hidden mb-1.5 lg:mb-3">
              <p
                className="open-year-label era-color-fade text-center font-serif italic text-lg sm:text-2xl xl:text-3xl will-change-transform"
                style={{ color: "var(--era-text)" }}
              >
                {activeSlide?.type === "intro"
                  ? activeSlide.eraLabel ?? activeSlide.headline
                  : openingLabel}
              </p>
            </div>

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
                {/* Progress track line & active fill in active era's accent colour */}
                <div className="relative w-full h-[2px] flex overflow-hidden rounded-full">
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

                {/* Clickable Year Ticks (dynamically representing each entity from its starting year) */}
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
                        className="group relative flex flex-col items-center gap-1 focus:outline-none cursor-pointer before:content-[''] before:absolute before:-inset-y-3 before:-inset-x-1 lg:before:hidden"
                        aria-current={isActive ? "step" : undefined}
                      >
                        <span
                          className="block rounded-full transition-transform duration-200 w-[7px] h-[7px] lg:w-[9px] lg:h-[9px]"
                          style={{
                            backgroundColor: isActive
                              ? "var(--era-accent)"
                              : "var(--era-bg)",
                            border: `2px solid ${
                              isActive ? "var(--era-text)" : "var(--era-accent)"
                            }`,
                            transform: isActive ? "scale(1.3)" : "scale(1)",
                          }}
                        />
                        <span
                          className="leading-none whitespace-nowrap text-[9px] sm:text-[11px] lg:text-[12px]"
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

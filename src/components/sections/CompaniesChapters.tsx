"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import Image from "next/image";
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
    yearStepVh: 18, // Base scroll window per milestone (14 * 18vh = 252vh)
    chapterTransitionVh: 16, // Extra dwell across era wipes (4 * 16vh = 64vh)
    breakVh: 38, // Full-bleed photo break (Ch 3 -> Ch 4)
    finaleVh: 46, // Final 2026 ecosystem scene hold
    exitReleaseVh: 20, // Footer entry release
    moveEase: "power2.inOut",
    fallInDurationSec: 0.36,
    fallInStaggerSec: 0.045,
    fallInTiltDeg: -8,
    fallInEase: "back.out(1.4)",
    fallOutDurationSec: 0.19,
    fallOutTiltDeg: 6,
    fallOutEase: "power2.in",
    wipeDurationSec: 0.85,
    wipeReverseSec: 0.55,
    itemSwapSec: 0.38,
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
    editorialRedHex: "#DE3836",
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

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

const EDITORIAL_DISPLAY_FONT =
  "var(--font-editorial-display), ui-sans-serif, sans-serif";

const NO_HYPHEN_WRAP_STYLE: CSSProperties = {
  hyphens: "none",
  overflowWrap: "normal",
  wordBreak: "normal",
};

interface ResolvedEraPalette {
  bg: string;
  text: string;
  accent: string;
  accentText: string;
  secondary: string;
  outline: string;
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
      text: t.tintText,
      accent: t.tintAccent,
      accentText: t.tintAccent,
      secondary: t.secondary,
      outline: t.tintOutline,
      isDeep: false,
    };
  }
  return {
    bg: t.bg,
    text: t.text,
    accent: t.accent,
    accentText: t.accentText,
    secondary: t.secondary,
    outline: t.outline,
    isDeep: themeKey !== "foundation" && themeKey !== "ecosystem",
  };
}

function getEraCssVars(palette: ResolvedEraPalette): CSSProperties {
  return {
    "--era-bg": palette.bg,
    "--era-text": palette.text,
    "--era-accent": palette.accent,
    "--era-accent-text": palette.accentText,
    "--era-secondary": palette.secondary,
    "--era-outline": palette.outline,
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

function getDisplayDateLabel(item: TimelineItem): string {
  return item.dateLabel ?? item.yearLabel ?? item.year;
}

function getRailTickLabel(item: TimelineItem): string {
  return item.yearLabel ?? item.year;
}

function getChapterYearSpanLabel(chapter: EraChapterSpec): string {
  const first = chapter.years[0];
  const last = chapter.years[chapter.years.length - 1];
  return first === last ? `${first}` : `${first}–${last}`;
}

/**
 * Parse numeric stat token (e.g. "2,213" -> 2213, "23,000+" -> 23000 with suffix "+").
 * Skips strings with leading month text like "July 2011" so only pure numeric stats count up.
 */
function parseNumericStat(value: string): {
  target: number;
  suffix: string;
  useCommas: boolean;
} | null {
  const trimmed = value.trim();
  const match = trimmed.match(/^(\d[\d,]*)([a-zA-Z+]*)$/);
  if (!match) return null;
  const numStr = match[1];
  const suffix = match[2] ?? "";
  const target = Number.parseInt(numStr.replace(/,/g, ""), 10);
  if (Number.isNaN(target)) return null;
  return {
    target,
    suffix,
    useCommas: numStr.includes(","),
  };
}

function formatStatCount(
  current: number,
  useCommas: boolean,
  suffix: string
): string {
  const rounded = Math.round(current);
  const formatted = useCommas
    ? rounded.toLocaleString("en-US")
    : String(rounded);
  return `${formatted}${suffix}`;
}

function getSplitVisualLines(el: HTMLElement): HTMLElement[] {
  if (el.dataset.rawText === undefined) {
    el.dataset.rawText = el.textContent ?? "";
  }
  const rawText = el.dataset.rawText;

  const words = rawText.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];

  el.innerHTML = "";
  const wordSpans: HTMLSpanElement[] = words.map((word, idx) => {
    const span = document.createElement("span");
    span.style.whiteSpace = "nowrap";
    span.style.display = "inline-block";
    span.textContent = word;
    el.appendChild(span);
    if (idx < words.length - 1) {
      el.appendChild(document.createTextNode(" "));
    }
    return span;
  });

  const lineGroups: string[][] = [];
  let currentTop: number | null = null;
  let currentWords: string[] = [];

  wordSpans.forEach((span, idx) => {
    const top = span.offsetTop;
    if (currentTop === null || Math.abs(top - currentTop) <= 4) {
      currentTop = top;
      currentWords.push(words[idx]);
    } else {
      lineGroups.push(currentWords);
      currentTop = top;
      currentWords = [words[idx]];
    }
  });
  if (currentWords.length) {
    lineGroups.push(currentWords);
  }

  el.innerHTML = "";
  const lineElements: HTMLElement[] = [];

  lineGroups.forEach((group) => {
    const mask = document.createElement("span");
    mask.className = "block overflow-hidden";

    const line = document.createElement("span");
    line.className = "era-swap-line block will-change-transform";
    line.style.hyphens = "none";
    line.style.overflowWrap = "normal";
    line.style.wordBreak = "normal";
    line.textContent = group.join(" ");

    mask.appendChild(line);
    el.appendChild(mask);
    lineElements.push(line);
  });

  return lineElements;
}

/**
 * Irregular 7-peak wave edge along top edge of incoming era panel
 */
function EraWaveTopSvg({ fill }: { fill: string }) {
  return (
    <svg
      viewBox="0 0 1440 110"
      preserveAspectRatio="none"
      className="pointer-events-none absolute left-0 w-full block"
      style={{
        bottom: "calc(100% - 2px)",
        height: `${CONFIG.transition.waveHeightVh}vh`,
      }}
      aria-hidden="true"
    >
      <path
        d="M0,110 L1440,110 L1440,56 C1355,10 1280,92 1190,42 C1100,-6 1020,84 930,30 C845,-10 765,78 680,26 C590,-8 510,88 425,38 C340,-4 260,82 175,34 C95,2 40,70 0,44 Z"
        fill={fill}
      />
    </svg>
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
  const items = siteContent.timeline.items;
  const companiesMap = new Map<string, CompanyItem>(
    siteContent.companies.map((c) => [c.id, c])
  );

  const firstYearNum = parseFourDigitYear(items[0]?.year) ?? 2011;

  const chapterStartYears = chapters.map((c) => c.years[0]);
  const getChapterForYear = (yr: number): number => {
    let resolved = 0;
    for (let i = 0; i < chapterStartYears.length; i++) {
      if (yr >= chapterStartYears[i]) resolved = i;
    }
    return resolved;
  };

  // One canonical segment per real milestone (zero ghost years), <= 5 screens total
  let cursorVh = CONFIG.timing.introHoldVh + CONFIG.timing.moveLeftScrollVh;
  const segments: YearSegmentSpec[] = [];
  let prevChapterIdx = 0;

  for (let itemIdx = 0; itemIdx < items.length; itemIdx++) {
    const yr = parseFourDigitYear(items[itemIdx]?.year) ?? firstYearNum;
    const chIdx = getChapterForYear(yr);

    if (itemIdx > 0 && chIdx !== prevChapterIdx) {
      const prevChapter = chapters[prevChapterIdx];
      if (prevChapter?.break) {
        const prevYr =
          parseFourDigitYear(items[itemIdx - 1]?.year) ?? firstYearNum;
        const bStart = cursorVh;
        const bEnd = cursorVh + CONFIG.timing.breakVh;
        segments.push({
          type: "break",
          year: prevYr,
          chapterIdx: prevChapterIdx,
          itemIdx: itemIdx - 1,
          startVh: bStart,
          endVh: bEnd,
          labelName: `break-${prevChapter.id}`,
        });
        cursorVh = bEnd;
      }
    }

    const extraTransitionVh =
      itemIdx > 0 && chIdx !== prevChapterIdx && !chapters[prevChapterIdx]?.break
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

  return {
    chapters,
    items,
    companiesMap,
    firstYearNum,
    firstYearStr: String(firstYearNum),
    openingLabel: siteContent.timeline.openingLabel,
    segments,
    getChapterForYear,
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
  const footprintRef = useRef<HTMLDivElement | null>(null);
  const footprintFillRef = useRef<HTMLDivElement | null>(null);
  const marqueeRef = useRef<HTMLDivElement | null>(null);
  const breakOverlayRef = useRef<HTMLDivElement | null>(null);
  const railFillRef = useRef<HTMLDivElement | null>(null);
  const mobileRootRef = useRef<HTMLDivElement | null>(null);

  const pinStRef = useRef<ScrollTrigger | null>(null);
  const labelProgressMapRef = useRef<Map<number, number>>(new Map());
  const hasOpeningPulsedRef = useRef(false);
  const countedItemsRef = useRef<Set<number>>(new Set());
  const pulsedStatesRef = useRef<Set<number>>(new Set());

  const [isDesktop, setIsDesktop] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [announcedYear, setAnnouncedYear] = useState<string>(PLAN.firstYearStr);
  const [activeRailItemIdx, setActiveRailItemIdx] = useState<number>(0);
  const [activeFootprintYear, setActiveFootprintYear] = useState<number>(
    PLAN.firstYearNum
  );

  const {
    chapters,
    items,
    companiesMap,
    firstYearNum,
    firstYearStr,
    openingLabel,
    segments,
    getChapterForYear,
    totalVh,
  } = PLAN;

  useEffect(() => {
    const desktopMq = window.matchMedia("(min-width: 1024px)");
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setIsDesktop(desktopMq.matches);
      setReducedMotion(motionMq.matches);
    };
    sync();
    desktopMq.addEventListener("change", sync);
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
      desktopMq.removeEventListener("change", sync);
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
      if (item.type === "launch") {
        const comp = item.companyKey
          ? companiesMap.get(item.companyKey)
          : undefined;
        if (!comp || !comp.logo || !comp.url) {
          console.warn(
            `[CompaniesChapters] Launch item (${item.year}) is missing company logo or url.`
          );
        }
      }
    });
  }, [companiesMap, items]);

  // Desktop (>=1024px) Pinned Era Scene Stage
  useEffect(() => {
    if (!isDesktop || reducedMotion || !fontsLoaded) return;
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

      mm.add("(min-width: 1024px)", () => {
        let cellHeightPx = 100;
        let startX = 0;
        let startCenterY = 300;
        let leftCenterY = 300;
        let targetScale = 0.65;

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

        const eraBgLayers = chapters.map((ch) =>
          innerStage.querySelector<HTMLElement>(`[data-era-wash="${ch.id}"]`)
        );
        const topoLayers = gsap.utils.toArray<HTMLElement>(
          ".era-topo-layer",
          innerStage
        );
        const ring2014 = innerStage.querySelector<HTMLElement>(
          "[data-flood-ring-2014]"
        );
        const breakEl = breakOverlayRef.current;
        const breakImgEl = breakEl?.querySelector<HTMLElement>(".break-photo-img");

        const itemLinesMap = new Map<number, HTMLElement[]>();
        let currentYearStr = firstYearStr;
        let activeMilestoneTl: gsap.core.Timeline | null = null;

        const setColWrapsOverflow = (overflowValue: "hidden" | "visible") => {
          colWraps.forEach((wrap) => {
            if (wrap) wrap.style.overflow = overflowValue;
          });
        };

        const applyEraCssVars = (chIdx: number) => {
          const ch = chapters[chIdx] ?? chapters[0];
          const pal = getResolvedEraPalette(ch.theme, CONFIG.ERA_WASH_MODE);
          stage.style.setProperty("--era-bg", pal.bg);
          stage.style.setProperty("--era-text", pal.text);
          stage.style.setProperty("--era-accent", pal.accent);
          stage.style.setProperty("--era-accent-text", pal.accentText);
          stage.style.setProperty("--era-secondary", pal.secondary);
          stage.style.setProperty("--era-outline", pal.outline);
        };

        const measureAndFitLayout = (runDevChecks: boolean) => {
          const vw = window.innerWidth;
          const stageHeight =
            innerStage.clientHeight || window.innerHeight - CONFIG.navbarHeight;
          const railReserve = CONFIG.ENABLE_RAIL
            ? CONFIG.rail.heightPx + CONFIG.rail.bottomGapPx
            : 20;

          const headerHeightPx = headerEl.offsetHeight;
          const remainingTop = headerHeightPx + 6;
          const remainingBottom = stageHeight - railReserve - 8;
          const remainingH = Math.max(180, remainingBottom - remainingTop);

          startCenterY = remainingTop + remainingH / 2;
          leftCenterY = (stageHeight - railReserve) * 0.46;

          // 1. Pixel-measured odometer sizing
          allOdoCells.forEach((cell) => {
            cell.style.height = "";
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
          const targetCenterWidthPx = vw * (CONFIG.opening.centerWidthVw / 100);
          let fittedFontPx = probeFontPx * (targetCenterWidthPx / probeWidth);

          yearDigits.style.fontSize = `${fittedFontPx}px`;
          const probeCell =
            yearDigits.querySelector<HTMLElement>("[data-odo-cell]");
          const rawCellH = probeCell
            ? probeCell.getBoundingClientRect().height /
            (Number(gsap.getProperty(yearMove, "scale")) || 1)
            : fittedFontPx;
          const estBlockH = rawCellH * 1.12 + 44;
          const maxAllowedH = remainingH * 0.86;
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
          const leftPadPx = vw * (CONFIG.opening.leftPaddingVw / 100);
          const targetLeftWidthPx = vw * (CONFIG.opening.leftWidthVw / 100);
          targetScale = Math.min(1, targetLeftWidthPx / actualCenterWidth);
          startX = (vw - actualCenterWidth) / 2 - leftPadPx;

          // 2. FitText on Chapter Titles + Item Headlines + Word-level line splits
          const titleEls = gsap.utils.toArray<HTMLElement>(
            ".era-chapter-title",
            rightHeaders
          );
          titleEls.forEach((tEl) => {
            tEl.style.fontSize = CONFIG.chapterHeader.titleClamp;
            const maxW = rightHeaders.clientWidth - 8;
            let fs = Number.parseFloat(getComputedStyle(tEl).fontSize);
            while (
              (tEl.scrollWidth > maxW || tEl.clientHeight > stageHeight * 0.24) &&
              fs > CONFIG.chapterHeader.titleMinPx
            ) {
              fs -= 2;
              tEl.style.fontSize = `${fs}px`;
            }
          });

          // 3. Position right-items box cleanly below tallest active chapter header
          const maxHeaderH = Array.from(
            rightHeaders.querySelectorAll<HTMLElement>("[data-era-ch-header]")
          ).reduce((mx, el) => Math.max(mx, el.offsetHeight), 90);
          rightItems.style.top = `${maxHeaderH + 14}px`;

          const itemCards = gsap.utils.toArray<HTMLElement>(
            "[data-era-year-item]",
            rightItems
          );
          const availItemH = Math.max(200, rightItems.clientHeight - 8);

          itemCards.forEach((card) => {
            const itemIdx = Number(card.dataset.eraYearItem ?? "-1");
            const chIdx = Number(card.dataset.eraChIdx ?? "0");
            const headEl = card.querySelector<HTMLElement>(".eitem-headline");
            const bodyEl = card.querySelector<HTMLElement>(".eitem-body");
            const stampEls = gsap.utils.toArray<HTMLElement>(".era-stamp", card);

            if (headEl && headEl.dataset.rawText) {
              headEl.textContent = headEl.dataset.rawText;
            }
            if (bodyEl) {
              bodyEl.style.fontSize = `${CONFIG.chapterItem.bodyPx}px`;
              if (bodyEl.dataset.rawText) {
                bodyEl.textContent = bodyEl.dataset.rawText;
              }
            }
            stampEls.forEach((stEl) => {
              stEl.style.width = `${CONFIG.chapterItem.stampWidthVw}vw`;
            });

            const marqueeReserve =
              chIdx === 2 ? CONFIG.marquee.heightPx + 14 : 0;
            const cardMaxH = Math.max(180, availItemH - marqueeReserve);

            if (card.scrollHeight > cardMaxH && bodyEl) {
              for (
                let fs = CONFIG.chapterItem.bodyPx - 0.5;
                fs >= CONFIG.chapterItem.bodyMinPx;
                fs -= 0.5
              ) {
                bodyEl.style.fontSize = `${fs}px`;
                if (card.scrollHeight <= cardMaxH) break;
              }
            }

            if (card.scrollHeight > cardMaxH && stampEls.length) {
              for (
                let wVw = CONFIG.chapterItem.stampWidthVw - 0.6;
                wVw >= 7.8;
                wVw -= 0.6
              ) {
                stampEls.forEach((stEl) => {
                  stEl.style.width = `${wVw}vw`;
                });
                if (card.scrollHeight <= cardMaxH) break;
              }
            }

            if (
              runDevChecks &&
              process.env.NODE_ENV === "development" &&
              card.scrollHeight > cardMaxH + 6
            ) {
              console.warn(
                `[CompaniesChapters] Item #${itemIdx} exceeds vertical column height (${card.scrollHeight}px > ${cardMaxH}px).`
              );
            }

            const headLines = headEl ? getSplitVisualLines(headEl) : [];
            const bodyLines = bodyEl ? getSplitVisualLines(bodyEl) : [];
            itemLinesMap.set(itemIdx, [...headLines, ...bodyLines]);
          });
        };

        applyEraCssVars(0);
        measureAndFitLayout(true);

        // Dev check: stamps vs copy blocks overlap
        if (process.env.NODE_ENV === "development") {
          items.forEach((item, idx) => {
            const textCard = rightItems.querySelector<HTMLElement>(
              `[data-era-year-item="${idx}"]`
            );
            if (!textCard) return;
            const stampEls = gsap.utils.toArray<HTMLElement>(
              ".era-stamp",
              textCard
            );
            const copyBox = textCard.querySelector<HTMLElement>(".eitem-copy-box");
            if (!copyBox || !stampEls.length) return;
            const cRect = copyBox.getBoundingClientRect();
            stampEls.forEach((stEl, sIdx) => {
              const sRect = stEl.getBoundingClientRect();
              const hitX =
                sRect.left < cRect.right - 2 && sRect.right > cRect.left + 2;
              const hitY =
                sRect.top < cRect.bottom - 2 && sRect.bottom > cRect.top + 2;
              if (hitX && hitY) {
                console.warn(
                  `[CompaniesChapters] Stamp #${sIdx + 1} overlaps text block for year "${item.year}".`
                );
              }
            });
          });
        }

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

        const footprintEl = footprintRef.current;
        const marqueeEl = marqueeRef.current;
        if (footprintEl) gsap.set(footprintEl, { autoAlpha: 0 });
        if (marqueeEl) gsap.set(marqueeEl, { autoAlpha: 0 });

        // Sheet slide ScrollTrigger: rounded top + shadow clearing over last 15%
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
          id: "companies-entry-reveal",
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

        // Initialize era background wash panels
        eraBgLayers.forEach((layer, idx) => {
          if (!layer) return;
          if (idx === 0) {
            gsap.set(layer, { autoAlpha: 1, yPercent: 0 });
          } else if (idx === 1) {
            gsap.set(layer, {
              autoAlpha: 0,
              clipPath: "circle(0% at 50% 55%)",
              force3D: true,
            });
          } else {
            gsap.set(layer, { autoAlpha: 0, yPercent: 100, force3D: true });
          }
        });
        if (ring2014) {
          gsap.set(ring2014, { autoAlpha: 0, scale: 0.7, y: 40, force3D: true });
        }
        if (breakEl) {
          gsap.set(breakEl, {
            autoAlpha: 0,
            clipPath: "inset(100% 0% 0% 0%)",
            yPercent: 0,
            force3D: true,
          });
        }

        // Initialize ALL chapter headers & item cards strictly hidden
        const enforceExclusiveVisibility = (
          activeItem: number,
          activeChapter: number
        ) => {
          chapters.forEach((_, cIdx) => {
            const chHead = rightHeaders.querySelector<HTMLElement>(
              `[data-era-ch-header="${cIdx}"]`
            );
            if (!chHead) return;
            gsap.killTweensOf(chHead);
            if (cIdx === activeChapter) {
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
            const lines = itemLinesMap.get(idx) ?? [];
            const extras = gsap.utils.toArray<HTMLElement>(".eitem-extra", card);
            const tiles = gsap.utils.toArray<HTMLElement>(
              ".eco-logo-tile",
              card
            );
            const stamps = gsap.utils.toArray<HTMLElement>(".era-stamp", card);
            gsap.killTweensOf([card, ...lines, ...extras, ...tiles, ...stamps]);

            if (idx === activeItem) {
              gsap.set(card, {
                autoAlpha: 1,
                opacity: 1,
                visibility: "visible",
                pointerEvents: "auto",
              });
              if (lines.length) gsap.set(lines, { yPercent: 0 });
              if (extras.length) gsap.set(extras, { y: 0, autoAlpha: 1 });
              if (tiles.length) gsap.set(tiles, { y: 0, autoAlpha: 1 });
              if (stamps.length) {
                gsap.set(stamps, {
                  clipPath: "inset(0% 0% 0% 0%)",
                  autoAlpha: 1,
                  force3D: true,
                });
              }
            } else {
              gsap.set(card, {
                autoAlpha: 0,
                opacity: 0,
                visibility: "hidden",
                pointerEvents: "none",
              });
              if (lines.length) gsap.set(lines, { yPercent: 115 });
              if (extras.length) gsap.set(extras, { y: 14, autoAlpha: 0 });
              if (tiles.length) gsap.set(tiles, { y: 18, autoAlpha: 0 });
              if (stamps.length) {
                stamps.forEach((stEl, sIdx) => {
                  const startDrift =
                    sIdx === 0
                      ? -CONFIG.chapterItem.stampDriftA * 0.5
                      : -CONFIG.chapterItem.stampDriftB * 0.5;
                  gsap.set(stEl, {
                    clipPath: "inset(100% 0% 0% 0%)",
                    y: startDrift,
                    autoAlpha: 0,
                    force3D: true,
                  });
                });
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
        let currEraBgIdx = 0;
        let currItemIdx = -1;
        let inBreak = false;
        let introSettled = false;
        let eraVarTimer: number | null = null;

        // Unified single-source-of-truth milestone switcher (drives year digits + header + content + era wash + rail in ONE shared timeline)
        const activateMilestone = (targetIdx: number, reverse = false) => {
          if (targetIdx === currItemIdx) return;

          if (activeMilestoneTl) {
            activeMilestoneTl.kill();
            activeMilestoneTl = null;
          }

          const oldIdx = currItemIdx;
          currItemIdx = targetIdx;

          const targetYear =
            targetIdx >= 0
              ? (parseFourDigitYear(items[targetIdx]?.year) ?? firstYearNum)
              : firstYearNum;
          const nextStr = String(targetYear).padStart(4, "0");
          const prevStr = currentYearStr;
          currentYearStr = nextStr;

          const targetEra = targetIdx >= 0 ? getChapterForYear(targetYear) : 0;
          const oldChIdx = currChapterIdx;
          const newChIdx = targetIdx >= 0 ? targetEra : -1;
          currChapterIdx = newChIdx;

          setActiveRailItemIdx(Math.max(0, targetIdx));
          setAnnouncedYear(nextStr);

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
                const strayLines = itemLinesMap.get(idx) ?? [];
                const strayExtras = gsap.utils.toArray<HTMLElement>(
                  ".eitem-extra",
                  strayCard
                );
                const strayTiles = gsap.utils.toArray<HTMLElement>(
                  ".eco-logo-tile",
                  strayCard
                );
                const strayStamps = gsap.utils.toArray<HTMLElement>(
                  ".era-stamp",
                  strayCard
                );
                gsap.killTweensOf([
                  strayCard,
                  ...strayLines,
                  ...strayExtras,
                  ...strayTiles,
                  ...strayStamps,
                ]);
                gsap.set(strayCard, {
                  autoAlpha: 0,
                  opacity: 0,
                  visibility: "hidden",
                  pointerEvents: "none",
                });
              }
            }
          });

          // Sync era background, marquee, and footprint trail directly from this same milestone
          transitionEraWash(targetEra);
          if (marqueeEl) {
            const showMarquee = newChIdx === 2 && !inBreak;
            gsap.to(marqueeEl, {
              autoAlpha: showMarquee ? 1 : 0,
              duration: 0.35,
              ease: "power2.out",
              overwrite: "auto",
            });
          }
          if (footprintEl) {
            const showFootprint = targetIdx >= 0 && targetEra >= 1;
            gsap.to(footprintEl, {
              autoAlpha: showFootprint ? 1 : 0,
              duration: 0.3,
              overwrite: "auto",
            });
          }
          if (targetYear !== lastFootprintYear) {
            lastFootprintYear = targetYear;
            setActiveFootprintYear(targetYear);
            const fpStates = siteContent.footprint;
            const reachedCount = fpStates.filter(
              (st) => st.year <= targetYear
            ).length;
            const frac =
              fpStates.length > 1
                ? Math.max(0, (reachedCount - 1) / (fpStates.length - 1))
                : 0;
            if (footprintFillRef.current) {
              gsap.to(footprintFillRef.current, {
                scaleX: frac,
                duration: 0.35,
                ease: "power2.out",
                overwrite: "auto",
              });
            }
            fpStates.forEach((st, idx) => {
              if (
                targetYear >= st.year &&
                !pulsedStatesRef.current.has(idx) &&
                footprintEl
              ) {
                pulsedStatesRef.current.add(idx);
                const dot = footprintEl.querySelector<HTMLElement>(
                  `[data-fp-dot="${idx}"]`
                );
                if (dot) {
                  gsap.fromTo(
                    dot,
                    { scale: 1 },
                    {
                      scale: 1.45,
                      duration: 0.25,
                      yoyo: true,
                      repeat: 1,
                      ease: "power2.out",
                    }
                  );
                }
              }
            });
          }

          const sharedTl = gsap.timeline();
          activeMilestoneTl = sharedTl;
          const reduceMotionNow = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
          ).matches;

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
              const oldLines = itemLinesMap.get(oldIdx) ?? [];
              const oldExtras = gsap.utils.toArray<HTMLElement>(
                ".eitem-extra",
                oldCard
              );
              const oldTiles = gsap.utils.toArray<HTMLElement>(
                ".eco-logo-tile",
                oldCard
              );
              const oldStamps = gsap.utils.toArray<HTMLElement>(
                ".era-stamp",
                oldCard
              );
              gsap.killTweensOf([
                oldCard,
                ...oldLines,
                ...oldExtras,
                ...oldTiles,
                ...oldStamps,
              ]);

              if (reduceMotionNow) {
                sharedTl.set(oldCard, { autoAlpha: 0 }, 0);
              } else {
                if (oldLines.length) {
                  sharedTl.to(
                    oldLines,
                    {
                      yPercent: reverse ? 115 : -115,
                      duration: 0.2,
                      stagger: 0.02,
                      ease: "power2.in",
                    },
                    0
                  );
                }
                if (oldExtras.length) {
                  sharedTl.to(
                    oldExtras,
                    {
                      y: reverse ? 12 : -12,
                      autoAlpha: 0,
                      duration: 0.18,
                      ease: "power2.in",
                    },
                    0
                  );
                }
                if (oldTiles.length) {
                  sharedTl.to(
                    oldTiles,
                    {
                      y: 14,
                      autoAlpha: 0,
                      duration: 0.18,
                      ease: "power2.in",
                    },
                    0
                  );
                }
                if (oldStamps.length) {
                  sharedTl.to(
                    oldStamps,
                    {
                      clipPath: "inset(0% 0% 100% 0%)",
                      autoAlpha: 0,
                      duration: 0.18,
                      ease: "power2.in",
                    },
                    0
                  );
                }
                sharedTl
                  .to(oldCard, { autoAlpha: 0, duration: 0.2 }, 0)
                  .set(
                    oldCard,
                    { visibility: "hidden", pointerEvents: "none" },
                    0.2
                  );
              }
            }
          }

          // 3. Incoming card enter in the SAME shared timeline
          if (targetIdx >= 0) {
            const newCard = rightItems.querySelector<HTMLElement>(
              `[data-era-year-item="${targetIdx}"]`
            );
            if (newCard) {
              const newLines = itemLinesMap.get(targetIdx) ?? [];
              const newExtras = gsap.utils.toArray<HTMLElement>(
                ".eitem-extra",
                newCard
              );
              const newTiles = gsap.utils.toArray<HTMLElement>(
                ".eco-logo-tile",
                newCard
              );
              const newStamps = gsap.utils.toArray<HTMLElement>(
                ".era-stamp",
                newCard
              );
              gsap.killTweensOf([
                newCard,
                ...newLines,
                ...newExtras,
                ...newTiles,
                ...newStamps,
              ]);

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
              if (reduceMotionNow) {
                if (newLines.length) sharedTl.set(newLines, { yPercent: 0 }, 0);
                if (newExtras.length)
                  sharedTl.set(newExtras, { y: 0, autoAlpha: 1 }, 0);
                if (newTiles.length)
                  sharedTl.set(newTiles, { y: 0, autoAlpha: 1 }, 0);
                if (newStamps.length)
                  sharedTl.set(
                    newStamps,
                    { clipPath: "inset(0% 0% 0% 0%)", autoAlpha: 1 },
                    0
                  );
              } else {
                if (newLines.length) {
                  sharedTl.fromTo(
                    newLines,
                    { yPercent: reverse ? -115 : 115 },
                    {
                      yPercent: 0,
                      duration: CONFIG.timing.itemSwapSec,
                      stagger: 0.03,
                      ease: "power3.out",
                    },
                    0.06
                  );
                }
                if (newExtras.length) {
                  sharedTl.fromTo(
                    newExtras,
                    { y: reverse ? -12 : 12, autoAlpha: 0 },
                    {
                      y: 0,
                      autoAlpha: 1,
                      duration: CONFIG.timing.itemSwapSec * 0.9,
                      stagger: 0.035,
                      ease: "power3.out",
                    },
                    0.09
                  );
                }
                if (newTiles.length) {
                  sharedTl.fromTo(
                    newTiles,
                    { y: 18, autoAlpha: 0 },
                    {
                      y: 0,
                      autoAlpha: 1,
                      duration: 0.36,
                      stagger: 0.04,
                      ease: "power3.out",
                    },
                    0.1
                  );
                }
                if (newStamps.length) {
                  sharedTl.fromTo(
                    newStamps,
                    { clipPath: "inset(100% 0% 0% 0%)", autoAlpha: 0 },
                    {
                      clipPath: "inset(0% 0% 0% 0%)",
                      autoAlpha: 1,
                      duration: 0.42,
                      stagger: 0.06,
                      ease: "power3.out",
                    },
                    0.08
                  );
                }
              }

              if (!countedItemsRef.current.has(targetIdx)) {
                countedItemsRef.current.add(targetIdx);
                const statNums = gsap.utils.toArray<HTMLElement>(
                  "[data-stat-count]",
                  newCard
                );
                statNums.forEach((statEl) => {
                  const rawVal = statEl.dataset.statCount ?? "";
                  const parsed = parseNumericStat(rawVal);
                  if (!parsed) return;
                  const proxy = { v: 0 };
                  gsap.to(proxy, {
                    v: parsed.target,
                    duration: CONFIG.timing.statCountSec,
                    ease: "power2.out",
                    delay: 0.1,
                    onUpdate: () => {
                      statEl.textContent = formatStatCount(
                        proxy.v,
                        parsed.useCommas,
                        parsed.suffix
                      );
                    },
                  });
                });
              }
            }
          }

          assertVisibleOdometerYear(targetYear);
        };

        const transitionEraWash = (targetIdx: number) => {
          if (targetIdx === currEraBgIdx) return;
          const prevIdx = currEraBgIdx;
          const isForward = targetIdx > prevIdx;
          currEraBgIdx = targetIdx;

          if (eraVarTimer !== null) {
            window.clearTimeout(eraVarTimer);
          }
          const dur = isForward
            ? CONFIG.timing.wipeDurationSec
            : CONFIG.timing.wipeReverseSec;

          // Switch text/outline/accent CSS variables right at 50% of the wipe
          eraVarTimer = window.setTimeout(
            () => applyEraCssVars(targetIdx),
            dur * 500
          );

          eraBgLayers.forEach((layer, idx) => {
            if (!layer) return;
            if (idx === 0) return;

            if (idx <= targetIdx) {
              if (isForward && idx === targetIdx) {
                if (idx === 1) {
                  // Circle flood with "2014" ring
                  if (ring2014) {
                    gsap.fromTo(
                      ring2014,
                      { autoAlpha: 0, scale: 0.65, y: 36 },
                      {
                        autoAlpha: 1,
                        scale: 1,
                        y: 0,
                        duration: 0.25,
                        ease: "power2.out",
                        overwrite: "auto",
                      }
                    );
                    gsap.to(ring2014, {
                      autoAlpha: 0,
                      duration: 0.2,
                      delay: 0.65,
                    });
                  }
                  gsap.set(layer, { autoAlpha: 1 });
                  gsap.fromTo(
                    layer,
                    { clipPath: "circle(0% at 50% 55%)" },
                    {
                      clipPath: "circle(150% at 50% 55%)",
                      duration: dur,
                      ease: "power2.inOut",
                      overwrite: "auto",
                    }
                  );
                } else {
                  // Wave-edge wipe rising from bottom
                  gsap.set(layer, { autoAlpha: 1 });
                  gsap.fromTo(
                    layer,
                    { yPercent: 100 },
                    {
                      yPercent: 0,
                      duration: dur,
                      ease: "power3.inOut",
                      overwrite: "auto",
                    }
                  );
                }
              } else {
                if (idx === 1) {
                  gsap.set(layer, {
                    autoAlpha: 1,
                    clipPath: "circle(150% at 50% 55%)",
                  });
                } else {
                  gsap.set(layer, { autoAlpha: 1, yPercent: 0 });
                }
              }
            } else {
              if (!isForward && idx === prevIdx) {
                if (idx === 1) {
                  gsap.to(layer, {
                    clipPath: "circle(0% at 50% 55%)",
                    duration: dur,
                    ease: "power2.inOut",
                    overwrite: "auto",
                    onComplete: () => {
                      gsap.set(layer, { autoAlpha: 0 });
                    },
                  });
                } else {
                  gsap.to(layer, {
                    yPercent: 100,
                    duration: dur,
                    ease: "power3.inOut",
                    overwrite: "auto",
                    onComplete: () => {
                      gsap.set(layer, { autoAlpha: 0 });
                    },
                  });
                }
              } else {
                if (idx === 1) {
                  gsap.set(layer, {
                    autoAlpha: 0,
                    clipPath: "circle(0% at 50% 55%)",
                  });
                } else {
                  gsap.set(layer, { autoAlpha: 0, yPercent: 100 });
                }
              }
            }
          });
        };

        const setBreakVisible = (show: boolean, exitUp: boolean) => {
          if (!breakEl) return;
          if (show === inBreak) return;
          inBreak = show;

          if (show) {
            gsap.set(breakEl, { autoAlpha: 1, yPercent: 0 });
            gsap.fromTo(
              breakEl,
              { clipPath: "inset(100% 0% 0% 0%)" },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 0.85,
                ease: "power3.out",
                overwrite: "auto",
              }
            );
            if (breakImgEl) {
              gsap.fromTo(
                breakImgEl,
                { scale: 1.15 },
                {
                  scale: 1.0,
                  duration: 0.95,
                  ease: "power3.out",
                  overwrite: "auto",
                }
              );
            }
            if (marqueeEl) {
              gsap.to(marqueeEl, { autoAlpha: 0, duration: 0.25 });
            }
          } else {
            if (exitUp) {
              gsap.to(breakEl, {
                yPercent: -100,
                duration: CONFIG.timing.wipeDurationSec,
                ease: "power3.inOut",
                overwrite: "auto",
                onComplete: () => {
                  gsap.set(breakEl, {
                    autoAlpha: 0,
                    yPercent: 0,
                    clipPath: "inset(100% 0% 0% 0%)",
                  });
                },
              });
            } else {
              gsap.to(breakEl, {
                clipPath: "inset(100% 0% 0% 0%)",
                duration: CONFIG.timing.wipeReverseSec,
                ease: "power2.inOut",
                overwrite: "auto",
                onComplete: () => {
                  gsap.set(breakEl, { autoAlpha: 0 });
                },
              });
              if (marqueeEl && currChapterIdx === 2) {
                gsap.to(marqueeEl, {
                  autoAlpha: 1,
                  duration: 0.35,
                  delay: 0.25,
                });
              }
            }
          }
        };

        // Build single scrubbed master timeline (<= 5 screens)
        const tl = gsap.timeline({
          defaults: { ease: "none" },
        });

        const introHoldEndP = CONFIG.timing.introHoldVh / totalVh;
        const moveLeftDurP = CONFIG.timing.moveLeftScrollVh / totalVh;
        const introTotalEndP = introHoldEndP + moveLeftDurP;

        tl.addLabel("start", 0);

        // Segment A: 20vh introHold, then 60vh move-left (header leaves first 40%, year docks left)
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
            x: 0,
            y: () => leftCenterY,
            scale: () => targetScale,
            duration: moveLeftDurP,
            ease: CONFIG.timing.moveEase,
            force3D: true,
          },
          introHoldEndP
        );

        // Subtle scrubbed contour parallax across the pinned sequence
        if (topoLayers.length) {
          tl.fromTo(
            topoLayers,
            { yPercent: 0 },
            { yPercent: -14, duration: 1.0, ease: "none", force3D: true },
            0
          );
        }

        // Build per-milestone snap targets, rail progress & stamp drift on single scrubbed timeline
        const newLabelProgressMap = new Map<number, number>();
        const snapPoints: number[] = [0];
        const maxRailTicks = Math.max(1, items.length - 1);

        segments.forEach((seg, segIdx) => {
          const startP = seg.startVh / totalVh;
          const endP = seg.endVh / totalVh;
          const durP = Math.max(0.001, endP - startP);
          const settleP = startP + durP * 0.45;

          if (seg.type === "year") {
            if (seg.itemIdx > 0 && CONFIG.ENABLE_RAIL && railFillRef.current) {
              tl.to(
                railFillRef.current,
                {
                  scaleX: seg.itemIdx / maxRailTicks,
                  duration: durP * 0.72,
                  ease: "power2.out",
                  immediateRender: false,
                  force3D: true,
                },
                startP
              );
            }

            // Stamp continuous scrubbed vertical drift across this milestone's window
            const itemCard = rightItems.querySelector<HTMLElement>(
              `[data-era-year-item="${seg.itemIdx}"]`
            );
            if (itemCard) {
              const stampEls = gsap.utils.toArray<HTMLElement>(
                ".era-stamp",
                itemCard
              );
              const nextSeg = segments[segIdx + 1];
              const driftSpanEnd = nextSeg ? nextSeg.endVh / totalVh : 1.0;
              stampEls.forEach((stEl, stIdx) => {
                const endDrift =
                  stIdx === 0
                    ? CONFIG.chapterItem.stampDriftA * 0.5
                    : CONFIG.chapterItem.stampDriftB * 0.5;
                tl.to(
                  stEl,
                  {
                    y: endDrift,
                    duration: Math.max(0.02, driftSpanEnd - startP),
                    ease: "none",
                    immediateRender: false,
                    force3D: true,
                  },
                  startP
                );
              });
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

        let lastFootprintYear = firstYearNum;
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
              if (inBreak) {
                setBreakVisible(false, false);
              }
              return;
            }
            setColWrapsOverflow("visible");
          }
          if (!showStory) return;

          // 2. Compute active milestone & break overlay from the SAME scroll position
          let activeSeg = segments[0];
          for (let i = segments.length - 1; i >= 0; i--) {
            const s = segments[i];
            if (progress >= s.startVh / totalVh - 0.0005) {
              activeSeg = s;
              break;
            }
          }

          if (activeSeg.type === "break") {
            desiredMilestoneIdx = activeSeg.itemIdx;
            if (currItemIdx !== activeSeg.itemIdx) {
              clearStepTimer();
              activateMilestone(
                activeSeg.itemIdx,
                activeSeg.itemIdx < currItemIdx
              );
            }
            setBreakVisible(true, false);
            return;
          }
          if (inBreak) {
            setBreakVisible(false, activeSeg.chapterIdx >= 3);
          }

          if (activeSeg.itemIdx !== desiredMilestoneIdx) {
            desiredMilestoneIdx = activeSeg.itemIdx;
            stepTowardDesired();
          }
        };

        const st = ScrollTrigger.create({
          id: "companies-chapters-pin",
          trigger: stage,
          start: () => `top ${CONFIG.navbarHeight}px`,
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
          if (eraVarTimer !== null) window.clearTimeout(eraVarTimer);
          window.removeEventListener("load", scheduleRefresh);
          ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
          ScrollTrigger.removeEventListener("refresh", onRefresh);
          pinStRef.current = null;
          entranceTl.kill();

          // Revert split line DOM cleanly so HMR / re-mounts never double-split text
          rightItems
            .querySelectorAll<HTMLElement>(".eitem-headline, .eitem-body")
            .forEach((el) => {
              if (el.dataset.rawText !== undefined) {
                el.textContent = el.dataset.rawText;
              }
            });
          itemLinesMap.clear();
        };
      });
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
    getChapterForYear,
    isDesktop,
    items,
    reducedMotion,
    segments,
    totalVh,
  ]);

  // Mobile (<1024px) Era Chapters Vertical Story (no pin, no wipes, once-only reveals)
  useEffect(() => {
    if (isDesktop || reducedMotion || !fontsLoaded) return;
    const root = mobileRootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(max-width: 1023px)", () => {
        const yearCards = gsap.utils.toArray<HTMLElement>(
          "[data-mobile-year-card]",
          root
        );

        const lockMobileOdometers = () => {
          yearCards.forEach((card) => {
            const wraps = gsap.utils.toArray<HTMLElement>(
              "[data-mob-col-wrap]",
              card
            );
            const cells = gsap.utils.toArray<HTMLElement>(
              "[data-mob-odo-cell]",
              card
            );
            cells.forEach((c) => {
              c.style.height = "";
            });
            wraps.forEach((w) => {
              w.style.height = "";
            });
            const firstCell = cells[0];
            const cellH = Math.max(
              1,
              Math.round(
                firstCell?.offsetHeight ||
                firstCell?.getBoundingClientRect().height ||
                50
              )
            );
            cells.forEach((c) => {
              c.style.height = `${cellH}px`;
            });
            wraps.forEach((w) => {
              w.style.height = `${cellH}px`;
            });
            card.dataset.mobCellH = String(cellH);
          });
        };

        lockMobileOdometers();

        yearCards.forEach((card, cardIdx) => {
          const currYear = (card.dataset.cardYear ?? firstYearStr).padStart(
            4,
            "0"
          );
          const prevYear =
            cardIdx > 0
              ? (yearCards[cardIdx - 1].dataset.cardYear ?? firstYearStr).padStart(
                4,
                "0"
              )
              : "    ";
          const digitEls = [0, 1, 2, 3].map((c) =>
            card.querySelector<HTMLElement>(`[data-mob-digit-in="${c}"]`)
          );
          const changedDigits = digitEls.filter(
            (el, c): el is HTMLElement =>
              Boolean(el) &&
              (cardIdx === 0 ? c >= 2 : currYear[c] !== prevYear[c])
          );
          const stamps = gsap.utils.toArray<HTMLElement>("[data-mob-stamp]", card);
          const statEls = gsap.utils.toArray<HTMLElement>(
            "[data-mob-stat-count]",
            card
          );

          const getDropDist = () =>
            Math.max(36, Math.round(Number(card.dataset.mobCellH || "50") * 0.68));

          gsap.set(card, {
            opacity: 0,
            y: CONFIG.mobile.revealYOffsetPx,
            force3D: true,
          });
          if (stamps.length) {
            gsap.set(stamps, {
              clipPath: "inset(100% 0% 0% 0%)",
              opacity: 0,
              force3D: true,
            });
          }
          if (changedDigits.length) {
            gsap.set(changedDigits, {
              y: () => -getDropDist(),
              rotation: CONFIG.timing.fallInTiltDeg,
              opacity: 0,
            });
          }

          const playFallingDigits = () => {
            if (!changedDigits.length) return;
            gsap.fromTo(
              changedDigits,
              {
                y: -getDropDist(),
                rotation: CONFIG.timing.fallInTiltDeg,
                opacity: 0,
              },
              {
                y: 0,
                rotation: 0,
                opacity: 1,
                duration: CONFIG.timing.fallInDurationSec,
                stagger: CONFIG.timing.fallInStaggerSec,
                ease: CONFIG.timing.fallInEase,
                overwrite: "auto",
                force3D: true,
              }
            );
          };

          const tl = gsap.timeline({ paused: true });
          tl.to(
            card,
            {
              opacity: 1,
              y: 0,
              duration: CONFIG.mobile.revealDuration,
              ease: CONFIG.mobile.revealEase,
              force3D: true,
            },
            0
          );
          if (stamps.length) {
            tl.to(
              stamps,
              {
                clipPath: "inset(0% 0% 0% 0%)",
                opacity: 1,
                duration: CONFIG.mobile.revealDuration,
                stagger: 0.08,
                ease: CONFIG.mobile.revealEase,
                force3D: true,
              },
              0.14
            );
          }

          let hasRevealed = false;
          ScrollTrigger.create({
            trigger: card,
            start: "top 86%",
            onEnter: () => {
              if (!hasRevealed) {
                hasRevealed = true;
                tl.play();
                statEls.forEach((statEl) => {
                  const parsed = parseNumericStat(
                    statEl.dataset.mobStatCount ?? ""
                  );
                  if (!parsed) return;
                  const proxy = { v: 0 };
                  gsap.to(proxy, {
                    v: parsed.target,
                    duration: CONFIG.timing.statCountSec,
                    ease: "power2.out",
                    onUpdate: () => {
                      statEl.textContent = formatStatCount(
                        proxy.v,
                        parsed.useCommas,
                        parsed.suffix
                      );
                    },
                  });
                });
              }
              playFallingDigits();
            },
            onEnterBack: () => {
              playFallingDigits();
            },
          });
        });

        let refreshTimer: number | null = null;
        const onResize = () => {
          lockMobileOdometers();
          if (refreshTimer !== null) window.clearTimeout(refreshTimer);
          refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
        };
        window.addEventListener("resize", onResize);

        return () => {
          if (refreshTimer !== null) window.clearTimeout(refreshTimer);
          window.removeEventListener("resize", onResize);
        };
      });
    }, root);

    return () => {
      ctx.revert();
      ScrollTrigger.getAll().forEach((trigger) => {
        const trigEl = trigger.vars?.trigger;
        if (
          trigEl instanceof Node &&
          (trigEl === root || root.contains(trigEl))
        ) {
          trigger.kill();
        }
      });
    };
  }, [firstYearStr, fontsLoaded, isDesktop, reducedMotion]);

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
  // MOBILE (<1024px): Era-Coloured Rounded Sections (one per chapter, no pin)
  // ============================================================================
  if (!isDesktop) {
    return (
      <div
        ref={mobileRootRef}
        className="lg:hidden overflow-x-clip mx-auto max-w-4xl px-4 sm:px-8 pt-6 pb-20 space-y-8"
      >
        <p className="px-2 font-serif italic text-2xl text-[var(--color-navy)]">
          {openingLabel}
        </p>

        {/* Footprint horizontal scroll-snap chip row */}
        <div
          className="flex gap-2.5 overflow-x-auto snap-x snap-mandatory pb-2 px-1"
          aria-label="Geographic footprint"
        >
          {siteContent.footprint.map((st) => (
            <div
              key={st.name}
              className="snap-start shrink-0 rounded-full border border-[var(--color-navy)]/20 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-[var(--color-navy)]"
            >
              <span>{st.name}</span>
              <span className="ml-1.5 opacity-60">· {st.year}</span>
            </div>
          ))}
        </div>

        {chapters.map((ch, cIdx) => {
          const pal = getResolvedEraPalette(ch.theme, CONFIG.ERA_WASH_MODE);
          const vars = getEraCssVars(pal);
          const chapterItems = items.filter((it) => {
            const yr = parseFourDigitYear(it.year);
            return yr !== null && getChapterForYear(yr) === cIdx;
          });

          return (
            <section
              key={ch.id}
              className="relative overflow-hidden rounded-[28px] p-6 sm:p-8 space-y-8 shadow-sm"
              style={{
                backgroundColor: pal.bg,
                color: pal.text,
                ...vars,
              }}
            >
              <header className="relative z-10 space-y-2 border-b border-current/15 pb-5">
                <div
                  className="h-[1.5px] w-12 mb-1"
                  style={{
                    backgroundColor:
                      ch.id === "foundation" || ch.id === "ecosystem"
                        ? CONFIG.chapterItem.editorialRedHex
                        : pal.accent,
                  }}
                />
                <p
                  className="text-xs font-bold uppercase tracking-[0.2em]"
                  style={{ color: pal.accentText }}
                >
                  {ch.no} / 0{chapters.length} · {ch.label}
                </p>
                <h3
                  className="text-4xl sm:text-5xl font-extrabold uppercase tracking-[-0.015em] leading-[0.9]"
                  style={{
                    fontFamily: EDITORIAL_DISPLAY_FONT,
                    ...NO_HYPHEN_WRAP_STYLE,
                  }}
                >
                  {ch.title}
                </h3>
              </header>

              <div className="relative z-10 space-y-10">
                {chapterItems.map((item, yIdx) => {
                  const yrNum = parseFourDigitYear(item.year) ?? 2011;
                  const yrStr = String(yrNum).padStart(4, "0");
                  const comp =
                    item.type === "launch" && item.companyKey
                      ? companiesMap.get(item.companyKey)
                      : undefined;

                  return (
                    <article
                      key={`${item.year}-${yIdx}`}
                      data-mobile-year-card
                      data-card-year={yrStr}
                      className={`md:grid md:grid-cols-12 md:gap-8 md:items-start space-y-4 md:space-y-0 ${yIdx > 0 ? "pt-6 border-t border-current/10" : ""
                        }`}
                    >
                      <div className="md:col-span-5">
                        {/* Outlined "20" + Solid falling last two digits */}
                        {reducedMotion ? (
                          <p
                            className="font-extrabold tracking-[-0.02em] leading-none"
                            style={{
                              fontFamily: EDITORIAL_DISPLAY_FONT,
                              fontSize: CONFIG.mobile.yearFontClamp,
                            }}
                          >
                            <span
                              style={{
                                WebkitTextStroke: `2px ${pal.outline}`,
                                color: "transparent",
                              }}
                            >
                              {item.year.slice(0, 2)}
                            </span>
                            <span style={{ color: pal.accent }}>
                              {item.year.slice(2)}
                            </span>
                          </p>
                        ) : (
                          <div
                            aria-label={item.year}
                            className="inline-flex items-center font-extrabold tracking-[-0.02em] select-none"
                            style={{
                              fontFamily: EDITORIAL_DISPLAY_FONT,
                              fontSize: CONFIG.mobile.yearFontClamp,
                              lineHeight: 1,
                            }}
                          >
                            {[0, 1, 2, 3].map((cIdx) => {
                              const digitChar = yrStr[cIdx] ?? "0";
                              const isOutline = cIdx < 2;
                              return (
                                <span
                                  key={cIdx}
                                  data-mob-col-wrap
                                  className="relative overflow-visible inline-flex items-center justify-center"
                                  style={
                                    isOutline
                                      ? {
                                        WebkitTextStroke: `2px ${pal.outline}`,
                                        color: "transparent",
                                      }
                                      : { color: pal.accent }
                                  }
                                >
                                  <span
                                    data-mob-odo-cell
                                    aria-hidden="true"
                                    className="invisible pointer-events-none select-none flex items-center justify-center leading-none"
                                  >
                                    {digitChar}
                                  </span>
                                  <span
                                    data-mob-digit-in={cIdx}
                                    className="absolute inset-0 flex items-center justify-center leading-none"
                                  >
                                    {digitChar}
                                  </span>
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div className="md:col-span-7 space-y-3">
                        <span
                          className="inline-block rounded-full border border-current/25 px-3 py-1 font-serif italic text-base"
                          style={{ color: pal.accentText }}
                        >
                          {getDisplayDateLabel(item)}
                        </span>

                        <h4
                          className="text-2xl font-extrabold uppercase tracking-tight leading-[1.02]"
                          style={NO_HYPHEN_WRAP_STYLE}
                        >
                          {item.headline}
                        </h4>

                        <p
                          className="text-base leading-[1.6]"
                          style={{
                            borderLeft:
                              cIdx === 1 || cIdx === 4
                                ? `2px solid ${pal.accent}`
                                : undefined,
                            paddingLeft:
                              cIdx === 1 || cIdx === 4 ? "0.9rem" : undefined,
                            ...NO_HYPHEN_WRAP_STYLE,
                          }}
                        >
                          {item.body}
                        </p>

                        {item.stats && item.stats.length > 0 && (
                          <div className="flex flex-wrap gap-6 pt-1">
                            {item.stats.map((st, sIdx) => (
                              <div key={sIdx}>
                                <p
                                  data-mob-stat-count={
                                    reducedMotion ? undefined : st.value
                                  }
                                  className="text-4xl font-extrabold leading-none"
                                  style={{
                                    fontFamily: EDITORIAL_DISPLAY_FONT,
                                    color: pal.accentText,
                                  }}
                                >
                                  {st.value}
                                </p>
                                <p className="mt-1 text-xs font-medium opacity-90">
                                  {st.label}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        {item.badges && item.badges.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {item.badges.map((badge) => (
                              <span
                                key={badge}
                                className="rounded-full px-3 py-1 text-xs font-semibold"
                                style={{
                                  border: `1px solid color-mix(in srgb, ${pal.accent} 45%, transparent)`,
                                  color: pal.accentText,
                                }}
                              >
                                {badge}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Launch year: white rounded logo card + Visit website button inline */}
                        {item.type === "launch" && comp && (
                          <div className="flex flex-wrap items-center gap-4 pt-2">
                            <div className="rounded-2xl bg-white p-3.5 shadow-sm">
                              <div className="relative h-10 w-[170px]">
                                <Image
                                  src={comp.logo}
                                  alt={`${comp.name} logo`}
                                  fill
                                  sizes="170px"
                                  className="object-contain object-left"
                                />
                              </div>
                            </div>
                            <a
                              href={comp.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] shadow-sm"
                            >
                              <span>{siteContent.companiesSection.visitLabel}</span>
                              <span aria-hidden="true">↗</span>
                            </a>
                          </div>
                        )}

                        {/* Chapter 3 photo stamps */}
                        {item.stamps && item.stamps.length > 0 && (
                          <div className="grid grid-cols-2 gap-3 pt-2">
                            {item.stamps.slice(0, 2).map((stamp, sIdx) => {
                              const stampFrame =
                                cIdx === 2
                                  ? sIdx === 0
                                    ? "#FDE68A"
                                    : "#FFFFFF"
                                  : sIdx === 0
                                    ? CONFIG.chapterItem.editorialRedHex
                                    : pal.accent;
                              return (
                                <figure key={sIdx} data-mob-stamp>
                                  <div
                                    className="relative aspect-[4/3] w-full overflow-hidden bg-white p-1 shadow-sm"
                                    style={{
                                      border: `${CONFIG.chapterItem.stampBorderPx}px solid ${stampFrame}`,
                                      borderRadius: `${CONFIG.chapterItem.stampRadiusPx}px`,
                                    }}
                                  >
                                    <div className="relative h-full w-full overflow-hidden rounded-[3px]">
                                      <Image
                                        src={stamp.src}
                                        alt={stamp.alt}
                                        fill
                                        sizes="(max-width: 1024px) 42vw"
                                        className="object-cover"
                                      />
                                    </div>
                                  </div>
                                  <figcaption className="mt-1 text-[11px] font-semibold uppercase tracking-[0.08em] opacity-90">
                                    {stamp.caption}
                                  </figcaption>
                                </figure>
                              );
                            })}
                          </div>
                        )}

                        {/* Ecosystem 2026: 2x2 grid of 4 white logo tiles */}
                        {item.type === "ecosystem" && (
                          <div className="grid grid-cols-2 gap-3 pt-3">
                            {siteContent.companies.map((c) => (
                              <a
                                key={c.id}
                                href={c.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-xl bg-white p-3.5 flex items-center justify-between gap-2 shadow-sm text-[#0B1F3A]"
                                style={{
                                  borderBottom: "none",
                                  paddingBottom: "17px",
                                }}
                              >
                                <div className="relative h-9 w-full">
                                  <Image
                                    src={c.logo}
                                    alt={`${c.name} logo`}
                                    fill
                                    sizes="150px"
                                    className="object-contain object-left"
                                  />
                                </div>
                                <span aria-hidden="true" className="text-xs font-bold shrink-0">
                                  ↗
                                </span>
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Chapter 3 mobile marquee */}
              {ch.marqueeBadges && ch.marqueeBadges.length > 0 && (
                <div className="overflow-hidden border-t border-current/15 pt-4 space-y-2 [&:hover_.animate-marquee-left]:[animation-play-state:paused] [&:hover_.animate-marquee-right]:[animation-play-state:paused]">
                  {[0, 1].map((row) => (
                    <div key={row} className="overflow-hidden">
                      <div
                        className={`flex w-max ${row === 0
                            ? "animate-marquee-left"
                            : "animate-marquee-right"
                          }`}
                      >
                        {[0, 1].map((dup) => (
                          <div
                            key={dup}
                            className="flex shrink-0 items-center gap-4 pr-4"
                          >
                            {ch.marqueeBadges!.map((badge, bIdx) => (
                              <span
                                key={`${dup}-${bIdx}`}
                                className="inline-flex items-center gap-4 text-[13px] font-semibold uppercase tracking-[0.12em] whitespace-nowrap"
                              >
                                <span>{badge}</span>
                                <span
                                  aria-hidden="true"
                                  className="inline-block h-1.5 w-1.5 rotate-45"
                                  style={{ backgroundColor: pal.accent }}
                                />
                              </span>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    );
  }

  // ============================================================================
  // DESKTOP REDUCED MOTION (>=1024px): Static, all chapters visible immediately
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
          {chapters.map((ch) => {
            const pal = getResolvedEraPalette(ch.theme, CONFIG.ERA_WASH_MODE);
            const chItems = items.filter((it) => {
              const yr = parseFourDigitYear(it.year);
              return (
                yr !== null && getChapterForYear(yr) === chapters.indexOf(ch)
              );
            });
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
                  {chItems.map((it) => {
                    const comp =
                      it.type === "launch" && it.companyKey
                        ? companiesMap.get(it.companyKey)
                        : undefined;
                    return (
                      <div key={it.year} className="grid grid-cols-12 gap-8">
                        <div className="col-span-4">
                          <p
                            className="text-7xl font-extrabold tracking-[-0.02em] leading-none"
                            style={{ fontFamily: EDITORIAL_DISPLAY_FONT }}
                          >
                            <span
                              style={{
                                WebkitTextStroke: `2.5px ${pal.outline}`,
                                color: "transparent",
                              }}
                            >
                              {it.year.slice(0, 2)}
                            </span>
                            <span style={{ color: pal.accent }}>
                              {it.year.slice(2)}
                            </span>
                          </p>
                        </div>
                        <div className="col-span-8 space-y-3">
                          <p
                            className="font-serif italic text-xl"
                            style={{ color: pal.accentText }}
                          >
                            {getDisplayDateLabel(it)}
                          </p>
                          <h4
                            className="text-2xl font-extrabold uppercase"
                            style={NO_HYPHEN_WRAP_STYLE}
                          >
                            {it.headline}
                          </h4>
                          <p
                            className="text-[17px] leading-[1.6] max-w-[46ch]"
                            style={NO_HYPHEN_WRAP_STYLE}
                          >
                            {it.body}
                          </p>
                          {comp && (
                            <div className="flex items-center gap-4 pt-2">
                              <div className="rounded-xl bg-white p-3">
                                <div className="relative h-9 w-[160px]">
                                  <Image
                                    src={comp.logo}
                                    alt={`${comp.name} logo`}
                                    fill
                                    sizes="160px"
                                    className="object-contain object-left"
                                  />
                                </div>
                              </div>
                              <a
                                href={comp.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-semibold text-[#0B1F3A]"
                              >
                                {siteContent.companiesSection.visitLabel} ↗
                              </a>
                            </div>
                          )}
                          {it.type === "ecosystem" && (
                            <div className="grid grid-cols-2 gap-4 pt-2">
                              {siteContent.companies.map((c) => (
                                <a
                                  key={c.id}
                                  href={c.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded-xl bg-white p-4 flex items-center justify-between text-[#0B1F3A]"
                                  style={{
                                    borderBottom: "none",
                                    paddingBottom: "19px",
                                  }}
                                >
                                  <div className="relative h-9 w-[160px]">
                                    <Image
                                      src={c.logo}
                                      alt={`${c.name} logo`}
                                      fill
                                      sizes="160px"
                                      className="object-contain object-left"
                                    />
                                  </div>
                                  <span>↗</span>
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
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
    chapters[0].theme,
    CONFIG.ERA_WASH_MODE
  );
  const initialEraVars = getEraCssVars(initialPalette);
  const railBottomInset = CONFIG.ENABLE_RAIL
    ? CONFIG.rail.heightPx + CONFIG.rail.bottomGapPx
    : 20;
  const marqueeBadges = chapters[2]?.marqueeBadges ?? [];

  // Group rail items into era segments for colouring the 7 rail segments
  const itemChapterIndices = items.map((it) => {
    const yr = parseFourDigitYear(it.year) ?? firstYearNum;
    return getChapterForYear(yr);
  });

  return (
    <div
      ref={sheetRef}
      id="companies-sheet"
      className="relative z-20 w-full overflow-hidden"
      style={{
        marginTop: CONFIG.sheet.marginTop,
        backgroundColor: initialPalette.bg,
        borderTopLeftRadius: `${CONFIG.sheet.topRadiusPx}px`,
        borderTopRightRadius: `${CONFIG.sheet.topRadiusPx}px`,
        boxShadow: CONFIG.sheet.shadow,
      }}
    >
      <div
        ref={stageRef}
        id="companies-chapters-stage"
        className="relative w-full overflow-hidden"
        style={{
          height: `calc(100svh - ${CONFIG.navbarHeight}px)`,
          backgroundColor: initialPalette.bg,
          ...initialEraVars,
        }}
      >
        <div
          ref={innerStageRef}
          className="relative z-10 w-full h-full overflow-hidden"
        >
          {/* Live region announcing settled years */}
          <div className="sr-only" aria-live="polite" aria-atomic="true">
            {announcedYear}
          </div>

          {/* Per-Era Full-Stage Background Wash Layers (0..6) with topo contour overlay */}
          {chapters.map((ch, idx) => {
            const pal = getResolvedEraPalette(ch.theme, CONFIG.ERA_WASH_MODE);
            return (
              <div
                key={ch.id}
                data-era-wash={ch.id}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  zIndex: 1 + idx,
                  backgroundColor: pal.bg,
                  opacity: idx === 0 ? 1 : 0,
                }}
              >
                {idx >= 2 && <EraWaveTopSvg fill={pal.bg} />}
                <div
                  className="era-topo-layer absolute -left-[30vw] -top-[20vh] w-[160vw] h-[160vh] will-change-transform"
                  style={{
                    opacity: pal.isDeep ? 0.06 : 0.08,
                    filter: pal.isDeep ? "invert(1)" : "none",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/topo-far.svg"
                    alt=""
                    className="h-full w-full block select-none object-cover"
                  />
                </div>
              </div>
            );
          })}

          {/* Circle-flood ring ("2014") for Era 0 -> Era 1 transition */}
          <div
            data-flood-ring-2014
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[55%] -translate-x-1/2 -translate-y-1/2 z-[15] flex items-center justify-center rounded-full font-extrabold text-base tracking-wider shadow-lg will-change-transform"
            style={{
              width: `${CONFIG.transition.floodCircleSizePx}px`,
              height: `${CONFIG.transition.floodCircleSizePx}px`,
              backgroundColor: getResolvedEraPalette(
                chapters[1].theme,
                CONFIG.ERA_WASH_MODE
              ).bg,
              color: getResolvedEraPalette(
                chapters[1].theme,
                CONFIG.ERA_WASH_MODE
              ).accent,
              border: `3px solid ${getResolvedEraPalette(chapters[1].theme, CONFIG.ERA_WASH_MODE)
                  .accent
                }`,
              opacity: 0,
            }}
          >
            2014
          </div>

          {/* Opening Ring Pulse behind giant 2011 */}
          <div
            aria-hidden="true"
            className="open-ring-pulse pointer-events-none absolute left-1/2 top-0 z-[12] h-[36vw] w-[36vw] max-h-[480px] max-w-[480px] rounded-full border-2 will-change-transform"
            style={{ borderColor: "var(--era-accent)", opacity: 0 }}
          />

          {/* Centered Intro Header Block inside pinned stage */}
          <div
            ref={headerRef}
            className="relative z-20 mx-auto max-w-4xl px-6 sm:px-10 pb-2 text-center will-change-transform"
            style={{ paddingTop: `${CONFIG.header.paddingTopVh}vh` }}
          >
            <div className="mx-auto max-w-3xl space-y-3 text-center">
              <div className="overflow-hidden">
                <p className="entry-header-line text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-green)]">
                  {siteContent.companiesSection.eyebrow}
                </p>
              </div>
              <div className="overflow-hidden">
                <h2
                  id="companies-heading"
                  className="entry-header-line text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--color-navy)] leading-[1.05]"
                >
                  <MilestoneHeading />
                </h2>
              </div>
              <div className="overflow-hidden">
                <p className="entry-header-line mx-auto max-w-2xl text-base sm:text-lg text-[var(--color-navy-muted)] leading-relaxed">
                  <MilestoneSubtitle />
                </p>
              </div>
            </div>
          </div>

          {/* Main 12-Column Scene Grid (above bottom rail & marquee lane) */}
          <div
            className="absolute inset-x-0 top-0 z-20 grid grid-cols-12 px-[3vw]"
            style={{ height: `calc(100% - ${railBottomInset}px)` }}
          >
            <div
              ref={leftSlotRef}
              data-slot="chapter-year"
              className="col-start-1 col-span-6 h-full relative"
            />

            {/* Right Area (Cols 7-12): Stacked Chapter Header + Time-Swapped Items */}
            <div
              ref={rightSlotRef}
              data-slot="chapter-content"
              className="col-start-7 col-span-6 h-full relative"
            >
              {/* Chapter Titles Container (Cols 7-12 top band) */}
              <div
                ref={rightHeadersRef}
                className="relative z-20 pt-5 pr-[1vw] min-h-[96px]"
              >
                {chapters.map((ch, cIdx) => {
                  const chPal = getResolvedEraPalette(
                    ch.theme,
                    CONFIG.ERA_WASH_MODE
                  );
                  return (
                    <div
                      key={ch.id}
                      data-era-ch-header={cIdx}
                      className="space-y-1.5"
                      style={{
                        position: cIdx === 0 ? "relative" : "absolute",
                        top: cIdx === 0 ? undefined : "1.25rem",
                        left: 0,
                        right: "1vw",
                        opacity: 0,
                      }}
                    >
                      <div
                        className="mb-2 h-[1.5px] w-14"
                        style={{
                          backgroundColor:
                            ch.id === "foundation" || ch.id === "ecosystem"
                              ? CONFIG.chapterItem.editorialRedHex
                              : chPal.accent,
                        }}
                      />
                      <p
                        className="text-xs font-bold uppercase tracking-[0.2em]"
                        style={{ color: chPal.accentText }}
                      >
                        {ch.no} / 0{chapters.length} · {ch.label}
                      </p>
                      <h3
                        className="era-chapter-title font-extrabold uppercase tracking-[-0.015em] leading-[0.88]"
                        style={{
                          fontFamily: EDITORIAL_DISPLAY_FONT,
                          fontSize: CONFIG.chapterHeader.titleClamp,
                          color: chPal.text,
                          ...NO_HYPHEN_WRAP_STYLE,
                        }}
                      >
                        {ch.title}
                      </h3>
                    </div>
                  );
                })}
              </div>

              {/* Active Year Copy Container (below chapter title, clear of bottom marquee/rail) */}
              <div
                ref={rightItemsRef}
                className="absolute inset-x-0 bottom-3 z-20 pr-[1vw] overflow-visible"
              >
                {items.map((item, idx) => {
                  const chIdx = getChapterForYear(
                    parseFourDigitYear(item.year) ?? firstYearNum
                  );
                  const chPal = getResolvedEraPalette(
                    chapters[chIdx]?.theme ?? "foundation",
                    CONFIG.ERA_WASH_MODE
                  );
                  const comp =
                    item.type === "launch" && item.companyKey
                      ? companiesMap.get(item.companyKey)
                      : undefined;
                  const hasMarquee = chIdx === 2;

                  return (
                    <article
                      key={`${item.year}-${idx}`}
                      data-era-year-item={idx}
                      data-era-ch-idx={chIdx}
                      className="absolute inset-x-0 top-0"
                      style={{
                        opacity: 0,
                        maxWidth: "46ch",
                        paddingBottom: hasMarquee
                          ? `${CONFIG.marquee.heightPx + 12}px`
                          : "4px",
                      }}
                    >
                      <div className="eitem-copy-box space-y-2.5">
                        <span
                          className="eitem-extra inline-block rounded-full px-3 py-1 font-serif italic text-lg leading-none"
                          style={{
                            border: `1px solid color-mix(in srgb, ${chPal.accent} 45%, transparent)`,
                            color: chPal.accentText,
                          }}
                        >
                          {getDisplayDateLabel(item)}
                        </span>

                        <h4
                          className="eitem-headline font-extrabold uppercase tracking-tight leading-[1.02]"
                          style={{
                            fontSize: CONFIG.chapterItem.headlineClamp,
                            color: chPal.text,
                            ...NO_HYPHEN_WRAP_STYLE,
                          }}
                        >
                          {item.headline}
                        </h4>

                        <p
                          className="eitem-body leading-[1.6]"
                          style={{
                            fontSize: `${CONFIG.chapterItem.bodyPx}px`,
                            color: chPal.text,
                            borderLeft:
                              chIdx === 1 || chIdx === 4
                                ? `2px solid ${chPal.accent}`
                                : undefined,
                            paddingLeft:
                              chIdx === 1 || chIdx === 4 ? "1rem" : undefined,
                            ...NO_HYPHEN_WRAP_STYLE,
                          }}
                        >
                          {item.body}
                        </p>

                        {item.stats && item.stats.length > 0 && (
                          <div
                            className="eitem-extra flex flex-wrap items-baseline gap-x-7 gap-y-2 pt-2"
                            style={{
                              borderTop:
                                chIdx === 3 || chIdx === 0 || chIdx === 2
                                  ? `1px solid ${chPal.isDeep
                                    ? "rgba(255,255,255,0.2)"
                                    : "rgba(222,56,54,0.25)"
                                  }`
                                  : undefined,
                            }}
                          >
                            {item.stats.map((st, sIdx) => (
                              <div key={sIdx} className="min-w-0">
                                <p
                                  data-stat-count={st.value}
                                  className="font-extrabold tracking-[-0.01em] leading-none"
                                  style={{
                                    fontFamily: EDITORIAL_DISPLAY_FONT,
                                    fontSize: CONFIG.chapterItem.statValuePx,
                                    color: chPal.accentText,
                                  }}
                                >
                                  {st.value}
                                </p>
                                <p
                                  className="mt-1 text-xs font-medium leading-snug opacity-90"
                                  style={{ color: chPal.text }}
                                >
                                  {st.label}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        {item.badges && item.badges.length > 0 && (
                          <div className="eitem-extra flex flex-wrap gap-1.5 pt-0.5">
                            {item.badges.map((badge) => (
                              <span
                                key={badge}
                                className="rounded-full px-2.5 py-1 text-xs font-semibold leading-none"
                                style={{
                                  border: `1px solid color-mix(in srgb, ${chPal.accent} 45%, transparent)`,
                                  color: chPal.accentText,
                                }}
                              >
                                {badge}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Inline Launch Logo Card + Visit Website button under body (no coloured panel) */}
                        {item.type === "launch" && comp && (
                          <div className="eitem-extra flex flex-wrap items-center gap-4 pt-2">
                            <div className="rounded-2xl bg-white px-4 py-3 shadow-md">
                              <div className="relative h-10 w-[180px]">
                                <Image
                                  src={comp.logo}
                                  alt={`${comp.name} logo`}
                                  fill
                                  sizes="180px"
                                  className="object-contain object-left"
                                />
                              </div>
                            </div>
                            <a
                              href={comp.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
                              style={{
                                backgroundColor: chPal.isDeep
                                  ? chPal.accent
                                  : chPal.text,
                                color: chPal.isDeep ? "#0B1F3A" : "#FFFFFF",
                              }}
                            >
                              <span>{siteContent.companiesSection.visitLabel}</span>
                              <span aria-hidden="true">↗</span>
                            </a>
                          </div>
                        )}

                        {/* 2026 Ecosystem 2x2 grid of 4 white logo tiles */}
                        {item.type === "ecosystem" && (
                          <div className="grid grid-cols-2 gap-3 pt-2">
                            {siteContent.companies.map((c) => (
                              <a
                                key={c.id}
                                href={c.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${c.name} — ${siteContent.companiesSection.visitLabel}`}
                                className="eco-logo-tile group rounded-xl bg-white p-3.5 flex items-center justify-between gap-2 shadow-sm text-[#0B1F3A] transition-transform duration-200 hover:-translate-y-0.5"
                                style={{
                                  borderBottom: "none",
                                  paddingBottom: "17px",
                                }}
                              >
                                <div className="relative h-9 w-full max-w-[155px]">
                                  <Image
                                    src={c.logo}
                                    alt={`${c.name} logo`}
                                    fill
                                    sizes="160px"
                                    className="object-contain object-left"
                                  />
                                </div>
                                <span
                                  aria-hidden="true"
                                  className="text-xs font-bold shrink-0 opacity-70 group-hover:opacity-100"
                                >
                                  ↗
                                </span>
                              </a>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Framed Photo Stamps below copy block (may bleed slightly left across giant year, never overlaps copy) */}
                      {item.stamps && item.stamps.length > 0 && (
                        <div className="-ml-[2.5vw] flex items-start gap-4 pt-3">
                          {item.stamps.slice(0, 2).map((stamp, sIdx) => {
                            const stampFrameColor =
                              chIdx === 2
                                ? sIdx === 0
                                  ? "#FDE68A"
                                  : "#FFFFFF"
                                : sIdx === 0
                                  ? CONFIG.chapterItem.editorialRedHex
                                  : chPal.accent;
                            return (
                              <figure
                                key={sIdx}
                                className={`era-stamp shrink-0 will-change-transform ${sIdx === 1 && (chIdx === 1 || chIdx === 4)
                                    ? "mt-3"
                                    : ""
                                  }`}
                                style={{
                                  width: `${CONFIG.chapterItem.stampWidthVw}vw`,
                                }}
                              >
                                <div
                                  className="relative aspect-[4/3] w-full overflow-hidden bg-white p-1 shadow-md"
                                  style={{
                                    border: `${CONFIG.chapterItem.stampBorderPx}px solid ${stampFrameColor}`,
                                    borderRadius: `${CONFIG.chapterItem.stampRadiusPx}px`,
                                  }}
                                >
                                  <div className="relative h-full w-full overflow-hidden rounded-[3px]">
                                    <Image
                                      src={stamp.src}
                                      alt={stamp.alt}
                                      fill
                                      sizes="12vw"
                                      className="object-cover"
                                    />
                                  </div>
                                </div>
                                <figcaption
                                  className="mt-1 text-[11px] font-semibold uppercase tracking-[0.09em] truncate"
                                  style={{ color: chPal.text }}
                                >
                                  {stamp.caption}
                                </figcaption>
                              </figure>
                            );
                          })}
                        </div>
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
            <div className="overflow-hidden mb-3">
              <p
                className="open-year-label text-center font-serif italic text-2xl xl:text-3xl will-change-transform"
                style={{ color: "var(--era-text)" }}
              >
                {openingLabel}
              </p>
            </div>

            <div
              ref={yearDigitsRef}
              aria-hidden="true"
              className="inline-flex items-center select-none font-extrabold"
              style={{
                fontFamily: EDITORIAL_DISPLAY_FONT,
                lineHeight: 1,
                letterSpacing: "-0.015em",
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
                    className="relative overflow-hidden"
                    style={
                      isOutline
                        ? {
                          WebkitTextStroke: `${CONFIG.opening.outlineStrokePx}px var(--era-outline)`,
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
                        {isOutline ? digitChar : "0"}
                      </span>
                      {!isOutline && (
                        <span
                          aria-hidden="true"
                          className="invisible pointer-events-none select-none flex flex-col h-0 overflow-hidden leading-none"
                        >
                          {DIGITS.map((d) => (
                            <span key={d}>{d}</span>
                          ))}
                        </span>
                      )}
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

          {/* Footprint Trail (Bottom-Left above rail, visible from Chapter 2 onward) */}
          <div
            ref={footprintRef}
            className="pointer-events-none absolute left-[3vw] z-25 w-[40vw]"
            style={{
              bottom: `${railBottomInset + 8}px`,
              height: `${CONFIG.footprint.heightPx}px`,
              opacity: 0,
            }}
          >
            <div className="relative flex flex-col justify-center h-full">
              <div className="relative w-full h-[2px] bg-[var(--era-outline)]/25">
                <div
                  ref={footprintFillRef}
                  className="absolute inset-0 origin-left will-change-transform"
                  style={{
                    backgroundColor: "var(--era-accent)",
                    transform: "scaleX(0)",
                  }}
                />
              </div>
              <div className="relative flex items-start justify-between -mt-[6px]">
                {siteContent.footprint.map((st, idx) => {
                  const lit = activeFootprintYear >= st.year;
                  return (
                    <div
                      key={st.name}
                      className="flex flex-col items-center gap-1"
                    >
                      <span
                        data-fp-dot={idx}
                        className="block h-2.5 w-2.5 rounded-full will-change-transform"
                        style={{
                          backgroundColor: lit
                            ? "var(--era-accent)"
                            : "transparent",
                          border: `2px solid ${lit ? "var(--era-accent)" : "var(--era-outline)"
                            }`,
                          opacity: lit ? 1 : 0.45,
                        }}
                      />
                      <span
                        className="whitespace-nowrap font-semibold tracking-[0.06em]"
                        style={{
                          fontSize: `${CONFIG.footprint.fontSizePx}px`,
                          color: "var(--era-text)",
                          opacity: lit ? 1 : 0.45,
                        }}
                      >
                        {st.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Chapter 3 Badge Marquee Lane (bottom right/full lane above rail, pauses on hover) */}
          {marqueeBadges.length > 0 && (
            <div
              ref={marqueeRef}
              className="absolute right-[3vw] left-[46vw] z-25 overflow-hidden [&:hover_.animate-marquee-left]:[animation-play-state:paused] [&:hover_.animate-marquee-right]:[animation-play-state:paused]"
              style={{
                bottom: `${railBottomInset + 6}px`,
                height: `${CONFIG.marquee.heightPx}px`,
                opacity: 0,
              }}
            >
              <div className="flex flex-col justify-center gap-1.5 h-full">
                {[0, 1].map((row) => (
                  <div key={row} className="overflow-hidden">
                    <div
                      className={`flex w-max ${row === 0
                          ? "animate-marquee-left"
                          : "animate-marquee-right"
                        }`}
                    >
                      {[0, 1].map((dup) => (
                        <div
                          key={dup}
                          className="flex shrink-0 items-center gap-5 pr-5"
                        >
                          {marqueeBadges.map((badge, bIdx) => (
                            <span
                              key={`${dup}-${bIdx}`}
                              className="inline-flex items-center gap-5 font-semibold uppercase tracking-[0.12em] whitespace-nowrap"
                              style={{
                                fontSize: `${CONFIG.marquee.fontSizePx}px`,
                                color: "var(--era-accent-text)",
                              }}
                            >
                              <span>{badge}</span>
                              <span
                                aria-hidden="true"
                                className="inline-block h-1.5 w-1.5 rotate-45"
                                style={{ backgroundColor: "var(--era-accent)" }}
                              />
                            </span>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Full-Bleed Break Overlay (Ch 3 -> Ch 4: 40vh photo with bottom scrim & caption) */}
          {chapters[2]?.break && (
            <div
              ref={breakOverlayRef}
              className="pointer-events-none absolute inset-0 z-35 overflow-hidden"
              style={{ opacity: 0 }}
            >
              <div className="break-photo-img relative h-full w-full will-change-transform">
                <Image
                  src={chapters[2].break.image}
                  alt={chapters[2].break.alt}
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[36vh]"
                style={{
                  background:
                    "linear-gradient(to top, rgba(11,31,58,0.82) 0%, rgba(11,31,58,0) 100%)",
                }}
              />
              <div
                className="absolute left-[4vw] z-10 text-white"
                style={{ bottom: `${railBottomInset + 24}px` }}
              >
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFB066]">
                  {chapters[2].break.year}
                </p>
                <p className="mt-1 text-2xl xl:text-3xl font-bold tracking-tight">
                  {chapters[2].break.caption}
                </p>
              </div>
            </div>
          )}

          {/* Bottom Horizontal Rail: 14 Year Ticks grouped in 7 Era Segments */}
          {CONFIG.ENABLE_RAIL && (
            <nav
              aria-label={siteContent.companiesSection.title}
              className="absolute inset-x-0 bottom-0 z-40 flex items-center"
              style={{
                height: `${CONFIG.rail.heightPx}px`,
                paddingInline: `${CONFIG.rail.sidePaddingVw}vw`,
              }}
            >
              <div className="relative w-full h-full flex flex-col justify-center">
                {/* 7 Era-Coloured Track Segments + ScaleX Active Fill */}
                <div className="relative w-full h-[2px] flex overflow-hidden rounded-full">
                  {chapters.map((ch) => {
                    const segCount = itemChapterIndices.filter(
                      (c) => c === chapters.indexOf(ch)
                    ).length;
                    const chPal = getResolvedEraPalette(
                      ch.theme,
                      CONFIG.ERA_WASH_MODE
                    );
                    return (
                      <div
                        key={ch.id}
                        style={{
                          flexGrow: segCount,
                          backgroundColor: chPal.accent,
                          opacity: 0.28,
                        }}
                      />
                    );
                  })}
                  <div
                    ref={railFillRef}
                    className="absolute inset-0 origin-left will-change-transform"
                    style={{ backgroundColor: "var(--era-accent)" }}
                  />
                </div>

                {/* 14 Clickable Year Ticks */}
                <div className="relative w-full flex items-start justify-between -mt-[5px]">
                  {items.map((item, idx) => {
                    const isActive = idx === activeRailItemIdx;
                    const tickCh = chapters[itemChapterIndices[idx]];
                    const tickPal = getResolvedEraPalette(
                      tickCh?.theme ?? "foundation",
                      CONFIG.ERA_WASH_MODE
                    );
                    return (
                      <button
                        key={`${item.year}-${idx}`}
                        type="button"
                        onClick={() => handleRailTickClick(idx)}
                        className="group flex flex-col items-center gap-1 focus:outline-none cursor-pointer"
                        aria-current={isActive ? "step" : undefined}
                      >
                        <span
                          className="block rounded-full transition-transform duration-200"
                          style={{
                            width: `${CONFIG.rail.dotSizePx}px`,
                            height: `${CONFIG.rail.dotSizePx}px`,
                            backgroundColor: isActive
                              ? tickPal.accent
                              : "var(--era-bg)",
                            border: `2px solid ${isActive ? "var(--era-text)" : tickPal.accent
                              }`,
                            transform: isActive ? "scale(1.3)" : "scale(1)",
                          }}
                        />
                        <span
                          className="leading-none whitespace-nowrap"
                          style={{
                            fontSize: `${CONFIG.rail.labelPx}px`,
                            fontWeight: isActive ? 700 : 500,
                            color: "var(--era-text)",
                            opacity: isActive ? 1 : 0.72,
                          }}
                        >
                          {getRailTickLabel(item)}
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

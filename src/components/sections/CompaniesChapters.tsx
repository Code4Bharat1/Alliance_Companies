"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLocomotiveScroll } from "@/lib/scroll";
import {
  siteContent,
  type CompanyItem,
  type TimelineItem,
} from "@/data/content";

// ============================================================================
// Tunable Timeline Stage Configuration (All timings, sizes & easing live here)
// ============================================================================
const CONFIG = {
  // Feature flags
  CONTENT_ENABLED: true,
  ENABLE_RAIL: true,
  ENABLE_YEAR_SNAP: true,

  navbarHeight: 64,
  safeBand: {
    topOffsetPx: 14,
    bottomOffsetPx: 12,
  },
  header: {
    maxPaddingBottomVh: 5,
  },
  rail: {
    heightPx: 56,
    bottomGapPx: 16,
    sidePaddingVw: 3,
    labelPx: 12,
    dotSizePx: 10,
  },
  timing: {
    moveLeftScrollVh: 60, // Segment A: year center -> left 3vw
    milestoneStepScrollVh: 40, // Segment B (item year): 40vh per milestone item
    yearStepNoContentVh: 18, // Segment B (non-item year e.g. 2013, 2015): 18vh
    finalHoldVh: 20, // Segment C: hold final ecosystem scene before unpin
    exitReleaseVh: 20, // Footer entry release distance
    moveEase: "power2.inOut",
    rollEase: "power2.inOut",
    milestoneRollFrac: 0.3, // First 30% rolls digits; remaining 70% swaps & dwells
    nonMilestoneRollFrac: 0.6,
  },
  snap: {
    duration: { min: 0.28, max: 0.65 },
    delay: 0.12,
    ease: "power2.inOut",
  },
  opening: {
    centerWidthVw: 62,
    leftWidthVw: 42,
    leftPaddingVw: 3,
    trimMarginBlockEm: "-0.08em",
    entrance: {
      digitDuration: 0.9,
      digitStagger: 0.08,
      digitEase: "power4.out",
      underlineDelay: 0.3,
      underlineDuration: 0.7,
      underlineEase: "power3.out",
      pulseDuration: 1.1,
    },
  },
  chapter: {
    headlineClamp: "clamp(2.2rem, 4vw, 4.8rem)",
    headlineLineHeight: 0.95,
    bodyPx: 17,
    bodyMinPx: 15,
    bodyMaxCh: 46,
    statValuePx: "2rem",
    stampWidthVw: 11.2,
    stampBorderPx: 3,
    stampRadiusPx: 6,
    stampDriftA: 24,
    stampDriftB: -24,
    swapOutEndFrac: 0.25,
    swapInStartFrac: 0.34,
    swapInEndFrac: 0.78,
    swapStaggerSec: 0.04,
  },
  launchPanel: {
    circleSizePx: 80,
    radiusPx: 24,
    floodEndFrac: 0.45,
    floodEase: "power2.inOut",
    headlineClamp: "clamp(1.75rem, 2.8vw, 3.1rem)",
    bodyPx: 16,
    bodyMinPx: 14.5,
    logoMaxWidthPx: 220,
    stampWidthVw: 10.5,
    stampBorderPx: 3,
    stampRadiusPx: 6,
    stampDriftPx: 16,
    ecosystemStatClamp: "clamp(1.9rem, 3.1vw, 3.25rem)",
  },
  mobile: {
    yearFontClamp: "clamp(4rem, 22vw, 7rem)",
    revealDuration: 0.6,
    revealYOffsetPx: 24,
    revealEase: "power3.out",
    yearRollDuration: 0.6,
  },
} as const;

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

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

function getSplitVisualLines(el: HTMLElement): HTMLElement[] {
  const rawText = el.dataset.rawText ?? el.textContent ?? "";
  el.dataset.rawText = rawText;

  const words = rawText.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];

  el.innerHTML = "";
  const wordSpans: HTMLSpanElement[] = words.map((word, idx) => {
    const span = document.createElement("span");
    span.textContent = idx < words.length - 1 ? `${word} ` : word;
    span.style.whiteSpace = "pre-wrap";
    el.appendChild(span);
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
    line.className = "chapter-swap-line block will-change-transform";
    line.textContent = group.join(" ");

    mask.appendChild(line);
    el.appendChild(mask);
    lineElements.push(line);
  });

  return lineElements;
}

interface TimelineStepSpec {
  year: number;
  isMilestone: boolean;
  item: TimelineItem | null;
  itemIndex: number; // -1 if non-milestone year
  startVh: number;
  endVh: number;
}

function buildTimelineSpec() {
  const items = siteContent.timeline.items;
  const companiesMap = new Map<string, CompanyItem>(
    siteContent.companies.map((c) => [c.id, c])
  );

  const firstYearNum = parseFourDigitYear(items[0]?.year);
  const lastYearNum = parseFourDigitYear(items[items.length - 1]?.year);

  const itemByYear = new Map<
    number,
    { item: TimelineItem; itemIndex: number }
  >();
  items.forEach((item, idx) => {
    const yr = parseFourDigitYear(item.year);
    if (yr !== null) itemByYear.set(yr, { item, itemIndex: idx });
  });

  const yearCount =
    firstYearNum !== null &&
    lastYearNum !== null &&
    lastYearNum >= firstYearNum
      ? lastYearNum - firstYearNum + 1
      : 0;

  let cursorVh = CONFIG.timing.moveLeftScrollVh;
  const steps: TimelineStepSpec[] = [];

  for (let offset = 0; offset < yearCount; offset++) {
    const yr = (firstYearNum ?? 0) + offset;
    const entry = itemByYear.get(yr) ?? null;
    const isMilestone = entry !== null;
    const spanVh = isMilestone
      ? CONFIG.timing.milestoneStepScrollVh
      : CONFIG.timing.yearStepNoContentVh;
    steps.push({
      year: yr,
      isMilestone,
      item: entry?.item ?? null,
      itemIndex: entry?.itemIndex ?? -1,
      startVh: cursorVh,
      endVh: cursorVh + spanVh,
    });
    cursorVh += spanVh;
  }

  const totalVh = cursorVh + CONFIG.timing.finalHoldVh;

  return {
    items,
    companiesMap,
    firstYearNum,
    lastYearNum,
    firstYearStr:
      firstYearNum !== null
        ? String(firstYearNum)
        : (items[0]?.year ?? ""),
    openingLabel: siteContent.timeline.openingLabel,
    steps,
    totalVh,
  };
}

const TIMELINE_SPEC = buildTimelineSpec();
export const COMPANIES_PIN_LENGTH = `+=${TIMELINE_SPEC.totalVh}%`;
export const TOTAL_COMPANIES_PIN_SCREENS = Number(
  (TIMELINE_SPEC.totalVh / 100).toFixed(2)
);

function RightWaveBottomSvg({ fill }: { fill: string }) {
  return (
    <svg
      viewBox="0 0 800 90"
      preserveAspectRatio="none"
      className="rlaunch-wave-bottom pointer-events-none absolute left-0 w-full h-[8vh] block"
      style={{ top: "calc(100% - 2px)", opacity: 0 }}
      aria-hidden="true"
    >
      <path
        d="M0,0 L800,0 L800,32 C740,80 680,14 615,58 C550,88 490,20 420,66 C355,90 295,18 225,62 C155,88 85,16 0,52 Z"
        fill={fill}
      />
    </svg>
  );
}

function RightWaveTopSvg({ fill }: { fill: string }) {
  return (
    <svg
      viewBox="0 0 800 90"
      preserveAspectRatio="none"
      className="pointer-events-none absolute left-0 w-full h-[8vh] block"
      style={{ bottom: "calc(100% - 2px)" }}
      aria-hidden="true"
    >
      <path
        d="M0,90 L800,90 L800,48 C735,6 675,70 610,28 C545,-4 485,68 415,24 C350,-4 290,72 220,28 C150,-2 80,68 0,34 Z"
        fill={fill}
      />
    </svg>
  );
}

export function CompaniesChapters() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const innerStageRef = useRef<HTMLDivElement | null>(null);
  const yearMoveRef = useRef<HTMLDivElement | null>(null);
  const yearDigitsRef = useRef<HTMLDivElement | null>(null);
  const leftSlotRef = useRef<HTMLDivElement | null>(null);
  const rightSlotRef = useRef<HTMLDivElement | null>(null);
  const railFillRef = useRef<HTMLDivElement | null>(null);
  const mobileRootRef = useRef<HTMLDivElement | null>(null);

  const pinStRef = useRef<ScrollTrigger | null>(null);
  const labelProgressMapRef = useRef<Map<number, number>>(new Map());

  const [isDesktop, setIsDesktop] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [announcedYear, setAnnouncedYear] = useState<string>(
    TIMELINE_SPEC.firstYearStr
  );
  const [activeRailIdx, setActiveRailIdx] = useState<number>(0);

  const {
    items,
    companiesMap,
    firstYearNum,
    lastYearNum,
    firstYearStr,
    openingLabel,
    steps,
    totalVh,
  } = TIMELINE_SPEC;
  const theme = siteContent.timeline.theme;

  const totalYearSteps =
    firstYearNum !== null &&
    lastYearNum !== null &&
    lastYearNum > firstYearNum
      ? lastYearNum - firstYearNum
      : 0;
  const initialTensDigit = Number(firstYearStr[2] ?? "0");
  const initialOnesDigit = Number(firstYearStr[3] ?? "0");
  const maxOnesIndex = initialOnesDigit + totalYearSteps;
  const onesRepeats = Math.max(2, Math.ceil((maxOnesIndex + 1) / 10));
  const tensStripDigits = Array.from({ length: 20 }, (_, i) => DIGITS[i % 10]);
  const onesStripDigits = Array.from(
    { length: onesRepeats * 10 },
    (_, i) => DIGITS[i % 10]
  );

  // Sync breakpoint, reduced-motion, and webfont readiness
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

  // Dev-only static timeline validation (Section 8)
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;

    if (firstYearNum === null || lastYearNum === null) {
      console.warn(
        "[CompaniesChapters] Could not parse first or last year from siteContent.timeline.items."
      );
    }

    let prevYr: number | null = null;
    items.forEach((item, idx) => {
      const yr = parseFourDigitYear(item.year);
      if (yr === null) {
        console.warn(
          `[CompaniesChapters] Timeline item #${idx} has non-numeric year "${item.year}".`
        );
      } else if (prevYr !== null && yr <= prevYr) {
        console.warn(
          `[CompaniesChapters] Timeline items not strictly ascending at ${item.year} (after ${prevYr}).`
        );
      }
      if (yr !== null) prevYr = yr;

      if (!item.headline || !item.body) {
        console.warn(
          `[CompaniesChapters] Item (${item.year}) is missing headline or body.`
        );
      }

      if (item.type === "launch") {
        const comp = item.companyKey
          ? companiesMap.get(item.companyKey)
          : undefined;
        if (!comp || !comp.logo || !comp.url) {
          console.warn(
            `[CompaniesChapters] Launch item (${item.year}) has no valid linked company with logo & url.`
          );
        } else {
          const ratio = contrastRatio(comp.flood.text, comp.flood.bg);
          if (ratio !== null && ratio < 4.5) {
            console.warn(
              `[CompaniesChapters] Launch panel "${comp.name}" contrast (${ratio.toFixed(2)}:1) is below 4.5:1.`
            );
          }
        }
      }
    });
  }, [companiesMap, firstYearNum, items, lastYearNum]);

  // Desktop (>=1024px) Pinned Stage: Odometer + Real Chapters + Launch & Ecosystem Panels + Bottom Rail
  useEffect(() => {
    if (!isDesktop || reducedMotion || !fontsLoaded) return;
    const stage = stageRef.current;
    const innerStage = innerStageRef.current;
    const yearMove = yearMoveRef.current;
    const yearDigits = yearDigitsRef.current;
    const leftSlot = leftSlotRef.current;
    const rightSlot = rightSlotRef.current;
    if (
      !stage ||
      !innerStage ||
      !yearMove ||
      !yearDigits ||
      !leftSlot ||
      !rightSlot
    ) {
      return;
    }
    if (firstYearNum === null || lastYearNum === null) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      let cellHeightPx = 100;
      let startX = 0;
      let targetScale = 0.68;

      const odoStrips = [0, 1, 2, 3].map((c) =>
        yearDigits.querySelector<HTMLElement>(`[data-open-odo-col="${c}"]`)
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

      const chapterCopyLinesMap = new Map<string, HTMLElement[]>();
      const hiddenStampsChapters = new Set<string>();

      const measureAndFitLayout = (runDevChecks: boolean) => {
        const vw = window.innerWidth;
        const stageHeight =
          innerStage.clientHeight || window.innerHeight - CONFIG.navbarHeight;
        const railReserve = CONFIG.ENABLE_RAIL
          ? CONFIG.rail.heightPx + CONFIG.rail.bottomGapPx
          : 20;
        const safeHeight = Math.max(
          260,
          stageHeight -
            CONFIG.safeBand.topOffsetPx -
            Math.max(CONFIG.safeBand.bottomOffsetPx, railReserve)
        );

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
        const estBlockH = rawCellH * 1.15 + 64;
        const maxAllowedH = safeHeight * 0.84;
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

        if (runDevChecks && process.env.NODE_ENV === "development") {
          const settledWidth = actualCenterWidth * targetScale;
          if (settledWidth > leftSlot.clientWidth + 4) {
            console.warn(
              `[CompaniesChapters] Settled year width (${settledWidth.toFixed(1)}px) overflows Cols 1-6 (${leftSlot.clientWidth}px).`
            );
          }
        }

        // 2. Fit Rule for Right Column Chapter Cards (hide stamps first, then down to 15px body)
        if (CONFIG.CONTENT_ENABLED) {
          const rightCards = gsap.utils.toArray<HTMLElement>(
            "[data-right-chapter]",
            rightSlot
          );

          rightCards.forEach((card) => {
            const yearKey = card.dataset.rightChapter ?? "";
            const innerStack = card.querySelector<HTMLElement>(
              ".rch-inner-stack"
            );
            const stampsRow = card.querySelector<HTMLElement>(".rch-stamps-row");
            const bodyEl = card.querySelector<HTMLElement>(".rch-body");
            const headEl = card.querySelector<HTMLElement>(".rch-headline");
            const dateEl = card.querySelector<HTMLElement>(".rch-date");
            if (!innerStack) return;

            // Reset to defaults and raw unsplit text before checking fit
            hiddenStampsChapters.delete(yearKey);
            if (stampsRow) {
              stampsRow.style.display = "flex";
              delete stampsRow.dataset.hiddenByFit;
            }
            if (bodyEl) {
              bodyEl.style.fontSize = `${CONFIG.chapter.bodyPx}px`;
              if (bodyEl.dataset.rawText) {
                bodyEl.textContent = bodyEl.dataset.rawText;
              }
            }
            if (headEl && headEl.dataset.rawText) {
              headEl.textContent = headEl.dataset.rawText;
            }
            if (dateEl && dateEl.dataset.rawText) {
              dateEl.textContent = dateEl.dataset.rawText;
            }

            const availH = card.clientHeight || safeHeight;
            let didReduceFont = false;
            let didHideStamps = false;

            // Step A: If stamps push height over available height, hide stamps first
            if (innerStack.scrollHeight > availH - 4 && stampsRow) {
              stampsRow.style.display = "none";
              stampsRow.dataset.hiddenByFit = "true";
              hiddenStampsChapters.add(yearKey);
              didHideStamps = true;
            }

            // Step B: If still exceeding height without stamps, step body font-size down to 15px
            if (innerStack.scrollHeight > availH - 4 && bodyEl) {
              for (
                let fs = CONFIG.chapter.bodyPx - 0.5;
                fs >= CONFIG.chapter.bodyMinPx;
                fs -= 0.5
              ) {
                bodyEl.style.fontSize = `${fs}px`;
                didReduceFont = true;
                if (innerStack.scrollHeight <= availH - 4) break;
              }
            }

            if (runDevChecks && process.env.NODE_ENV === "development") {
              if (didHideStamps || didReduceFont) {
                console.warn(
                  `[CompaniesChapters] Fit rule applied on "${yearKey}" (hiddenStamps=${didHideStamps}, reducedBody=${didReduceFont}, scrollH=${innerStack.scrollHeight}, availH=${availH}).`
                );
              }
              if (innerStack.scrollHeight > availH + 2) {
                console.warn(
                  `[CompaniesChapters] Chapter "${yearKey}" still overflows vertical band (${innerStack.scrollHeight}px > ${availH}px).`
                );
              }
            }

            // Split headline & body into masked visual lines AFTER final fit sizing
            const headLines = headEl ? getSplitVisualLines(headEl) : [];
            const bodyLines = bodyEl ? getSplitVisualLines(bodyEl) : [];
            const lines: HTMLElement[] = [];
            if (dateEl) lines.push(dateEl);
            lines.push(...headLines, ...bodyLines);
            chapterCopyLinesMap.set(yearKey, lines);
          });

          // Fit check for Launch & Ecosystem panels
          const panels = gsap.utils.toArray<HTMLElement>(
            "[data-right-panel]",
            rightSlot
          );
          panels.forEach((panel) => {
            const article = panel.querySelector<HTMLElement>(
              "[data-panel-article]"
            );
            const bodyEl = panel.querySelector<HTMLElement>(".rpanel-body");
            if (!article) return;

            if (bodyEl) {
              bodyEl.style.fontSize = `${CONFIG.launchPanel.bodyPx}px`;
            }

            const panelAvailH = panel.clientHeight || safeHeight;
            if (article.scrollHeight > panelAvailH - 2 && bodyEl) {
              for (
                let fs = CONFIG.launchPanel.bodyPx - 0.5;
                fs >= CONFIG.launchPanel.bodyMinPx;
                fs -= 0.5
              ) {
                bodyEl.style.fontSize = `${fs}px`;
                if (article.scrollHeight <= panelAvailH - 2) break;
              }
            }

            if (
              runDevChecks &&
              process.env.NODE_ENV === "development" &&
              article.scrollHeight > panelAvailH + 4
            ) {
              console.warn(
                `[CompaniesChapters] Panel "${panel.dataset.rightPanel}" content (${article.scrollHeight}px) exceeds panel height (${panelAvailH}px).`
              );
            }
          });
        }
      };

      // Initial measurement + fit + masked line splits
      measureAndFitLayout(true);

      // Dev check: confirm stamps don't overlap text copy block inside any chapter card
      if (CONFIG.CONTENT_ENABLED && process.env.NODE_ENV === "development") {
        items.forEach((item) => {
          if (item.type !== "chapter") return;
          const card = rightSlot.querySelector<HTMLElement>(
            `[data-right-chapter="${item.year}"]`
          );
          if (!card) return;
          const copyBlock = card.querySelector<HTMLElement>(".rch-copy-block");
          const stampsRow = card.querySelector<HTMLElement>(".rch-stamps-row");
          if (!copyBlock || !stampsRow || stampsRow.dataset.hiddenByFit === "true")
            return;
          const stamps = gsap.utils.toArray<HTMLElement>(
            ".rch-stamp",
            stampsRow
          );
          const cRect = copyBlock.getBoundingClientRect();
          stamps.forEach((stEl, sIdx) => {
            const sRect = stEl.getBoundingClientRect();
            const hitX =
              sRect.left < cRect.right - 2 && sRect.right > cRect.left + 2;
            const hitY =
              sRect.top < cRect.bottom - 2 && sRect.bottom > cRect.top + 2;
            if (hitX && hitY) {
              console.warn(
                `[CompaniesChapters] Stamp #${sIdx + 1} overlaps text block in "${item.year}".`
              );
            }
          });
        });
      }

      // Initial pixel odometer state ("2011")
      gsap.set(odoStrips[0], { y: 0, force3D: true });
      gsap.set(odoStrips[1], { y: 0, force3D: true });
      gsap.set(odoStrips[2], {
        y: () => -initialTensDigit * cellHeightPx,
        force3D: true,
      });
      gsap.set(odoStrips[3], {
        y: () => -initialOnesDigit * cellHeightPx,
        force3D: true,
      });

      gsap.set(yearMove, {
        x: () => startX,
        yPercent: -50,
        scale: 1,
        transformOrigin: "left center",
        force3D: true,
      });

      // One-time entrance on viewport approach
      const labelEl = yearMove.querySelector<HTMLElement>(".open-year-label");
      const underlineEl =
        yearMove.querySelector<HTMLElement>(".open-year-underline");
      const pulseEl = innerStage.querySelector<HTMLElement>(".open-ring-pulse");

      gsap.set(enterDigits, { yPercent: 110, scale: 0.96, force3D: true });
      if (labelEl) gsap.set(labelEl, { opacity: 0, y: 12 });
      if (underlineEl) {
        gsap.set(underlineEl, {
          scaleX: 0,
          transformOrigin: "left center",
        });
      }
      if (pulseEl) {
        gsap.set(pulseEl, {
          scale: 0.6,
          opacity: 0,
          transformOrigin: "center center",
          force3D: true,
        });
      }

      const entranceTl = gsap.timeline({ paused: true });
      entranceTl
        .to(
          enterDigits,
          {
            yPercent: 0,
            scale: 1,
            duration: CONFIG.opening.entrance.digitDuration,
            stagger: CONFIG.opening.entrance.digitStagger,
            ease: CONFIG.opening.entrance.digitEase,
            force3D: true,
          },
          0
        )
        .to(
          underlineEl ?? {},
          {
            scaleX: 1,
            duration: CONFIG.opening.entrance.underlineDuration,
            ease: CONFIG.opening.entrance.underlineEase,
          },
          CONFIG.opening.entrance.underlineDelay
        );

      if (labelEl) {
        entranceTl.to(
          labelEl,
          { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
          0.1
        );
      }
      if (pulseEl) {
        entranceTl.fromTo(
          pulseEl,
          { scale: 0.6, opacity: 0.5 },
          {
            scale: 1.6,
            opacity: 0,
            duration: CONFIG.opening.entrance.pulseDuration,
            ease: "power2.out",
            force3D: true,
          },
          0.05
        );
      }

      ScrollTrigger.create({
        trigger: stage,
        start: "top 82%",
        once: true,
        onEnter: () => entranceTl.play(),
      });

      // Initialize right-column chapter cards & panels
      if (CONFIG.CONTENT_ENABLED) {
        items.forEach((item, mIdx) => {
          if (item.type === "chapter") {
            const card = rightSlot.querySelector<HTMLElement>(
              `[data-right-chapter="${item.year}"]`
            );
            if (!card) return;
            const rule = card.querySelector<HTMLElement>(".chapter-rule");
            const lines = chapterCopyLinesMap.get(item.year) ?? [];
            const extras = gsap.utils.toArray<HTMLElement>(
              ".rch-extra",
              card
            );
            const stamps = gsap.utils.toArray<HTMLElement>(".rch-stamp", card);
            gsap.set(card, { autoAlpha: 0 });
            if (rule) {
              gsap.set(rule, { scaleY: 0, transformOrigin: "top center" });
            }
            if (lines.length) gsap.set(lines, { yPercent: 115 });
            if (extras.length) gsap.set(extras, { y: 14, autoAlpha: 0 });
            stamps.forEach((stEl, sIdx) => {
              const startDrift =
                sIdx === 0
                  ? -CONFIG.chapter.stampDriftA * 0.5
                  : -CONFIG.chapter.stampDriftB * 0.5;
              gsap.set(stEl, {
                clipPath: "inset(100% 0 0 0)",
                y: startDrift,
                autoAlpha: 0,
                force3D: true,
              });
            });
          } else {
            const panel = rightSlot.querySelector<HTMLElement>(
              `[data-right-panel="${item.year}"]`
            );
            const circle = rightSlot.querySelector<HTMLElement>(
              `[data-right-launch-circle="${item.year}"]`
            );
            const prevType = items[mIdx - 1]?.type;
            const prevWasPanel =
              prevType === "launch" || prevType === "ecosystem";
            if (panel) {
              const headlineEl = panel.querySelector<HTMLElement>(
                ".rpanel-headline"
              );
              const metaItems = gsap.utils.toArray<HTMLElement>(
                ".rpanel-meta",
                panel
              );
              const gridItems = gsap.utils.toArray<HTMLElement>(
                ".rpanel-grid-item",
                panel
              );
              const stamp = panel.querySelector<HTMLElement>(".rlaunch-stamp");

              if (prevWasPanel) {
                gsap.set(panel, {
                  yPercent: 115,
                  clipPath: "circle(150% at 50% 50%)",
                  autoAlpha: 0,
                  force3D: true,
                });
              } else {
                gsap.set(panel, {
                  yPercent: 0,
                  clipPath: "circle(0% at 50% 50%)",
                  autoAlpha: 0,
                  force3D: true,
                });
              }
              if (headlineEl) gsap.set(headlineEl, { yPercent: 105, autoAlpha: 0 });
              if (metaItems.length) {
                gsap.set(metaItems, { y: 14, autoAlpha: 0 });
              }
              if (gridItems.length) {
                gsap.set(gridItems, { y: 14, autoAlpha: 0 });
              }
              if (stamp) {
                gsap.set(stamp, {
                  clipPath: "inset(100% 0 0 0)",
                  y: CONFIG.launchPanel.stampDriftPx,
                  autoAlpha: 0,
                  force3D: true,
                });
              }
            }
            if (circle) {
              gsap.set(circle, { scale: 0.7, autoAlpha: 0, force3D: true });
            }
          }
        });
      }

      if (CONFIG.ENABLE_RAIL && railFillRef.current) {
        gsap.set(railFillRef.current, {
          scaleX: 0,
          transformOrigin: "left center",
          force3D: true,
        });
      }

      // Build ONE scrubbed master timeline
      const tl = gsap.timeline({ defaults: { ease: "none" } });
      const moveLeftDurP = CONFIG.timing.moveLeftScrollVh / totalVh;
      const maxTickIdx = Math.max(1, items.length - 1);

      tl.addLabel("start", 0);

      // Segment A (0 -> 60vh): year slides from center to left 3vw
      tl.to(
        yearMove,
        {
          x: 0,
          scale: () => targetScale,
          duration: moveLeftDurP,
          ease: CONFIG.timing.moveEase,
          force3D: true,
        },
        0
      );

      const settledWindows: {
        startP: number;
        endP: number;
        year: number;
        itemIdx: number;
      }[] = [];
      const newLabelProgressMap = new Map<number, number>();
      let prevItem: TimelineItem | null = null;
      let activeItemIdx = 0;

      const animateChapterIn = (
        item: TimelineItem,
        inStart: number,
        inSpan: number,
        stepEndP: number
      ) => {
        const card = rightSlot.querySelector<HTMLElement>(
          `[data-right-chapter="${item.year}"]`
        );
        if (!card) return;
        const rule = card.querySelector<HTMLElement>(".chapter-rule");
        const lines = chapterCopyLinesMap.get(item.year) ?? [];
        const extras = gsap.utils.toArray<HTMLElement>(".rch-extra", card);
        const stamps = hiddenStampsChapters.has(item.year)
          ? []
          : gsap.utils.toArray<HTMLElement>(".rch-stamp", card);
        const lineStagger = Math.min(0.008, inSpan * CONFIG.chapter.swapStaggerSec);

        tl.set(card, { autoAlpha: 1 }, inStart);
        if (rule) {
          tl.to(
            rule,
            {
              scaleY: 1,
              duration: inSpan * 0.8,
              ease: "power3.out",
              immediateRender: false,
            },
            inStart
          );
        }
        if (lines.length) {
          tl.to(
            lines,
            {
              yPercent: 0,
              duration: inSpan,
              stagger: lineStagger,
              ease: "power3.out",
              immediateRender: false,
            },
            inStart
          );
        }
        if (extras.length) {
          tl.to(
            extras,
            {
              y: 0,
              autoAlpha: 1,
              duration: inSpan * 0.75,
              stagger: lineStagger,
              ease: "power3.out",
              immediateRender: false,
            },
            inStart + inSpan * 0.18
          );
        }
        stamps.forEach((stEl, stIdx) => {
          const endDrift =
            stIdx === 0
              ? CONFIG.chapter.stampDriftA * 0.5
              : CONFIG.chapter.stampDriftB * 0.5;
          tl.set(stEl, { autoAlpha: 1 }, inStart + inSpan * 0.1)
            .to(
              stEl,
              {
                clipPath: "inset(0% 0 0 0)",
                duration: inSpan * 0.85,
                ease: "power3.out",
                immediateRender: false,
              },
              inStart + inSpan * 0.1
            )
            .to(
              stEl,
              {
                y: endDrift,
                duration: Math.max(0.01, stepEndP - (inStart + inSpan * 0.1)),
                ease: "none",
                immediateRender: false,
                force3D: true,
              },
              inStart + inSpan * 0.1
            );
        });
      };

      const animateChapterOut = (
        item: TimelineItem,
        outStart: number,
        outDur: number
      ) => {
        const card = rightSlot.querySelector<HTMLElement>(
          `[data-right-chapter="${item.year}"]`
        );
        if (!card) return;
        const rule = card.querySelector<HTMLElement>(".chapter-rule");
        const lines = chapterCopyLinesMap.get(item.year) ?? [];
        const extras = gsap.utils.toArray<HTMLElement>(".rch-extra", card);
        const stamps = hiddenStampsChapters.has(item.year)
          ? []
          : gsap.utils.toArray<HTMLElement>(".rch-stamp", card);
        const lineStagger = Math.min(0.006, outDur * CONFIG.chapter.swapStaggerSec);

        if (rule) {
          tl.to(
            rule,
            {
              scaleY: 0,
              duration: outDur,
              ease: "power2.in",
              immediateRender: false,
            },
            outStart
          );
        }
        if (lines.length) {
          tl.to(
            lines,
            {
              yPercent: -115,
              duration: outDur,
              stagger: lineStagger,
              ease: "power2.in",
              immediateRender: false,
            },
            outStart
          );
        }
        if (extras.length) {
          tl.to(
            extras,
            {
              y: -14,
              autoAlpha: 0,
              duration: outDur * 0.85,
              ease: "power2.in",
              immediateRender: false,
            },
            outStart
          );
        }
        if (stamps.length) {
          tl.to(
            stamps,
            {
              clipPath: "inset(0 0 100% 0)",
              autoAlpha: 0,
              duration: outDur * 0.85,
              ease: "power2.in",
              immediateRender: false,
            },
            outStart
          );
        }
        tl.set(card, { autoAlpha: 0 }, outStart + outDur + 0.002);
      };

      const animatePanelIn = (
        item: TimelineItem,
        prevWasPanel: boolean,
        startP: number,
        durP: number,
        stepEndP: number
      ) => {
        const panel = rightSlot.querySelector<HTMLElement>(
          `[data-right-panel="${item.year}"]`
        );
        const circle = rightSlot.querySelector<HTMLElement>(
          `[data-right-launch-circle="${item.year}"]`
        );
        if (!panel) return;

        const headlineEl =
          panel.querySelector<HTMLElement>(".rpanel-headline");
        const metaItems = gsap.utils.toArray<HTMLElement>(
          ".rpanel-meta",
          panel
        );
        const gridItems = gsap.utils.toArray<HTMLElement>(
          ".rpanel-grid-item",
          panel
        );
        const stamp = panel.querySelector<HTMLElement>(".rlaunch-stamp");

        if (!prevWasPanel && circle) {
          tl.to(
            circle,
            {
              scale: 1,
              autoAlpha: 1,
              duration: durP * 0.14,
              ease: "power3.out",
              immediateRender: false,
              force3D: true,
            },
            startP + durP * 0.04
          )
            .set(panel, { autoAlpha: 1 }, startP + durP * 0.14)
            .to(
              panel,
              {
                clipPath: "circle(150% at 50% 50%)",
                duration: durP * (CONFIG.launchPanel.floodEndFrac - 0.14),
                ease: CONFIG.launchPanel.floodEase,
                immediateRender: false,
              },
              startP + durP * 0.14
            )
            .set(
              circle,
              { autoAlpha: 0 },
              startP + durP * (CONFIG.launchPanel.floodEndFrac * 0.88)
            );
        } else {
          // Consecutive colour panels: top-wave slides upward over the previous panel
          tl.set(panel, { autoAlpha: 1 }, startP).to(
            panel,
            {
              yPercent: 0,
              duration: durP * CONFIG.launchPanel.floodEndFrac,
              ease: CONFIG.launchPanel.floodEase,
              immediateRender: false,
              force3D: true,
            },
            startP
          );
          if (prevItem) {
            const prevPanel = rightSlot.querySelector<HTMLElement>(
              `[data-right-panel="${prevItem.year}"]`
            );
            if (prevPanel) {
              tl.set(
                prevPanel,
                { autoAlpha: 0 },
                startP + durP * (CONFIG.launchPanel.floodEndFrac + 0.01)
              );
            }
          }
        }

        const bodyInAt = startP + durP * 0.34;
        if (headlineEl) {
          tl.to(
            headlineEl,
            {
              yPercent: 0,
              autoAlpha: 1,
              duration: durP * 0.28,
              ease: "power3.out",
              immediateRender: false,
            },
            bodyInAt
          );
        }
        if (metaItems.length) {
          tl.to(
            metaItems,
            {
              y: 0,
              autoAlpha: 1,
              duration: durP * 0.26,
              stagger: durP * 0.03,
              ease: "power3.out",
              immediateRender: false,
            },
            bodyInAt + durP * 0.04
          );
        }
        if (gridItems.length) {
          tl.to(
            gridItems,
            {
              y: 0,
              autoAlpha: 1,
              duration: durP * 0.24,
              stagger: durP * 0.03,
              ease: "power3.out",
              immediateRender: false,
            },
            bodyInAt + durP * 0.1
          );
        }
        if (stamp) {
          tl.set(stamp, { autoAlpha: 1 }, bodyInAt + durP * 0.06)
            .to(
              stamp,
              {
                clipPath: "inset(0% 0 0 0)",
                duration: durP * 0.28,
                ease: "power3.out",
                immediateRender: false,
              },
              bodyInAt + durP * 0.06
            )
            .to(
              stamp,
              {
                y: -CONFIG.launchPanel.stampDriftPx,
                duration: Math.max(0.01, stepEndP - (bodyInAt + durP * 0.06)),
                ease: "none",
                immediateRender: false,
                force3D: true,
              },
              bodyInAt + durP * 0.06
            );
        }
      };

      const animatePanelOutDown = (
        item: TimelineItem,
        outStart: number,
        outDur: number
      ) => {
        const panel = rightSlot.querySelector<HTMLElement>(
          `[data-right-panel="${item.year}"]`
        );
        if (!panel) return;
        const bottomWave = panel.querySelector<HTMLElement>(
          ".rlaunch-wave-bottom"
        );
        if (bottomWave) {
          tl.set(bottomWave, { autoAlpha: 1 }, outStart);
        }
        tl.to(
          panel,
          {
            yPercent: 115,
            duration: outDur,
            ease: "power2.inOut",
            immediateRender: false,
            force3D: true,
          },
          outStart
        )
          .set(panel, { autoAlpha: 0 }, outStart + outDur + 0.002);
        if (bottomWave) {
          tl.set(bottomWave, { autoAlpha: 0 }, outStart + outDur + 0.002);
        }
      };

      steps.forEach((step, sIdx) => {
        const startP = step.startVh / totalVh;
        const endP = step.endVh / totalVh;
        const durP = endP - startP;

        if (sIdx === 0) {
          // 2011 opening item: enters immediately after center -> left move
          if (CONFIG.CONTENT_ENABLED && step.item) {
            animateChapterIn(
              step.item,
              startP,
              durP * 0.5,
              endP
            );
            prevItem = step.item;
            activeItemIdx = step.itemIndex;
          }
          const lblP = startP + durP * 0.72;
          tl.addLabel(`year-${step.year}`, lblP);
          newLabelProgressMap.set(step.itemIndex, lblP);
          settledWindows.push({
            startP: startP + durP * 0.45,
            endP,
            year: step.year,
            itemIdx: step.itemIndex,
          });
          return;
        }

        // Digit roll on tens & ones columns (pixel-measured)
        const rollFrac = step.isMilestone
          ? CONFIG.timing.milestoneRollFrac
          : CONFIG.timing.nonMilestoneRollFrac;
        const rollDurP = durP * rollFrac;
        const onesTargetIdx = initialOnesDigit + sIdx;
        const tensTargetDigit = Math.floor((step.year % 100) / 10);
        const prevTensDigit = Math.floor(((step.year - 1) % 100) / 10);

        if (odoStrips[3]) {
          tl.to(
            odoStrips[3],
            {
              y: () => -onesTargetIdx * cellHeightPx,
              duration: rollDurP,
              ease: CONFIG.timing.rollEase,
              immediateRender: false,
              force3D: true,
            },
            startP
          );
        }
        if (odoStrips[2] && tensTargetDigit !== prevTensDigit) {
          tl.to(
            odoStrips[2],
            {
              y: () => -tensTargetDigit * cellHeightPx,
              duration: rollDurP,
              ease: CONFIG.timing.rollEase,
              immediateRender: false,
              force3D: true,
            },
            startP
          );
        }

        if (step.isMilestone && step.item) {
          const currItem = step.item;
          const prevWasPanel =
            prevItem?.type === "launch" || prevItem?.type === "ecosystem";
          const currIsPanel =
            currItem.type === "launch" || currItem.type === "ecosystem";

          // Advance horizontal rail bar smoothly to this item's tick
          if (CONFIG.ENABLE_RAIL && railFillRef.current) {
            tl.to(
              railFillRef.current,
              {
                scaleX: step.itemIndex / maxTickIdx,
                duration: durP * 0.42,
                ease: "power2.out",
                immediateRender: false,
                force3D: true,
              },
              startP
            );
          }

          if (CONFIG.CONTENT_ENABLED) {
            // 1. Exit previous item unless two panels stack (consecutive panel slides over)
            if (prevItem) {
              if (prevItem.type === "chapter") {
                animateChapterOut(
                  prevItem,
                  startP,
                  durP * CONFIG.chapter.swapOutEndFrac
                );
              } else if (prevWasPanel && !currIsPanel) {
                animatePanelOutDown(prevItem, startP, durP * 0.36);
              }
            }

            // 2. Enter current item
            if (currItem.type === "chapter") {
              const inStart = startP + durP * CONFIG.chapter.swapInStartFrac;
              const inSpan =
                durP *
                (CONFIG.chapter.swapInEndFrac - CONFIG.chapter.swapInStartFrac);
              animateChapterIn(currItem, inStart, inSpan, endP);
            } else {
              animatePanelIn(currItem, prevWasPanel, startP, durP, endP);
            }
          }

          prevItem = currItem;
          activeItemIdx = step.itemIndex;
          const lblP = startP + durP * 0.85;
          tl.addLabel(`year-${step.year}`, lblP);
          newLabelProgressMap.set(step.itemIndex, lblP);
        }

        settledWindows.push({
          startP: startP + rollDurP,
          endP: sIdx === steps.length - 1 ? 1.0 : endP,
          year: step.year,
          itemIdx: step.isMilestone ? step.itemIndex : activeItemIdx,
        });
      });

      labelProgressMapRef.current = newLabelProgressMap;

      // Segment C: 20vh hold at 2026 ecosystem
      tl.set({}, {}, 1.0);
      tl.addLabel("end", 1.0);

      // Dev-only visible odometer cell assertion
      const assertVisibleOdometerYear = (expectedYear: number) => {
        if (process.env.NODE_ENV !== "development") return;
        const chars: string[] = [];
        for (let c = 0; c < 4; c++) {
          const strip = odoStrips[c];
          if (!strip) continue;
          const yPx = Number(gsap.getProperty(strip, "y")) || 0;
          const idx = Math.max(0, Math.round(-yPx / cellHeightPx));
          const cells = strip.querySelectorAll<HTMLElement>("[data-odo-cell]");
          const visible = cells[Math.min(idx, cells.length - 1)];
          chars.push(visible?.dataset.digit ?? "?");
        }
        const rendered = chars.join("");
        const expected = String(expectedYear);
        if (rendered !== expected) {
          console.warn(
            `[CompaniesChapters] Odometer mismatch: rendered "${rendered}", expected "${expected}".`
          );
        }
      };

      let lastAnnounced = firstYearNum;
      let lastRailIdx = 0;
      const syncSettled = (progress: number) => {
        for (let i = settledWindows.length - 1; i >= 0; i--) {
          const win = settledWindows[i];
          if (progress >= win.startP + 0.002 && progress <= win.endP + 0.0001) {
            if (lastAnnounced !== win.year) {
              lastAnnounced = win.year;
              setAnnouncedYear(String(win.year));
              assertVisibleOdometerYear(win.year);
            }
            if (lastRailIdx !== win.itemIdx && win.itemIdx >= 0) {
              lastRailIdx = win.itemIdx;
              setActiveRailIdx(win.itemIdx);
            }
            break;
          }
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
              snapTo: "labels",
              duration: CONFIG.snap.duration,
              delay: CONFIG.snap.delay,
              ease: CONFIG.snap.ease,
            }
          : undefined,
        onUpdate: (self) => syncSettled(self.progress),
      });
      pinStRef.current = st;

      // Clean exit into Footer (unchanged mechanic)
      const footerEl = document.querySelector("footer");
      const lastItem = items[items.length - 1];
      const lastPanel =
        CONFIG.CONTENT_ENABLED && lastItem
          ? rightSlot.querySelector<HTMLElement>(
              `[data-right-panel="${lastItem.year}"]`
            )
          : null;
      if (footerEl && lastPanel) {
        gsap.fromTo(
          lastPanel,
          { yPercent: 0 },
          {
            yPercent: -95,
            ease: "none",
            immediateRender: false,
            force3D: true,
            scrollTrigger: {
              trigger: footerEl,
              start: "top bottom",
              end: () =>
                `+=${window.innerHeight * (CONFIG.timing.exitReleaseVh / 100)}`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      const onRefreshInit = () => measureAndFitLayout(false);
      ScrollTrigger.addEventListener("refreshInit", onRefreshInit);

      let cancelled = false;
      let refreshTimer: number | null = null;
      const scheduleRefresh = () => {
        if (cancelled) return;
        if (refreshTimer !== null) window.clearTimeout(refreshTimer);
        refreshTimer = window.setTimeout(() => {
          if (!cancelled) ScrollTrigger.refresh();
        }, 120);
      };
      scheduleRefresh();
      window.addEventListener("load", scheduleRefresh);

      return () => {
        cancelled = true;
        if (refreshTimer !== null) window.clearTimeout(refreshTimer);
        window.removeEventListener("load", scheduleRefresh);
        ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
        pinStRef.current = null;
        entranceTl.kill();
      };
    });

    return () => {
      mm.revert();
    };
  }, [
    firstYearNum,
    firstYearStr,
    fontsLoaded,
    initialOnesDigit,
    initialTensDigit,
    isDesktop,
    items,
    lastYearNum,
    reducedMotion,
    steps,
    totalVh,
  ]);

  // Mobile (<1024px) Vertical Timeline once-only reveals + single digit roll on enter
  useEffect(() => {
    if (isDesktop || reducedMotion || !fontsLoaded) return;
    const root = mobileRootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

    mm.add("(max-width: 1023px)", () => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-mobile-card]", root);

      // Lock exact pixel height on mobile odometer strips before entrance
      const lockMobileOdometers = () => {
        cards.forEach((card) => {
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
                56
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

      cards.forEach((card) => {
        const inner = card.querySelector<HTMLElement>("[data-mobile-card-inner]");
        const stamps = gsap.utils.toArray<HTMLElement>("[data-mob-stamp]", card);
        const tensStrip = card.querySelector<HTMLElement>(
          '[data-mob-odo-col="2"]'
        );
        const onesStrip = card.querySelector<HTMLElement>(
          '[data-mob-odo-col="3"]'
        );

        const targetTens = Number(card.dataset.targetTens ?? "0");
        const targetOnes = Number(card.dataset.targetOnes ?? "0");
        const startTens = Math.max(0, targetTens - 1);
        const startOnes = Math.max(0, targetOnes - 1);
        const getH = () => Number(card.dataset.mobCellH || "56");

        if (inner) gsap.set(inner, { opacity: 0, y: CONFIG.mobile.revealYOffsetPx, force3D: true });
        if (stamps.length) {
          gsap.set(stamps, {
            clipPath: "inset(100% 0 0 0)",
            opacity: 0,
            force3D: true,
          });
        }
        if (tensStrip && startTens !== targetTens) {
          gsap.set(tensStrip, { y: () => -startTens * getH(), force3D: true });
        } else if (tensStrip) {
          gsap.set(tensStrip, { y: () => -targetTens * getH(), force3D: true });
        }
        if (onesStrip) {
          gsap.set(onesStrip, { y: () => -startOnes * getH(), force3D: true });
        }

        const tl = gsap.timeline({ paused: true });
        if (inner) {
          tl.to(
            inner,
            {
              opacity: 1,
              y: 0,
              duration: CONFIG.mobile.revealDuration,
              ease: CONFIG.mobile.revealEase,
              force3D: true,
            },
            0
          );
        }
        if (tensStrip) {
          tl.to(
            tensStrip,
            {
              y: () => -targetTens * getH(),
              duration: CONFIG.mobile.yearRollDuration,
              ease: CONFIG.mobile.revealEase,
              force3D: true,
            },
            0.06
          );
        }
        if (onesStrip) {
          tl.to(
            onesStrip,
            {
              y: () => -targetOnes * getH(),
              duration: CONFIG.mobile.yearRollDuration,
              ease: CONFIG.mobile.revealEase,
              force3D: true,
            },
            0.08
          );
        }
        if (stamps.length) {
          tl.to(
            stamps,
            {
              clipPath: "inset(0% 0 0 0)",
              opacity: 1,
              duration: CONFIG.mobile.revealDuration,
              stagger: 0.08,
              ease: CONFIG.mobile.revealEase,
              force3D: true,
            },
            0.16
          );
        }

        ScrollTrigger.create({
          trigger: card,
          start: "top 86%",
          once: true,
          onEnter: () => tl.play(),
        });
      });

      let refreshTimer: number | null = null;
      const onResize = () => {
        lockMobileOdometers();
        if (refreshTimer !== null) window.clearTimeout(refreshTimer);
        refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 140);
      };
      window.addEventListener("resize", onResize);

      return () => {
        if (refreshTimer !== null) window.clearTimeout(refreshTimer);
        window.removeEventListener("resize", onResize);
      };
    });

    return () => mm.revert();
  }, [fontsLoaded, isDesktop, reducedMotion]);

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
  // Mobile (<1024px): Vertical TIMELINE (no pin, continuous left rail + dots)
  // ============================================================================
  if (!isDesktop) {
    return (
      <div
        ref={mobileRootRef}
        className="lg:hidden mx-auto max-w-4xl px-6 sm:px-10 pt-8 pb-20"
      >
        <p className="mb-8 font-serif italic text-2xl text-[var(--color-navy)]">
          {openingLabel}
        </p>

        <div className="relative pl-8 sm:pl-10 space-y-12">
          {/* Continuous vertical timeline spine on left */}
          <div
            aria-hidden="true"
            className="absolute left-3 top-2 bottom-2 w-px"
            style={{ backgroundColor: theme.rail.track }}
          />

          {items.map((item, idx) => {
            const yrNum = parseFourDigitYear(item.year) ?? 2011;
            const tensDigit = Math.floor((yrNum % 100) / 10);
            const onesDigit = yrNum % 10;
            const comp =
              item.type === "launch" && item.companyKey
                ? companiesMap.get(item.companyKey)
                : undefined;

            return (
              <article
                key={`${item.year}-${idx}`}
                data-mobile-card
                data-target-tens={tensDigit}
                data-target-ones={onesDigit}
                className="relative"
              >
                {/* Node dot on the left spine */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[25px] sm:-left-[33px] top-4 h-3 w-3 rounded-full border-2"
                  style={{
                    backgroundColor:
                      item.type === "chapter"
                        ? theme.rail.activeDot
                        : comp?.flood.bg ?? theme.ecosystemPanel.bg,
                    borderColor: theme.rail.activeBorder,
                  }}
                />

                <div data-mobile-card-inner className="space-y-4">
                  {/* Giant 4-digit year on mobile (odometer strip unless reduced motion) */}
                  {reducedMotion ? (
                    <p
                      className="font-extrabold tracking-[-0.04em] leading-none"
                      style={{ fontSize: CONFIG.mobile.yearFontClamp }}
                    >
                      <span style={{ color: theme.prefixNavy }}>
                        {item.year.slice(0, 2)}
                      </span>
                      <span style={{ color: theme.highlightOrange }}>
                        {item.year.slice(2)}
                      </span>
                    </p>
                  ) : (
                    <div
                      aria-label={item.year}
                      className="inline-flex items-center font-extrabold tracking-[-0.04em] select-none"
                      style={{
                        fontSize: CONFIG.mobile.yearFontClamp,
                        lineHeight: 1,
                      }}
                    >
                      {[0, 1].map((cIdx) => (
                        <span
                          key={cIdx}
                          data-mob-odo-cell
                          className="inline-flex items-center leading-none"
                          style={{ color: theme.prefixNavy }}
                        >
                          {item.year[cIdx]}
                        </span>
                      ))}
                      <span
                        data-mob-col-wrap
                        className="relative overflow-hidden inline-block"
                        style={{ color: theme.highlightOrange }}
                      >
                        <span
                          data-mob-odo-col="2"
                          className="flex flex-col will-change-transform"
                        >
                          {DIGITS.map((d) => (
                            <span
                              key={d}
                              data-mob-odo-cell
                              className="flex items-center leading-none"
                            >
                              {d}
                            </span>
                          ))}
                        </span>
                      </span>
                      <span
                        data-mob-col-wrap
                        className="relative overflow-hidden inline-block"
                        style={{ color: theme.highlightOrange }}
                      >
                        <span
                          data-mob-odo-col="3"
                          className="flex flex-col will-change-transform"
                        >
                          {DIGITS.map((d) => (
                            <span
                              key={d}
                              data-mob-odo-cell
                              className="flex items-center leading-none"
                            >
                              {d}
                            </span>
                          ))}
                        </span>
                      </span>
                    </div>
                  )}

                  {/* Standard Chapter Card vs Launch Colour Card vs 2026 Ecosystem Card */}
                  {item.type === "chapter" && (
                    <div className="space-y-3">
                      <p className="font-serif italic text-xl text-[var(--color-navy)]">
                        {getDisplayDateLabel(item)}
                      </p>
                      <h4 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight leading-[0.98] text-[var(--color-navy)]">
                        {item.headline}
                      </h4>
                      <p className="text-base leading-[1.6] text-[var(--color-navy)]">
                        {item.body}
                      </p>

                      {item.stats && item.stats.length > 0 && (
                        <div className="flex flex-wrap gap-6 pt-1">
                          {item.stats.map((st, sIdx) => (
                            <div key={sIdx}>
                              <p
                                className="text-2xl font-extrabold leading-none"
                                style={{ color: theme.statAccent }}
                              >
                                {st.value}
                              </p>
                              <p className="mt-1 text-xs font-medium text-[var(--color-navy)]">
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
                              className="rounded-full px-3 py-1 text-xs font-semibold text-[var(--color-navy)]"
                              style={{ border: `1px solid ${theme.badgeBorder}` }}
                            >
                              {badge}
                            </span>
                          ))}
                        </div>
                      )}

                      {item.stamps && item.stamps.length > 0 && (
                        <div className="grid grid-cols-2 gap-3 pt-2">
                          {item.stamps.slice(0, 2).map((stamp, sIdx) => (
                            <figure key={sIdx} data-mob-stamp>
                              <div
                                className="relative aspect-[4/3] w-full overflow-hidden bg-white shadow-sm"
                                style={{
                                  border: `${CONFIG.chapter.stampBorderPx}px solid ${theme.borderAccents[stamp.borderAccent]}`,
                                  borderRadius: `${CONFIG.chapter.stampRadiusPx}px`,
                                }}
                              >
                                <Image
                                  src={stamp.src}
                                  alt={stamp.alt}
                                  fill
                                  sizes="(max-width: 1024px) 42vw"
                                  className="object-cover"
                                />
                              </div>
                              <figcaption className="mt-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-navy)]">
                                {stamp.caption}
                              </figcaption>
                            </figure>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {item.type === "launch" && comp && (
                    <div
                      className="rounded-[24px] p-6 space-y-4 shadow-sm"
                      style={{
                        backgroundColor: comp.flood.bg,
                        color: comp.flood.text,
                      }}
                    >
                      <p className="font-serif italic text-xl">
                        {getDisplayDateLabel(item)}
                      </p>
                      <h4 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight leading-[0.98]">
                        {item.headline}
                      </h4>
                      <p className="text-base leading-[1.6]">{item.body}</p>

                      {item.badges && item.badges.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {item.badges.map((badge) => (
                            <span
                              key={badge}
                              className="rounded-full border border-current/45 px-3 py-1 text-xs font-semibold"
                            >
                              {badge}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 items-center">
                        <div className="space-y-3">
                          <div
                            className="rounded-2xl p-4 shadow-sm"
                            style={{ backgroundColor: theme.cardSurface }}
                          >
                            <div className="relative h-10 w-full max-w-[190px]">
                              <Image
                                src={comp.logo}
                                alt={`${comp.name} logo`}
                                fill
                                sizes="190px"
                                className="object-contain object-left"
                              />
                            </div>
                          </div>
                          <a
                            href={comp.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
                          >
                            <span>{siteContent.companiesSection.visitLabel}</span>
                            <span aria-hidden="true">↗</span>
                          </a>
                        </div>

                        <div
                          data-mob-stamp
                          className="relative aspect-[4/3] w-full overflow-hidden bg-white shadow-sm"
                          style={{
                            border: `${CONFIG.launchPanel.stampBorderPx}px solid ${comp.flood.ring}`,
                            borderRadius: `${CONFIG.launchPanel.stampRadiusPx}px`,
                          }}
                        >
                          <Image
                            src={comp.image}
                            alt={comp.alt}
                            fill
                            sizes="(max-width: 1024px) 80vw"
                            className="object-cover"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {item.type === "ecosystem" && (
                    <div
                      className="rounded-[24px] p-6 space-y-5 shadow-md"
                      style={{
                        backgroundColor: theme.ecosystemPanel.bg,
                        color: theme.ecosystemPanel.text,
                      }}
                    >
                      <p className="font-serif italic text-xl">
                        {getDisplayDateLabel(item)}
                      </p>
                      <h4 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight leading-[0.98]">
                        {item.headline}
                      </h4>
                      <p className="text-base leading-[1.6]">{item.body}</p>

                      {item.stats && item.stats.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                          {item.stats.map((st, sIdx) => (
                            <div key={sIdx}>
                              <p
                                className="text-3xl font-extrabold leading-none"
                                style={{ color: theme.ecosystemPanel.accent }}
                              >
                                {st.value}
                              </p>
                              <p className="mt-1 text-xs leading-snug">
                                {st.label}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-3 pt-1">
                        {siteContent.companies.map((c) => (
                          <a
                            key={c.id}
                            href={c.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-xl p-3.5 flex items-center justify-center shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
                            style={{ backgroundColor: theme.cardSurface }}
                            aria-label={`${c.name} — ${siteContent.companiesSection.visitLabel}`}
                          >
                            <div className="relative h-9 w-full">
                              <Image
                                src={c.logo}
                                alt={`${c.name} logo`}
                                fill
                                sizes="160px"
                                className="object-contain"
                              />
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  // ============================================================================
  // Desktop Reduced Motion (>=1024px): All milestones visible immediately, no pin
  // ============================================================================
  if (reducedMotion) {
    return (
      <div className="space-y-12 pb-16">
        <div className="mx-auto max-w-7xl px-6 sm:px-10 pt-[8vh] pb-[4vh]">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-green)]">
              {siteContent.companiesSection.eyebrow}
            </p>
            <h2
              id="companies-heading"
              className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--color-navy)] leading-[1.05]"
            >
              {siteContent.companiesSection.title}
            </h2>
            <p className="text-base sm:text-lg text-[var(--color-navy-muted)] leading-relaxed">
              {siteContent.companiesSection.subtitle}
            </p>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-[3vw] space-y-10">
          {items.map((item, idx) => {
            const comp =
              item.type === "launch" && item.companyKey
                ? companiesMap.get(item.companyKey)
                : undefined;

            return (
              <div
                key={`${item.year}-${idx}`}
                className="grid grid-cols-12 gap-8 items-start border-b border-[var(--color-navy)]/10 pb-10"
              >
                <div className="col-span-4 space-y-2">
                  <p className="font-serif italic text-xl text-[var(--color-navy)]">
                    {getDisplayDateLabel(item)}
                  </p>
                  <p className="text-6xl xl:text-7xl font-extrabold tracking-[-0.04em] leading-none">
                    <span style={{ color: theme.prefixNavy }}>
                      {item.year.slice(0, 2)}
                    </span>
                    <span style={{ color: theme.highlightOrange }}>
                      {item.year.slice(2)}
                    </span>
                  </p>
                </div>

                <div className="col-span-8">
                  {item.type === "chapter" && (
                    <div className="space-y-4 border-l border-[var(--color-navy)]/20 pl-6">
                      <h3 className="text-3xl font-extrabold uppercase tracking-tight leading-[0.95] text-[var(--color-navy)]">
                        {item.headline}
                      </h3>
                      <p className="text-[17px] leading-[1.6] text-[var(--color-navy)] max-w-[46ch]">
                        {item.body}
                      </p>
                      {item.stats && item.stats.length > 0 && (
                        <div className="flex flex-wrap gap-8 pt-1">
                          {item.stats.map((st, sIdx) => (
                            <div key={sIdx}>
                              <p
                                className="text-2xl font-extrabold leading-none"
                                style={{ color: theme.statAccent }}
                              >
                                {st.value}
                              </p>
                              <p className="mt-1 text-xs font-medium text-[var(--color-navy)]">
                                {st.label}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                      {item.badges && item.badges.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {item.badges.map((badge) => (
                            <span
                              key={badge}
                              className="rounded-full px-3 py-1 text-xs font-semibold text-[var(--color-navy)]"
                              style={{ border: `1px solid ${theme.badgeBorder}` }}
                            >
                              {badge}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {item.type === "launch" && comp && (
                    <div
                      className="rounded-[24px] p-8 space-y-4"
                      style={{
                        backgroundColor: comp.flood.bg,
                        color: comp.flood.text,
                      }}
                    >
                      <h3 className="text-3xl font-extrabold uppercase tracking-tight leading-[0.95]">
                        {item.headline}
                      </h3>
                      <p className="text-base leading-[1.6] max-w-[48ch]">
                        {item.body}
                      </p>
                      <div className="flex items-center justify-between gap-6 pt-2">
                        <div className="flex items-center gap-4">
                          <div
                            className="rounded-2xl p-4"
                            style={{ backgroundColor: theme.cardSurface }}
                          >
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
                            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1F3A]"
                          >
                            <span>{siteContent.companiesSection.visitLabel}</span>
                            <span aria-hidden="true">↗</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  )}

                  {item.type === "ecosystem" && (
                    <div
                      className="rounded-[24px] p-8 space-y-5"
                      style={{
                        backgroundColor: theme.ecosystemPanel.bg,
                        color: theme.ecosystemPanel.text,
                      }}
                    >
                      <h3 className="text-3xl font-extrabold uppercase tracking-tight leading-[0.95]">
                        {item.headline}
                      </h3>
                      <p className="text-base leading-[1.6] max-w-[48ch]">
                        {item.body}
                      </p>
                      {item.stats && (
                        <div className="grid grid-cols-3 gap-6">
                          {item.stats.map((st, sIdx) => (
                            <div key={sIdx}>
                              <p
                                className="text-3xl font-extrabold leading-none"
                                style={{ color: theme.ecosystemPanel.accent }}
                              >
                                {st.value}
                              </p>
                              <p className="mt-1 text-xs">{st.label}</p>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-4">
                        {siteContent.companies.map((c) => (
                          <a
                            key={c.id}
                            href={c.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-xl p-4 flex items-center justify-center"
                            style={{ backgroundColor: theme.cardSurface }}
                          >
                            <div className="relative h-10 w-full max-w-[180px]">
                              <Image
                                src={c.logo}
                                alt={`${c.name} logo`}
                                fill
                                sizes="180px"
                                className="object-contain"
                              />
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ============================================================================
  // Desktop (>=1024px) Pinned Odometer + Right Chapters/Panels + Bottom Rail
  // ============================================================================
  const railBottomInset = CONFIG.ENABLE_RAIL
    ? CONFIG.rail.heightPx + CONFIG.rail.bottomGapPx
    : 20;

  return (
    <div>
      {/* Header block — layout and appearance unchanged */}
      <div
        className="mx-auto max-w-7xl px-6 sm:px-10 pt-[8vh]"
        style={{ paddingBottom: `${CONFIG.header.maxPaddingBottomVh}vh` }}
      >
        <div className="max-w-3xl space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-green)]">
            {siteContent.companiesSection.eyebrow}
          </p>
          <h2
            id="companies-heading"
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--color-navy)] leading-[1.05]"
          >
            {siteContent.companiesSection.title}
          </h2>
          <p className="text-base sm:text-lg text-[var(--color-navy-muted)] leading-relaxed">
            {siteContent.companiesSection.subtitle}
          </p>
        </div>
      </div>

      {/* Pinned stage: height = 100svh - navbar */}
      <div
        ref={stageRef}
        id="companies-chapters-stage"
        className="relative w-full overflow-hidden"
        style={{ height: `calc(100svh - ${CONFIG.navbarHeight}px)` }}
      >
        <div
          ref={innerStageRef}
          className="relative w-full h-full overflow-hidden"
        >
          {/* Live region announcing settled years for screen readers */}
          <div className="sr-only" aria-live="polite" aria-atomic="true">
            {announcedYear}
          </div>

          {/* Soft orange ring pulse behind opening 2011 year */}
          <div
            aria-hidden="true"
            className="open-ring-pulse pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[38vw] w-[38vw] max-h-[520px] max-w-[520px] rounded-full border-2 will-change-transform"
            style={{
              borderColor: theme.highlightOrange,
              opacity: 0,
            }}
          />

          {/* Main stage 12-column grid (bottom clears the horizontal rail cleanly) */}
          <div
            className="relative z-10 grid grid-cols-12 w-full px-[3vw]"
            style={{
              height: `calc(100% - ${railBottomInset}px)`,
            }}
          >
            <div
              ref={leftSlotRef}
              data-slot="chapter-year"
              className="col-start-1 col-span-6 h-full relative"
            />

            <div
              ref={rightSlotRef}
              data-slot="chapter-content"
              aria-hidden={!CONFIG.CONTENT_ENABLED || undefined}
              className="col-start-7 col-span-6 h-full relative overflow-hidden"
            >
              {CONFIG.CONTENT_ENABLED &&
                items.map((item, mIdx) => {
                  if (item.type === "chapter") {
                    return (
                      <article
                        key={`${item.year}-${mIdx}`}
                        data-right-chapter={item.year}
                        className="absolute inset-y-2 left-0 right-0 flex gap-5 pr-[1vw] overflow-hidden"
                        style={{ opacity: 0 }}
                      >
                        <div
                          className="chapter-rule w-px self-stretch will-change-transform"
                          style={{ backgroundColor: theme.chapterRule }}
                          aria-hidden="true"
                        />

                        <div className="rch-inner-stack flex-1 flex flex-col justify-center gap-3.5 min-w-0">
                          <div className="rch-copy-block space-y-2">
                            <div className="overflow-hidden">
                              <p
                                className="rch-date font-serif italic text-xl xl:text-2xl"
                                style={{ color: theme.chapterText }}
                              >
                                {getDisplayDateLabel(item)}
                              </p>
                            </div>

                            <h3
                              className="rch-headline font-extrabold uppercase tracking-tight"
                              style={{
                                fontSize: CONFIG.chapter.headlineClamp,
                                lineHeight: CONFIG.chapter.headlineLineHeight,
                                color: theme.chapterText,
                              }}
                            >
                              {item.headline}
                            </h3>

                            <p
                              className="rch-body leading-[1.6]"
                              style={{
                                fontSize: `${CONFIG.chapter.bodyPx}px`,
                                maxWidth: `${CONFIG.chapter.bodyMaxCh}ch`,
                                color: theme.chapterText,
                              }}
                            >
                              {item.body}
                            </p>
                          </div>

                          {item.stats && item.stats.length > 0 && (
                            <div className="rch-extra flex flex-wrap items-baseline gap-x-8 gap-y-2 pt-0.5">
                              {item.stats.map((st, sIdx) => (
                                <div key={sIdx} className="min-w-0">
                                  <p
                                    className="font-extrabold tracking-tight leading-none"
                                    style={{
                                      fontSize: CONFIG.chapter.statValuePx,
                                      color: theme.statAccent,
                                    }}
                                  >
                                    {st.value}
                                  </p>
                                  <p
                                    className="mt-1 text-xs xl:text-sm font-medium leading-snug"
                                    style={{ color: theme.chapterText }}
                                  >
                                    {st.label}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}

                          {item.badges && item.badges.length > 0 && (
                            <div className="rch-extra flex flex-wrap gap-2">
                              {item.badges.map((badge) => (
                                <span
                                  key={badge}
                                  className="rounded-full px-3 py-1 text-xs font-semibold leading-none"
                                  style={{
                                    border: `1px solid ${theme.badgeBorder}`,
                                    color: theme.chapterText,
                                  }}
                                >
                                  {badge}
                                </span>
                              ))}
                            </div>
                          )}

                          {item.stamps && item.stamps.length > 0 && (
                            <div className="rch-stamps-row flex items-start gap-4 pt-1">
                              {item.stamps.slice(0, 2).map((stamp, sIdx) => (
                                <figure
                                  key={sIdx}
                                  className="rch-stamp shrink-0 will-change-transform"
                                  style={{
                                    width: `${CONFIG.chapter.stampWidthVw}vw`,
                                  }}
                                >
                                  <div
                                    className="relative aspect-[4/3] w-full overflow-hidden shadow-sm"
                                    style={{
                                      backgroundColor: theme.cardSurface,
                                      border: `${CONFIG.chapter.stampBorderPx}px solid ${theme.borderAccents[stamp.borderAccent]}`,
                                      borderRadius: `${CONFIG.chapter.stampRadiusPx}px`,
                                    }}
                                  >
                                    <Image
                                      src={stamp.src}
                                      alt={stamp.alt}
                                      fill
                                      sizes="12vw"
                                      className="object-cover"
                                    />
                                  </div>
                                  <figcaption
                                    className="mt-1 text-[11px] font-semibold uppercase tracking-[0.09em] truncate"
                                    style={{ color: theme.chapterText }}
                                  >
                                    {stamp.caption}
                                  </figcaption>
                                </figure>
                              ))}
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  }

                  // Shared panel setup for Launch (2016, 2024, 2025) & Ecosystem (2026)
                  const comp =
                    item.type === "launch" && item.companyKey
                      ? companiesMap.get(item.companyKey)
                      : undefined;
                  if (item.type === "launch" && !comp) return null;

                  const prevType = items[mIdx - 1]?.type;
                  const nextType = items[mIdx + 1]?.type;
                  const prevWasPanel =
                    prevType === "launch" || prevType === "ecosystem";
                  const nextIsPanel =
                    nextType === "launch" || nextType === "ecosystem";

                  const panelColors =
                    item.type === "launch" && comp
                      ? comp.flood
                      : theme.ecosystemPanel;

                  return (
                    <div key={`${item.year}-${mIdx}`}>
                      {!prevWasPanel && (
                        <div
                          data-right-launch-circle={item.year}
                          aria-hidden="true"
                          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full font-extrabold text-sm tracking-wider shadow-md"
                          style={{
                            zIndex: 18 + mIdx,
                            width: `${CONFIG.launchPanel.circleSizePx}px`,
                            height: `${CONFIG.launchPanel.circleSizePx}px`,
                            backgroundColor: panelColors.bg,
                            color: panelColors.text,
                            border: `3px solid ${panelColors.ring}`,
                            opacity: 0,
                          }}
                        >
                          {item.year}
                        </div>
                      )}

                      <div
                        data-right-panel={item.year}
                        className="absolute inset-x-0 top-2 bottom-0"
                        style={
                          {
                            zIndex: 20 + mIdx,
                            backgroundColor: panelColors.bg,
                            color: panelColors.text,
                            borderRadius: `${CONFIG.launchPanel.radiusPx}px`,
                            opacity: 0,
                            "--panel-text": panelColors.text,
                          } as CSSProperties
                        }
                      >
                        {prevWasPanel && (
                          <RightWaveTopSvg fill={panelColors.bg} />
                        )}
                        {!nextIsPanel && (
                          <RightWaveBottomSvg fill={panelColors.bg} />
                        )}

                        {item.type === "launch" && comp && (
                          <article
                            data-panel-article
                            className="relative z-10 h-full w-full flex flex-col justify-between p-6 xl:p-7 overflow-hidden"
                            style={{ color: "var(--panel-text)" }}
                          >
                            {/* Top: date label + headline + body + optional badges */}
                            <div className="space-y-2.5">
                              <p className="rpanel-meta font-serif italic text-xl xl:text-2xl">
                                {getDisplayDateLabel(item)}
                              </p>

                              <div className="overflow-hidden">
                                <h3
                                  className="rpanel-headline font-extrabold uppercase tracking-[-0.025em] leading-[0.94] will-change-transform"
                                  style={{
                                    fontSize: CONFIG.launchPanel.headlineClamp,
                                  }}
                                >
                                  {item.headline}
                                </h3>
                              </div>

                              <p
                                className="rpanel-meta rpanel-body leading-[1.58] max-w-[46ch]"
                                style={{
                                  fontSize: `${CONFIG.launchPanel.bodyPx}px`,
                                }}
                              >
                                {item.body}
                              </p>

                              {item.badges && item.badges.length > 0 && (
                                <div className="rpanel-meta flex flex-wrap gap-2 pt-1">
                                  {item.badges.map((badge) => (
                                    <span
                                      key={badge}
                                      className="rounded-full border border-current/45 px-3 py-1 text-xs font-semibold leading-none"
                                    >
                                      {badge}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Bottom row: white rounded LOGO card + Visit website button + company photo stamp */}
                            <div className="flex items-end justify-between gap-5 pt-3">
                              <div className="rpanel-meta space-y-3">
                                <div
                                  className="rounded-2xl p-4 xl:p-5 shadow-md"
                                  style={{ backgroundColor: theme.cardSurface }}
                                >
                                  <div
                                    className="relative h-12 w-[200px]"
                                    style={{
                                      maxWidth: `${CONFIG.launchPanel.logoMaxWidthPx}px`,
                                    }}
                                  >
                                    <Image
                                      src={comp.logo}
                                      alt={`${comp.name} logo`}
                                      fill
                                      sizes="220px"
                                      className="object-contain object-left"
                                    />
                                  </div>
                                </div>

                                <a
                                  href={comp.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
                                >
                                  <span>
                                    {siteContent.companiesSection.visitLabel}
                                  </span>
                                  <span aria-hidden="true">↗</span>
                                </a>
                              </div>

                              <div
                                className="rlaunch-stamp relative shrink-0 overflow-hidden shadow-md will-change-transform"
                                style={{
                                  width: `${CONFIG.launchPanel.stampWidthVw}vw`,
                                  aspectRatio: "4 / 3",
                                  backgroundColor: theme.cardSurface,
                                  border: `${CONFIG.launchPanel.stampBorderPx}px solid ${comp.flood.ring}`,
                                  borderRadius: `${CONFIG.launchPanel.stampRadiusPx}px`,
                                }}
                              >
                                <Image
                                  src={comp.image}
                                  alt={comp.alt}
                                  fill
                                  sizes="12vw"
                                  className="object-cover"
                                />
                              </div>
                            </div>
                          </article>
                        )}

                        {item.type === "ecosystem" && (
                          <article
                            data-panel-article
                            className="relative z-10 h-full w-full flex flex-col justify-between p-6 xl:p-7 overflow-hidden"
                            style={{ color: "var(--panel-text)" }}
                          >
                            {/* Top: date label + headline + body */}
                            <div className="space-y-2">
                              <p className="rpanel-meta font-serif italic text-xl xl:text-2xl">
                                {getDisplayDateLabel(item)}
                              </p>

                              <div className="overflow-hidden">
                                <h3
                                  className="rpanel-headline font-extrabold uppercase tracking-[-0.025em] leading-[0.94] will-change-transform"
                                  style={{
                                    fontSize: CONFIG.launchPanel.headlineClamp,
                                  }}
                                >
                                  {item.headline}
                                </h3>
                              </div>

                              <p
                                className="rpanel-meta rpanel-body leading-[1.55] max-w-[48ch]"
                                style={{
                                  fontSize: `${CONFIG.launchPanel.bodyPx}px`,
                                }}
                              >
                                {item.body}
                              </p>
                            </div>

                            {/* Middle: three large stats in a row */}
                            {item.stats && item.stats.length > 0 && (
                              <div className="rpanel-meta grid grid-cols-3 gap-4 py-1">
                                {item.stats.map((st, sIdx) => (
                                  <div key={sIdx} className="min-w-0">
                                    <p
                                      className="font-extrabold tracking-tight leading-none"
                                      style={{
                                        fontSize:
                                          CONFIG.launchPanel.ecosystemStatClamp,
                                        color: theme.ecosystemPanel.accent,
                                      }}
                                    >
                                      {st.value}
                                    </p>
                                    <p className="mt-1.5 text-xs xl:text-sm leading-snug">
                                      {st.label}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Bottom: 2x2 grid of white rounded logo cards for ALL FOUR companies */}
                            <div className="space-y-2">
                              <p className="rpanel-meta text-[11px] font-bold uppercase tracking-[0.16em]">
                                {siteContent.timeline.ecosystemLabel}
                              </p>
                              <div className="grid grid-cols-2 gap-3">
                                {siteContent.companies.map((c) => (
                                  <a
                                    key={c.id}
                                    href={c.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`${c.name} — ${siteContent.companiesSection.visitLabel}`}
                                    className="rpanel-grid-item group rounded-2xl p-3.5 xl:p-4 flex items-center justify-between gap-2 shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
                                    style={{
                                      backgroundColor: theme.cardSurface,
                                      color: theme.prefixNavy,
                                    }}
                                  >
                                    <div className="relative h-9 xl:h-10 w-full max-w-[165px]">
                                      <Image
                                        src={c.logo}
                                        alt={`${c.name} logo`}
                                        fill
                                        sizes="170px"
                                        className="object-contain object-left"
                                      />
                                    </div>
                                    <span
                                      aria-hidden="true"
                                      className="text-xs font-bold shrink-0 opacity-60 group-hover:opacity-100"
                                    >
                                      ↗
                                    </span>
                                  </a>
                                ))}
                              </div>
                            </div>
                          </article>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Left: Giant Highlighted Year Odometer (pixel-height strips, line-height: 1) */}
          <div
            ref={yearMoveRef}
            className="absolute z-20 will-change-transform"
            style={{
              left: `${CONFIG.opening.leftPaddingVw}vw`,
              top: CONFIG.ENABLE_RAIL
                ? `calc((100% - ${railBottomInset}px) / 2)`
                : "50%",
            }}
          >
            <div className="overflow-hidden mb-3">
              <p
                className="open-year-label font-serif italic text-2xl xl:text-3xl will-change-transform"
                style={{ color: theme.prefixNavy }}
              >
                {openingLabel}
              </p>
            </div>

            <div
              ref={yearDigitsRef}
              aria-hidden="true"
              className="inline-flex items-center select-none font-extrabold"
              style={{
                lineHeight: 1,
                letterSpacing: "-0.04em",
                marginBlock: CONFIG.opening.trimMarginBlockEm,
              }}
            >
              {/* Col 0 & Col 1 ("20"): static single-digit navy columns */}
              {[0, 1].map((colIdx) => {
                const digitChar = firstYearStr[colIdx] ?? "0";
                return (
                  <div
                    key={colIdx}
                    data-open-col-wrap={colIdx}
                    className="relative overflow-hidden"
                    style={{ color: theme.prefixNavy }}
                  >
                    <div className="open-odo-enter will-change-transform">
                      <div
                        data-open-odo-col={colIdx}
                        className="flex flex-col will-change-transform"
                      >
                        <span
                          data-digit={digitChar}
                          data-odo-cell
                          className="flex items-center justify-center leading-none"
                        >
                          {digitChar}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Col 2 (tens): repeated 0-9 strip in orange */}
              <div
                data-open-col-wrap={2}
                className="relative overflow-hidden"
                style={{ color: theme.highlightOrange }}
              >
                <div className="open-odo-enter will-change-transform">
                  <div
                    data-open-odo-col={2}
                    className="flex flex-col will-change-transform"
                  >
                    {tensStripDigits.map((digitChar, idx) => (
                      <span
                        key={idx}
                        data-digit={digitChar}
                        data-odo-cell
                        className="flex items-center justify-center leading-none"
                      >
                        {digitChar}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Col 3 (ones): continuous repeated 0-9 strip in orange */}
              <div
                data-open-col-wrap={3}
                className="relative overflow-hidden"
                style={{ color: theme.highlightOrange }}
              >
                <div className="open-odo-enter will-change-transform">
                  <div
                    data-open-odo-col={3}
                    className="flex flex-col will-change-transform"
                  >
                    {onesStripDigits.map((digitChar, idx) => (
                      <span
                        key={idx}
                        data-digit={digitChar}
                        data-odo-cell
                        className="flex items-center justify-center leading-none"
                      >
                        {digitChar}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Thin orange underline below digits */}
            <div
              aria-hidden="true"
              className="open-year-underline mt-4 h-[3px] w-full will-change-transform"
              style={{
                backgroundColor: theme.highlightOrange,
              }}
            />
          </div>

          {/* Horizontal Timeline Rail (14 ticks, 56px tall, clickable scroll navigation) */}
          {CONFIG.ENABLE_RAIL && (
            <nav
              aria-label={siteContent.companiesSection.title}
              className="absolute inset-x-0 bottom-0 z-30 flex items-center"
              style={{
                height: `${CONFIG.rail.heightPx}px`,
                paddingInline: `${CONFIG.rail.sidePaddingVw}vw`,
              }}
            >
              <div className="relative w-full h-full flex flex-col justify-center">
                {/* Base horizontal line & scrubbed progress fill */}
                <div className="relative w-full h-[2px]">
                  <div
                    className="absolute inset-0"
                    style={{ backgroundColor: theme.rail.track }}
                  />
                  <div
                    ref={railFillRef}
                    className="absolute inset-0 origin-left will-change-transform"
                    style={{ backgroundColor: theme.rail.fill }}
                  />
                </div>

                {/* 14 clickable year ticks */}
                <div className="relative w-full flex items-start justify-between -mt-[6px]">
                  {items.map((item, idx) => {
                    const isActive = idx === activeRailIdx;
                    const tickLabel = getRailTickLabel(item);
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
                              ? theme.rail.activeDot
                              : theme.rail.inactiveDot,
                            border: `2px solid ${
                              isActive
                                ? theme.rail.activeBorder
                                : theme.rail.inactiveBorder
                            }`,
                            transform: isActive ? "scale(1.25)" : "scale(1)",
                          }}
                        />
                        <span
                          className="leading-none whitespace-nowrap transition-colors duration-200"
                          style={{
                            fontSize: `${CONFIG.rail.labelPx}px`,
                            fontWeight: isActive ? 700 : 500,
                            color: isActive
                              ? theme.rail.activeLabel
                              : theme.rail.inactiveLabel,
                          }}
                        >
                          {tickLabel}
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

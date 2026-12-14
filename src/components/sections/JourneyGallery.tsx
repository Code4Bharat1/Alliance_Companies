"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { siteContent, type JourneyItem } from "@/data/content";
import {
  leadershipData,
  splitDesignationIntoTwoLines,
  splitNameIntoTwoLines,
} from "@/data/leadership";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { SignatureStroke } from "@/components/ui/SignatureStroke";

export const BASE_PIN_VH = 350;
export const FINAL_HOLD_EXTRA_VH = 100;
export const PIN_LENGTH = `+=${BASE_PIN_VH + FINAL_HOLD_EXTRA_VH}%`;
export const JOURNEY_TIMELINE_SCALE =
  BASE_PIN_VH / (BASE_PIN_VH + FINAL_HOLD_EXTRA_VH);
export const P_HORIZONTAL_END = 1.0;

interface CanvasKeyframe {
  p: number;
  x: number;
  y: number;
}

interface CanvasSlotConfig {
  slot: "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I" | "J" | "K" | "L";
  itemIndex: number;
  x: number;
  y: number;
  w: number;
  aspectW: number;
  aspectH: number;
  muted: boolean;
  accentBar: boolean;
  decorative?: boolean;
}

// Horizontal/2D pan across all 12 year slots (2011–2026) completes at p = 1.0, followed by static hold before Companies enters
const RAW_KEYFRAMES: readonly CanvasKeyframe[] = [
  { p: 0.0, x: 15.0, y: 14.0 },
  { p: 0.12, x: 0.0, y: 0.0 },
  { p: 0.23, x: -19.6, y: -9.5 },
  { p: 0.33, x: -24.0, y: -9.5 }, // Slot C (2015) dwell start
  { p: 0.4, x: -24.0, y: -9.5 }, // Slot C (2015) dwell end
  { p: 0.56, x: -72.0, y: -11.0 },
  { p: 0.72, x: -120.0, y: -13.0 },
  { p: 0.9, x: -185.0, y: -18.5 }, // Slots K & L (2024–2026) dwell start
  { p: P_HORIZONTAL_END, x: -185.0, y: -18.5 }, // Slots K & L dwell end
];

const RAW_SLOTS: readonly CanvasSlotConfig[] = [
  {
    slot: "A",
    itemIndex: 0,
    x: 39.3,
    y: 14.3,
    w: 12.8,
    aspectW: 141,
    aspectH: 175,
    muted: false,
    accentBar: false,
  },
  {
    slot: "B",
    itemIndex: 1,
    x: 46.2,
    y: 36.5,
    w: 13.9,
    aspectW: 153,
    aspectH: 150,
    muted: true,
    accentBar: false,
  },
  {
    slot: "C",
    itemIndex: 2,
    x: 68.2,
    y: 26.2,
    w: 31.1,
    aspectW: 342,
    aspectH: 311,
    muted: false,
    accentBar: false,
  },
  {
    slot: "D",
    itemIndex: 3,
    x: 112.0,
    y: 9.0,
    w: 14.5,
    aspectW: 3,
    aspectH: 4,
    muted: false,
    accentBar: false,
  },
  {
    slot: "E",
    itemIndex: 4,
    x: 115.0,
    y: 34.0,
    w: 14.5,
    aspectW: 160,
    aspectH: 145,
    muted: false,
    accentBar: false,
  },
  {
    slot: "F",
    itemIndex: 5,
    x: 138.0,
    y: 15.0,
    w: 15.1,
    aspectW: 166,
    aspectH: 150,
    muted: false,
    accentBar: false,
  },
  {
    slot: "G",
    itemIndex: 6,
    x: 161.5,
    y: 38.0,
    w: 10.6,
    aspectW: 112,
    aspectH: 138,
    muted: false,
    accentBar: true,
  },
  {
    slot: "H",
    itemIndex: 7,
    x: 179.0,
    y: 16.5,
    w: 13.0,
    aspectW: 1,
    aspectH: 1,
    muted: true,
    accentBar: true,
  },
  {
    slot: "I",
    itemIndex: 8,
    x: 199.5,
    y: 35.0,
    w: 15.0,
    aspectW: 165,
    aspectH: 145,
    muted: false,
    accentBar: false,
  },
  {
    slot: "J",
    itemIndex: 9,
    x: 222.5,
    y: 15.5,
    w: 13.0,
    aspectW: 1,
    aspectH: 1,
    muted: true,
    accentBar: true,
  },
  {
    slot: "K",
    itemIndex: 10,
    x: 243.5,
    y: 8.0,
    w: 22.5,
    aspectW: 3,
    aspectH: 4,
    muted: false,
    accentBar: false,
  },
  {
    slot: "L",
    itemIndex: 11,
    x: 282.0,
    y: 22.0,
    w: 19.0,
    aspectW: 4,
    aspectH: 3,
    muted: false,
    accentBar: true,
  },
];

const CONFIG = {
  X_SCALE: 0.78,
  Y_SCALE: 0.35,
  Y_OFFSET: 3,
  V_UNITS: 48,
  NAVBAR_HEIGHT: 64,
  SAFE_TOP_OFFSET_PX: 20,
  SAFE_BOTTOM_OFFSET_PX: 24,
  PIN_LENGTH,
  P_HORIZONTAL_END,
  minSlotGapU: 1.5,
  sampleStepP: 0.01,
  shrinkStep: 0.92,
  maxLargeShrinkRatio: 0.75,
  enterThresholdVw: 92,
  wipeDuration: 0.6,
  wipeLineStagger: 0.1,
  panelReveal: {
    wipeDuration: 0.7,
    wipeStagger: 0.08,
    accentDelay: 0.35,
    accentDuration: 0.55,
  },
  t1NormalFade: { start: 0.37, end: 0.43 },
  t1EmphasisFade: { start: 0.435, end: 0.56 },
  get keyframes(): readonly CanvasKeyframe[] {
    return RAW_KEYFRAMES.map((kf) => ({
      p: kf.p,
      x: kf.x * this.X_SCALE,
      y: kf.y * this.Y_SCALE + this.Y_OFFSET,
    }));
  },
  get slots(): readonly CanvasSlotConfig[] {
    return RAW_SLOTS.map((slot) => ({
      ...slot,
      x: slot.x * this.X_SCALE,
    }));
  },
  textSlots: {
    heading: { x: -6 * 0.78, y: -2.5, w: 32, h: 16 },
    t1: { x: 68.2 * 0.78, y: 13.5, w: 15.9, h: 6.5, fontSizeU: 1.4 },
    t2: { x: 243.5 * 0.78, y: 40.5, w: 27.7, h: 4.8 },
  },
  label: {
    offsetAboveU: 1.4,
    headroomU: 2.2,
    accentExtraU: 1.2,
    fontSizeU: 0.65,
    accentBarW: 2.7,
    accentBarH: 0.5,
  },
} as const;

const MOBILE_SIZE_CONFIG: Record<
  JourneyItem["size"],
  { span: string; aspect: string }
> = {
  sm: { span: "md:col-span-4", aspect: "aspect-[4/5]" },
  md: { span: "md:col-span-5", aspect: "aspect-[4/3]" },
  lg: { span: "md:col-span-6", aspect: "aspect-[16/11]" },
};

const SIGNATURE_COLORS = [
  "var(--color-orange)",
  "var(--color-blue)",
  "var(--color-green)",
];

const MOBILE_TIMELINE_ACCENTS = [
  {
    color: "var(--color-orange)",
    pillBg: "linear-gradient(135deg, #FF9E00 0%, #F28C28 100%)",
    pillShadow: "0 4px 14px -3px rgba(242, 140, 40, 0.48)",
    dotHalo: "rgba(242, 140, 40, 0.22)",
  },
  {
    color: "var(--color-blue)",
    pillBg: "linear-gradient(135deg, #2D8CFF 0%, #1E6FD9 100%)",
    pillShadow: "0 4px 14px -3px rgba(30, 111, 217, 0.44)",
    dotHalo: "rgba(30, 111, 217, 0.22)",
  },
  {
    color: "var(--color-green)",
    pillBg: "linear-gradient(135deg, #409C35 0%, #2D8A4E 100%)",
    pillShadow: "0 4px 14px -3px rgba(59, 165, 93, 0.44)",
    dotHalo: "rgba(59, 165, 93, 0.22)",
  },
] as const;

interface JourneyFinalStatSpec {
  value: number;
  suffix: string;
  useCommas: boolean;
  label: string;
  accent: string;
}

const JOURNEY_FINAL_STATS: readonly JourneyFinalStatSpec[] = [
  {
    value: 15,
    suffix: "",
    useCommas: false,
    label: "years of journey",
    accent: "#FFC76A",
  },
  {
    value: 4,
    suffix: "",
    useCommas: false,
    label: "verticals",
    accent: "#BFF0C9",
  },
  {
    value: 23000,
    suffix: "+",
    useCommas: true,
    label: "Smart Board installations",
    accent: "#FFC76A",
  },
  {
    value: 2213,
    suffix: "",
    useCommas: true,
    label: "schools",
    accent: "#BFF0C9",
  },
  {
    value: 5,
    suffix: "",
    useCommas: false,
    label: "states",
    accent: "#FFC76A",
  },
  {
    value: 6,
    suffix: "",
    useCommas: false,
    label: "countries",
    accent: "#BFF0C9",
  },
] as const;

function LeadershipMembershipRow({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      className={`flex flex-wrap items-center justify-start gap-3 sm:gap-3.5 ${className}`}
    >
      <span className="shrink-0 font-[family-name:var(--font-logo)] font-bold text-[#0C0C0E] text-[15px] sm:text-base lg:text-[clamp(14px,1.15vw,19px)]">
        {leadershipData.membershipPrefix}
      </span>
      <span className="inline-flex flex-wrap items-center gap-3 sm:gap-3.5">
        {leadershipData.membershipLogos.map((logo) => (
          <span
            key={logo.alt}
            className="inline-flex items-center justify-center rounded-[7px] bg-white px-2 py-1 border border-[var(--color-border)]/60 shadow-[0_1px_3px_rgba(11,31,58,0.06)]"
          >
            <Image
              src={logo.src}
              alt={logo.alt}
              width={logo.width}
              height={logo.height}
              className="h-[clamp(26px,2.4vw,36px)] w-auto object-contain select-none"
            />
          </span>
        ))}
      </span>
    </div>
  );
}

function formatJourneyStat(
  val: number,
  useCommas: boolean,
  suffix: string
): string {
  const rounded = Math.round(val);
  const numText = useCommas
    ? rounded.toLocaleString("en-US")
    : String(rounded);
  return `${numText}${suffix}`;
}

function FinalStatsBar({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div
      className="w-full rounded-none shadow-[0_-8px_24px_rgba(21,101,168,0.18)] pt-4 pb-[calc(24px+env(safe-area-inset-bottom))] px-4 md:py-7 md:px-[clamp(16px,4vw,64px)]"
      style={{
        background:
          "linear-gradient(90deg, var(--stats-blue-start) 0%, var(--stats-blue-end) 100%)",
      }}
    >
      <div className="mx-auto w-full grid grid-cols-2 min-[600px]:grid-cols-3 lg:grid-cols-6 gap-0 lg:divide-x lg:divide-white/35">
        {JOURNEY_FINAL_STATS.map((stat, idx) => {
          const isLeftColMobile = idx % 2 === 0;
          const isLastRowMobile = idx >= 4;
          const isLastColTablet = idx % 3 === 2;
          const isLastRowTablet = idx >= 3;

          const cellBorderClasses = [
            "py-3.5 px-2 lg:py-0",
            isLeftColMobile
              ? "border-r border-white/20"
              : "border-r-0",
            isLastRowMobile
              ? "border-b-0"
              : "border-b border-white/20",
            isLastColTablet
              ? "min-[600px]:border-r-0"
              : "min-[600px]:border-r min-[600px]:border-white/25",
            isLastRowTablet
              ? "min-[600px]:border-b-0"
              : "min-[600px]:border-b min-[600px]:border-white/25",
            "lg:border-r-0 lg:border-b-0",
          ].join(" ");

          return (
            <div
              key={stat.label}
              className={`min-w-0 flex flex-col items-center justify-center text-center ${cellBorderClasses}`}
            >
              <p
                data-journey-stat-idx={idx}
                className="font-sans font-bold tracking-tight leading-[1.05] text-[clamp(26px,7.5vw,38px)] min-[600px]:text-[clamp(28px,4vw,42px)] lg:text-[clamp(28px,3.1vw,54px)]"
                style={{ color: "#FFFFFF" }}
              >
                {reducedMotion
                  ? formatJourneyStat(stat.value, stat.useCommas, stat.suffix)
                  : "0"}
              </p>
              <p
                className="mt-1.5 font-medium text-[clamp(11px,3vw,13px)] md:text-[clamp(12px,1vw,17px)] leading-snug max-w-[18ch] md:max-w-none"
                style={{ color: "rgba(255, 255, 255, 0.92)" }}
              >
                {stat.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface StatsBarControllerOptions {
  barEl: HTMLElement;
  reducedMotion: boolean;
  entranceTrigger: {
    trigger: HTMLElement;
    start: ScrollTrigger.Vars["start"];
  };
  activeTrigger: {
    trigger: HTMLElement;
    start: ScrollTrigger.Vars["start"];
    end: ScrollTrigger.Vars["end"];
  };
}

function attachStatsBarController({
  barEl,
  reducedMotion,
  entranceTrigger,
  activeTrigger,
}: StatsBarControllerOptions): () => void {
  const statNumEls = gsap.utils.toArray<HTMLElement>(
    "[data-journey-stat-idx]",
    barEl
  );

  if (reducedMotion) {
    gsap.set(barEl, { y: 0, opacity: 1 });
    statNumEls.forEach((el, idx) => {
      const spec = JOURNEY_FINAL_STATS[idx];
      if (!spec) return;
      gsap.set(el, { color: "#FFFFFF" });
      el.textContent = formatJourneyStat(
        spec.value,
        spec.useCommas,
        spec.suffix
      );
    });
    return () => {};
  }

  gsap.set(barEl, { y: 40, opacity: 0, force3D: true });
  statNumEls.forEach((el) => {
    gsap.set(el, { color: "#FFFFFF" });
    el.textContent = "0";
  });

  const enterTl = gsap.timeline({ paused: true });
  enterTl.fromTo(
    barEl,
    { y: 40, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 0.65,
      ease: "power2.out",
      force3D: true,
      clearProps: "transform",
    },
    0
  );

  statNumEls.forEach((el, idx) => {
    const spec = JOURNEY_FINAL_STATS[idx];
    if (!spec) return;
    const counter = { v: 0 };
    enterTl.to(
      counter,
      {
        v: spec.value,
        duration: 1.2,
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = formatJourneyStat(
            counter.v,
            spec.useCommas,
            spec.suffix
          );
        },
      },
      idx * 0.05
    );
  });

  const entranceSt = ScrollTrigger.create({
    trigger: entranceTrigger.trigger,
    start: entranceTrigger.start,
    once: true,
    invalidateOnRefresh: true,
    onEnter: () => enterTl.play(),
    onRefresh: (self) => {
      if (self.progress > 0 || self.isActive) enterTl.play();
    },
  });

  let isInView = false;
  let resetCall: gsap.core.Tween | null = null;

  const resetToWhite = () => {
    resetCall = null;
    statNumEls.forEach((el, idx) => {
      gsap.to(el, {
        color: "#FFFFFF",
        duration: 0.5,
        delay: idx * 0.04,
        ease: "power2.out",
        overwrite: "auto",
      });
    });
  };

  const handleScrollEnd = () => {
    if (resetCall) {
      resetCall.kill();
      resetCall = null;
    }
    resetToWhite();
  };

  const activeSt = ScrollTrigger.create({
    trigger: activeTrigger.trigger,
    start: activeTrigger.start,
    end: activeTrigger.end,
    invalidateOnRefresh: true,
    onToggle: (self) => {
      isInView = self.isActive;
      if (!self.isActive) {
        handleScrollEnd();
      }
    },
    onUpdate: (self) => {
      if (!isInView && !self.isActive) return;
      const velocity = Math.abs(self.getVelocity());
      if (velocity < 8) return;

      const strength = gsap.utils.clamp(0, 1, velocity / 1500);
      statNumEls.forEach((el, idx) => {
        const spec = JOURNEY_FINAL_STATS[idx];
        if (!spec) return;
        const mixedColor = gsap.utils.interpolate(
          "#FFFFFF",
          spec.accent,
          strength
        );
        gsap.to(el, {
          color: mixedColor,
          duration: 0.25 + idx * 0.045,
          ease: "power1.out",
          overwrite: "auto",
        });
      });

      if (resetCall) {
        resetCall.kill();
      }
      resetCall = gsap.delayedCall(0.25, resetToWhite);
    },
  });

  ScrollTrigger.addEventListener("scrollEnd", handleScrollEnd);

  return () => {
    ScrollTrigger.removeEventListener("scrollEnd", handleScrollEnd);
    if (resetCall) {
      resetCall.kill();
      resetCall = null;
    }
    entranceSt.kill();
    activeSt.kill();
    enterTl.kill();
  };
}

function computeUnit(stageHeight: number): number {
  const vwUnit = window.innerWidth / 100;
  const vhUnit =
    Math.max(320, stageHeight - CONFIG.NAVBAR_HEIGHT) / CONFIG.V_UNITS;
  return Math.min(vwUnit, vhUnit);
}

function interpolateCanvasAtP(
  p: number,
  keyframes: readonly CanvasKeyframe[]
): { x: number; y: number } {
  if (p <= keyframes[0].p) {
    return { x: keyframes[0].x, y: keyframes[0].y };
  }
  const last = keyframes[keyframes.length - 1];
  if (p >= last.p) {
    return { x: last.x, y: last.y };
  }
  for (let i = 1; i < keyframes.length; i++) {
    const prev = keyframes[i - 1];
    const curr = keyframes[i];
    if (p <= curr.p) {
      const span = curr.p - prev.p;
      const t = span === 0 ? 0 : (p - prev.p) / span;
      return {
        x: prev.x + (curr.x - prev.x) * t,
        y: prev.y + (curr.y - prev.y) * t,
      };
    }
  }
  return { x: last.x, y: last.y };
}

function computeEnterP(
  slotX: number,
  keyframes: readonly CanvasKeyframe[],
  thresholdVw: number,
  unitPx: number
): number {
  const thresholdU = (thresholdVw / 100) * (window.innerWidth / unitPx);
  const targetCanvasX = thresholdU - slotX;
  if (keyframes[0].x <= targetCanvasX) return 0;

  for (let i = 1; i < keyframes.length; i++) {
    const prev = keyframes[i - 1];
    const curr = keyframes[i];
    if (curr.x <= targetCanvasX) {
      const span = curr.x - prev.x;
      if (span === 0) return curr.p;
      const ratio = (targetCanvasX - prev.x) / span;
      return prev.p + ratio * (curr.p - prev.p);
    }
  }
  return keyframes[keyframes.length - 1].p;
}

interface FittedItemLayout {
  key: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  initialW: number;
  aspectRatioHOverW: number;
  headroomU: number;
  minY: number;
  maxY: number;
  canvasYmin: number;
  canvasYmax: number;
  isLarge: boolean;
}

function computeFittedLayouts(
  stageHeight: number,
  unitPx: number,
  keyframes: readonly CanvasKeyframe[]
): {
  items: Map<string, FittedItemLayout>;
  safeTopU: number;
  safeBottomU: number;
  maxOldBottomU: number;
} {
  const safeTopU = CONFIG.SAFE_TOP_OFFSET_PX / unitPx;
  const clipHeight = Math.max(200, stageHeight - CONFIG.NAVBAR_HEIGHT);
  const safeBottomU = (clipHeight - CONFIG.SAFE_BOTTOM_OFFSET_PX) / unitPx;

  const viewportW = window.innerWidth;
  const leftMarginPx = viewportW * 0.02;
  const rightMarginPx = viewportW * 0.98;

  const maxStep = Math.round(CONFIG.P_HORIZONTAL_END / CONFIG.sampleStepP);
  const samples: Array<{ p: number; x: number; y: number }> = [];
  for (let step = 0; step <= maxStep; step++) {
    const p = step * CONFIG.sampleStepP;
    const pos = interpolateCanvasAtP(p, keyframes);
    samples.push({ p, x: pos.x, y: pos.y });
  }

  const fitItem = (
    key: string,
    name: string,
    x: number,
    initialY: number,
    initialW: number,
    aspectRatioHOverW: number,
    headroomU: number,
    isLarge: boolean
  ): FittedItemLayout => {
    let w = initialW;
    let h = initialW * aspectRatioHOverW;
    let y = initialY;
    const minAllowedW = isLarge
      ? initialW * CONFIG.maxLargeShrinkRatio
      : initialW * 0.55;

    const getRange = (widthU: number, heightU: number) => {
      let canvasYmin = Infinity;
      let canvasYmax = -Infinity;
      let hasVisible = false;

      for (const s of samples) {
        const leftPx = (x + s.x) * unitPx;
        const rightPx = leftPx + widthU * unitPx;
        if (leftPx >= leftMarginPx && rightPx <= rightMarginPx) {
          hasVisible = true;
          if (s.y < canvasYmin) canvasYmin = s.y;
          if (s.y > canvasYmax) canvasYmax = s.y;
        }
      }

      if (!hasVisible) {
        let bestDist = Infinity;
        let bestY = samples[0].y;
        for (const s of samples) {
          const centerPx = (x + widthU / 2 + s.x) * unitPx;
          const dist = Math.abs(centerPx - viewportW / 2);
          if (dist < bestDist) {
            bestDist = dist;
            bestY = s.y;
          }
        }
        canvasYmin = bestY;
        canvasYmax = bestY;
      }

      const minY = safeTopU + headroomU - canvasYmin;
      const maxY = safeBottomU - heightU - canvasYmax;
      return { minY, maxY, canvasYmin, canvasYmax };
    };

    let range = getRange(w, h);
    while (range.minY > range.maxY && w * CONFIG.shrinkStep >= minAllowedW) {
      w *= CONFIG.shrinkStep;
      h = w * aspectRatioHOverW;
      range = getRange(w, h);
    }

    if (range.minY <= range.maxY) {
      y = Math.min(Math.max(y, range.minY), range.maxY);
    } else {
      y = (range.minY + range.maxY) / 2;
    }

    return {
      key,
      name,
      x,
      y,
      w,
      h,
      initialW,
      aspectRatioHOverW,
      headroomU,
      minY: range.minY,
      maxY: range.maxY,
      canvasYmin: range.canvasYmin,
      canvasYmax: range.canvasYmax,
      isLarge,
    };
  };

  const list: FittedItemLayout[] = [];

  list.push(
    fitItem(
      "heading",
      "HEADING",
      CONFIG.textSlots.heading.x,
      CONFIG.textSlots.heading.y,
      CONFIG.textSlots.heading.w,
      CONFIG.textSlots.heading.h / CONFIG.textSlots.heading.w,
      0,
      false
    )
  );

  CONFIG.slots.forEach((slot) => {
    const headroomU = slot.decorative
      ? 0
      : CONFIG.label.headroomU + (slot.accentBar ? CONFIG.label.accentExtraU : 0);
    const isLarge = slot.slot === "C" || slot.slot === "K";
    list.push(
      fitItem(
        `slot-${slot.slot}`,
        `Slot ${slot.slot}`,
        slot.x,
        slot.y,
        slot.w,
        slot.aspectH / slot.aspectW,
        headroomU,
        isLarge
      )
    );
  });

  list.push(
    fitItem(
      "t1",
      "T1",
      CONFIG.textSlots.t1.x,
      CONFIG.textSlots.t1.y,
      CONFIG.textSlots.t1.w,
      CONFIG.textSlots.t1.h / CONFIG.textSlots.t1.w,
      0,
      false
    )
  );

  list.push(
    fitItem(
      "t2",
      "T2",
      CONFIG.textSlots.t2.x,
      CONFIG.textSlots.t2.y,
      CONFIG.textSlots.t2.w,
      CONFIG.textSlots.t2.h / CONFIG.textSlots.t2.w,
      0,
      false
    )
  );

  const gap = CONFIG.minSlotGapU;
  for (let pass = 0; pass < 8; pass++) {
    let changed = false;
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];

        const aTop = a.y - a.headroomU;
        const bTop = b.y - b.headroomU;
        const overlapX = a.x < b.x + b.w + gap && a.x + a.w + gap > b.x;
        const overlapY = aTop < b.y + b.h + gap && a.y + a.h + gap > bTop;

        if (overlapX && overlapY) {
          const upper = aTop <= bTop ? a : b;
          const lower = aTop <= bTop ? b : a;
          const neededLowerY = upper.y + upper.h + gap + lower.headroomU;
          if (neededLowerY <= lower.maxY) {
            lower.y = neededLowerY;
            changed = true;
          } else {
            const neededUpperY = lower.y - lower.headroomU - gap - upper.h;
            if (neededUpperY >= upper.minY) {
              upper.y = neededUpperY;
              changed = true;
            } else {
              const target = upper.h >= lower.h ? upper : lower;
              const minW = target.isLarge
                ? target.initialW * CONFIG.maxLargeShrinkRatio
                : target.initialW * 0.65;
              if (target.w * CONFIG.shrinkStep >= minW) {
                target.w *= CONFIG.shrinkStep;
                target.h = target.w * target.aspectRatioHOverW;
                target.maxY = safeBottomU - target.h - target.canvasYmax;
                if (target === upper) {
                  const nextUpperY = Math.max(
                    upper.minY,
                    lower.y - lower.headroomU - gap - upper.h
                  );
                  upper.y = Math.min(nextUpperY, upper.maxY);
                } else {
                  lower.y = Math.min(
                    Math.max(
                      lower.minY,
                      upper.y + upper.h + gap + lower.headroomU
                    ),
                    lower.maxY
                  );
                }
                changed = true;
              }
            }
          }
        }
      }
    }
    if (!changed) break;
  }

  let maxOldBottomU = 0;
  list.forEach((item) => {
    const b = item.y + item.h;
    if (b > maxOldBottomU) maxOldBottomU = b;
  });

  const map = new Map<string, FittedItemLayout>();
  list.forEach((item) => map.set(item.key, item));
  return { items: map, safeTopU, safeBottomU, maxOldBottomU };
}

function splitWords(text: string): string[] {
  return text.trim().split(/\s+/);
}

function normalizeToken(word: string): string {
  return word.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function JourneyGallery() {
  const desktopSectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const clipBoxRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const panelGroupRef = useRef<HTMLDivElement | null>(null);
  const mobileStackRef = useRef<HTMLDivElement | null>(null);
  const mobileFinalRef = useRef<HTMLDivElement | null>(null);
  const phoneTimelineFinalRef = useRef<HTMLDivElement | null>(null);
  const desktopStatsBarRef = useRef<HTMLDivElement | null>(null);
  const tabletStatsBarRef = useRef<HTMLDivElement | null>(null);
  const phoneStatsBarRef = useRef<HTMLDivElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const section = desktopSectionRef.current;
    const stage = stageRef.current;
    const clipBox = clipBoxRef.current;
    const canvas = canvasRef.current;
    const panelGroup = panelGroupRef.current;
    if (!section || !stage || !clipBox || !canvas || !panelGroup) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const keyframes = CONFIG.keyframes;
      const lastHorizKf = keyframes[keyframes.length - 1];
      const scaledSlotsList = CONFIG.slots;
      let rightmostSlotEdgeU = scaledSlotsList.reduce(
        (maxEdge, s) => Math.max(maxEdge, s.x + s.w),
        0
      );
      const RIGHT_EDGE_MARGIN_U = 4;

      const getEndCanvasXU = (unitPx: number) => {
        const viewportWidthU = window.innerWidth / unitPx;
        const idealEndX = viewportWidthU - RIGHT_EDGE_MARGIN_U - rightmostSlotEdgeU;
        const prevKfX = keyframes[keyframes.length - 3]?.x ?? -43.29;
        return Math.min(prevKfX, Math.max(lastHorizKf.x, idealEndX));
      };

      const getResolvedKeyframes = (
        unitPx: number
      ): readonly CanvasKeyframe[] => {
        const clampedEndX = getEndCanvasXU(unitPx);
        return keyframes.map((kf, idx) =>
          idx >= keyframes.length - 2 ? { ...kf, x: clampedEndX } : kf
        );
      };

      let currentUnitPx = computeUnit(stage.clientHeight || window.innerHeight);

      const applyFittedLayout = (logWarnings: boolean) => {
        const stageHeight = stage.clientHeight || window.innerHeight;
        const clipHeight = clipBox.clientHeight || stageHeight - CONFIG.NAVBAR_HEIGHT;
        currentUnitPx = computeUnit(stageHeight);
        section.style.setProperty("--u", `${currentUnitPx}px`);

        const { items, safeTopU, safeBottomU } = computeFittedLayouts(
          stageHeight,
          currentUnitPx,
          keyframes
        );

        let fittedRightEdge = 0;
        items.forEach((layout, key) => {
          if (key.startsWith("slot-")) {
            fittedRightEdge = Math.max(fittedRightEdge, layout.x + layout.w);
          }
          const el = canvas.querySelector<HTMLElement>(
            `[data-fit-key="${key}"]`
          );
          if (!el) return;
          el.style.top = `calc(${layout.y} * var(--u))`;
          el.style.width = `calc(${layout.w} * var(--u))`;
        });
        if (fittedRightEdge > 0) {
          rightmostSlotEdgeU = fittedRightEdge;
        }

        const clampedEndX = getEndCanvasXU(currentUnitPx);

        canvas.style.minWidth = `${Math.max(210 * currentUnitPx, -clampedEndX * currentUnitPx + window.innerWidth)}px`;
        canvas.style.minHeight = `${clipHeight}px`;

        if (logWarnings && process.env.NODE_ENV === "development") {
          items.forEach((item) => {
            const topEdge = item.y - item.headroomU + item.canvasYmin;
            const bottomEdge = item.y + item.h + item.canvasYmax;
            if (topEdge < safeTopU - 0.05 || bottomEdge > safeBottomU + 0.05) {
              console.warn(
                `[JourneyGallery] "${item.name}" violates safe vertical band (${topEdge.toFixed(2)}u..${bottomEdge.toFixed(2)}u vs ${safeTopU.toFixed(2)}u..${safeBottomU.toFixed(2)}u).`
              );
            }
          });
        }

        return currentUnitPx;
      };

      const u = () => currentUnitPx;

      applyFittedLayout(true);

      gsap.set(canvas, {
        x: () => keyframes[0].x * u(),
        y: () => keyframes[0].y * u(),
        force3D: true,
      });

      // Scrubbed canvas timeline:
      // 0.00 -> 1.00: horizontal/2D pan to slot H + quote T2 dwell
      const tl = gsap.timeline({
        defaults: { ease: "none" },
      });

      for (let i = 1; i < keyframes.length; i++) {
        const prev = keyframes[i - 1];
        const curr = keyframes[i];
        const dur = curr.p - prev.p;
        const getKfX = (idx: number) =>
          (idx >= keyframes.length - 2 ? getEndCanvasXU(u()) : keyframes[idx].x) *
          u();

        if (i === 1) {
          tl.fromTo(
            canvas,
            {
              x: () => getKfX(i - 1),
              y: () => prev.y * u(),
            },
            {
              x: () => getKfX(i),
              y: () => curr.y * u(),
              duration: dur,
              ease: "none",
              force3D: true,
            },
            prev.p
          );
        } else {
          tl.to(
            canvas,
            {
              x: () => getKfX(i),
              y: () => curr.y * u(),
              duration: dur,
              ease: "none",
              immediateRender: false,
              force3D: true,
            },
            prev.p
          );
        }
      }

      // Quote T1 word opacity fades synchronized to pan progress
      const t1NormalWords = canvas.querySelectorAll<HTMLElement>(
        ".t1-word-normal"
      );
      const t1EmphasisWords = canvas.querySelectorAll<HTMLElement>(
        ".t1-word-emphasis"
      );

      if (t1NormalWords.length) {
        tl.fromTo(
          t1NormalWords,
          { opacity: 1 },
          {
            opacity: 0,
            ease: "none",
            duration: CONFIG.t1NormalFade.end - CONFIG.t1NormalFade.start,
          },
          CONFIG.t1NormalFade.start
        );
      }

      if (t1EmphasisWords.length) {
        tl.fromTo(
          t1EmphasisWords,
          { opacity: 1 },
          {
            opacity: 0,
            ease: "none",
            duration: CONFIG.t1EmphasisFade.end - CONFIG.t1EmphasisFade.start,
          },
          CONFIG.t1EmphasisFade.start
        );
      }

      tl.set({}, {}, 1.0);

      // Wrap 250vh sequence inside masterTl + append 100vh static hold at full opacity before Companies enters
      tl.duration(JOURNEY_TIMELINE_SCALE);
      const masterTl = gsap.timeline({ defaults: { ease: "none" } });
      masterTl.add(tl, 0);
      masterTl.set({}, {}, 1.0);

      // Leadership section entrance (left-to-right & right-to-left converge) + exit (left/right split & scale out)
      const splitLeftTargets = gsap.utils.toArray<HTMLElement>(
        ".final-split-left",
        panelGroup
      );
      const splitRightTargets = gsap.utils.toArray<HTMLElement>(
        ".final-split-right",
        panelGroup
      );
      const exitPhotoLeft = panelGroup.querySelector<HTMLElement>(
        ".final-exit-photo-left"
      );
      const exitTextLeft = panelGroup.querySelector<HTMLElement>(
        ".final-exit-text-left"
      );
      const exitTextRight = panelGroup.querySelector<HTMLElement>(
        ".final-exit-text-right"
      );

      if (splitLeftTargets.length) {
        gsap.fromTo(
          splitLeftTargets,
          {
            x: () => -(window.innerWidth * 0.24),
            opacity: 0,
            force3D: true,
          },
          {
            x: 0,
            opacity: 1,
            ease: "power2.out",
            force3D: true,
            scrollTrigger: {
              trigger: panelGroup,
              start: "top 95%",
              end: "top 15%",
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      if (splitRightTargets.length) {
        gsap.fromTo(
          splitRightTargets,
          {
            x: () => window.innerWidth * 0.24,
            opacity: 0,
            force3D: true,
          },
          {
            x: 0,
            opacity: 1,
            ease: "power2.out",
            force3D: true,
            scrollTrigger: {
              trigger: panelGroup,
              start: "top 95%",
              end: "top 15%",
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      const exitLeftGroup = [exitPhotoLeft, exitTextLeft].filter(
        Boolean
      ) as HTMLElement[];
      if (exitLeftGroup.length) {
        gsap.set(exitLeftGroup, {
          x: 0,
          scale: 1,
          opacity: 1,
          transformOrigin: "left center",
          force3D: true,
        });
        gsap.to(exitLeftGroup, {
          x: () => -(window.innerWidth * 0.16),
          scale: 0.82,
          opacity: 0.15,
          ease: "power2.inOut",
          immediateRender: false,
          force3D: true,
          scrollTrigger: {
            trigger: panelGroup,
            start: "bottom 92%",
            end: "bottom 12%",
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
      }

      if (exitTextRight) {
        gsap.set(exitTextRight, {
          x: 0,
          scale: 1,
          opacity: 1,
          transformOrigin: "right center",
          force3D: true,
        });
        gsap.to(exitTextRight, {
          x: () => window.innerWidth * 0.16,
          scale: 0.82,
          opacity: 0.15,
          ease: "power2.inOut",
          immediateRender: false,
          force3D: true,
          scrollTrigger: {
            trigger: panelGroup,
            start: "bottom 92%",
            end: "bottom 12%",
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
      }

      // Time-based reveal timeline for cover-mask wipe & italic orange accent
      const finalWipeMasks = gsap.utils.toArray<HTMLElement>(
        ".final-cover-mask",
        panelGroup
      );
      const finalAccentWords = gsap.utils.toArray<HTMLElement>(
        ".final-accent-word",
        panelGroup
      );

      gsap.set(finalWipeMasks, {
        clipPath: "inset(0 0% 0 0)",
        autoAlpha: 1,
      });
      if (finalAccentWords.length) {
        gsap.set(finalAccentWords, {
          clipPath: "inset(0 100% 0 0)",
          autoAlpha: 0,
        });
      }

      const { panelReveal } = CONFIG;
      const panelTextTl = gsap.timeline({ paused: true });

      if (finalWipeMasks.length) {
        const maskStagger =
          finalWipeMasks.length > 1 ? panelReveal.wipeStagger : 0;
        const wipeTotal =
          panelReveal.wipeDuration +
          Math.max(0, finalWipeMasks.length - 1) * maskStagger;

        panelTextTl.fromTo(
          finalWipeMasks,
          { clipPath: "inset(0 0% 0 0)", autoAlpha: 1 },
          {
            clipPath: "inset(0 0% 0 100%)",
            duration: panelReveal.wipeDuration,
            stagger: maskStagger,
            ease: "power3.out",
          },
          0.08
        );
        panelTextTl.set(finalWipeMasks, { autoAlpha: 0 }, 0.08 + wipeTotal);
      }

      if (finalAccentWords.length) {
        panelTextTl.fromTo(
          finalAccentWords,
          { clipPath: "inset(0 100% 0 0)", autoAlpha: 0 },
          {
            clipPath: "inset(0 0% 0 0)",
            autoAlpha: 1,
            duration: panelReveal.accentDuration,
            stagger: 0.08,
            ease: "power3.out",
          },
          panelReveal.accentDelay
        );
      }

      const panelEnterSt = ScrollTrigger.create({
        trigger: panelGroup,
        start: "top 75%",
        once: true,
        invalidateOnRefresh: true,
        onEnter: () => panelTextTl.play(),
        onRefresh: (self) => {
          if (self.progress > 0 || self.isActive) panelTextTl.play();
        },
      });

      // Time-based highlighter-wipe reveals for canvas labels & T2
      type WipeController = {
        slotX: number;
        enterP: number;
        active: boolean;
        timeline: gsap.core.Timeline;
      };

      const wipes: WipeController[] = [];
      const wipeNodes = gsap.utils.toArray<HTMLElement>(
        "[data-wipe-x]",
        canvas
      );

      wipeNodes.forEach((node) => {
        const slotX = Number(node.dataset.wipeX ?? "0");
        const enterP = computeEnterP(
          slotX,
          getResolvedKeyframes(u()),
          CONFIG.enterThresholdVw,
          u()
        );

        const lines = gsap.utils.toArray<HTMLElement>(".wipe-line", node);
        const accentBar = node.querySelector<HTMLElement>(".slot-accent-bar");

        const wipeTl = gsap.timeline({ paused: true });

        if (accentBar) {
          gsap.set(accentBar, { scaleX: 0, transformOrigin: "left center" });
          wipeTl.to(
            accentBar,
            {
              scaleX: 1,
              duration: 0.35,
              ease: "power3.out",
            },
            0
          );
        }

        lines.forEach((line, lineIdx) => {
          const textEl = line.querySelector<HTMLElement>(".wipe-text");
          const barEl = line.querySelector<HTMLElement>(".wipe-bar");
          const offset = lineIdx * CONFIG.wipeLineStagger;
          const growDur = CONFIG.wipeDuration * 0.42;
          const exitDur = CONFIG.wipeDuration * 0.58;

          if (textEl) {
            gsap.set(textEl, { clipPath: "inset(0 100% 0 0)" });
          }
          if (barEl) {
            gsap.set(barEl, {
              scaleX: 0,
              autoAlpha: 0,
              transformOrigin: "left center",
            });
            wipeTl
              .set(barEl, { autoAlpha: 1 }, offset)
              .to(
                barEl,
                {
                  scaleX: 1,
                  duration: growDur,
                  ease: "power3.out",
                },
                offset
              )
              .set(
                barEl,
                { transformOrigin: "right center" },
                offset + growDur
              )
              .to(
                barEl,
                {
                  scaleX: 0,
                  duration: exitDur,
                  ease: "power3.inOut",
                },
                offset + growDur
              )
              .set(barEl, { autoAlpha: 0 }, offset + growDur + exitDur);
          }
          if (textEl) {
            wipeTl.to(
              textEl,
              {
                clipPath: "inset(0 0% 0 0)",
                duration: growDur,
                ease: "power3.out",
              },
              offset + growDur * 0.35
            );
          }
        });

        wipes.push({ slotX, enterP, active: false, timeline: wipeTl });
      });

      const syncProgress = (progress: number, isSectionInView: boolean) => {
        wipes.forEach((w) => {
          const shouldBeActive =
            w.enterP === 0 ? isSectionInView : progress >= w.enterP;
          if (shouldBeActive && !w.active) {
            w.active = true;
            w.timeline.play();
          } else if (!shouldBeActive && w.active) {
            w.active = false;
            w.timeline.reverse();
          }
        });
      };

      const onRefreshInit = () => {
        applyFittedLayout(false);
        const resolvedKfs = getResolvedKeyframes(u());
        wipes.forEach((w) => {
          w.enterP = computeEnterP(
            w.slotX,
            resolvedKfs,
            CONFIG.enterThresholdVw,
            u()
          );
        });
      };

      ScrollTrigger.addEventListener("refreshInit", onRefreshInit);

      const scaledProgress = (rawP: number) =>
        Math.min(1, rawP / JOURNEY_TIMELINE_SCALE);

      ScrollTrigger.create({
        id: "journey-pin",
        trigger: stage,
        start: "top top",
        end: CONFIG.PIN_LENGTH,
        pin: true,
        pinSpacing: true,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        animation: masterTl,
        onEnter: (self) => syncProgress(scaledProgress(self.progress), true),
        onEnterBack: (self) => syncProgress(scaledProgress(self.progress), true),
        onLeaveBack: () => syncProgress(0, false),
        onUpdate: (self) =>
          syncProgress(scaledProgress(self.progress), self.isActive),
      });

      // Separate, independent ScrollTrigger + timeline for Desktop Stats Bar (inside Overview above Our Journey)
      const desktopStatsBar = desktopStatsBarRef.current;
      const cleanupDesktopStats = desktopStatsBar
        ? attachStatsBarController({
            barEl: desktopStatsBar,
            reducedMotion,
            entranceTrigger: {
              trigger: panelGroup,
              start: "top 82%",
            },
            activeTrigger: {
              trigger: panelGroup,
              start: "top bottom",
              end: "bottom top",
            },
          })
        : null;

      return () => {
        ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
        panelEnterSt.kill();
        panelTextTl.kill();
        cleanupDesktopStats?.();
      };
    });

    // TABLET (768px–1023px): unchanged vertical card reveals + highlighter wipes + Final Panel wipe
    mm.add("(min-width: 768px) and (max-width: 1023px)", () => {
      const mobileStack = mobileStackRef.current;
      if (!mobileStack) return;

      const introItems = gsap.utils.toArray<HTMLElement>(
        ".mobile-journey-intro",
        mobileStack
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

      const cards = gsap.utils.toArray<HTMLElement>(
        ".mobile-journey-card",
        mobileStack
      );

      cards.forEach((card) => {
        const parallaxEl = card.querySelector<HTMLElement>(
          ".mobile-card-parallax"
        );
        const quoteEl = card.querySelector<HTMLElement>(".mobile-card-quote");
        const textEl = card.querySelector<HTMLElement>(".mobile-wipe-text");
        const barEl = card.querySelector<HTMLElement>(".mobile-wipe-bar");

        gsap.set(card, {
          opacity: 0,
          y: 26,
          scale: 0.96,
          transformOrigin: "center bottom",
          force3D: true,
        });
        if (quoteEl) gsap.set(quoteEl, { opacity: 0, y: 12 });
        if (textEl) gsap.set(textEl, { clipPath: "inset(0 100% 0 0)" });
        if (barEl) {
          gsap.set(barEl, {
            scaleX: 0,
            autoAlpha: 0,
            transformOrigin: "left center",
          });
        }

        const cardTl = gsap.timeline({ paused: true });

        cardTl.to(
          card,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            ease: "power3.out",
            clearProps: "transform",
          },
          0
        );

        if (barEl) {
          cardTl
            .set(barEl, { autoAlpha: 1, transformOrigin: "left center" }, 0.08)
            .to(
              barEl,
              {
                scaleX: 1,
                duration: 0.25,
                ease: "power3.out",
              },
              0.08
            )
            .set(barEl, { transformOrigin: "right center" }, 0.33)
            .to(
              barEl,
              {
                scaleX: 0,
                duration: 0.35,
                ease: "power3.out",
              },
              0.33
            )
            .set(barEl, { autoAlpha: 0 }, 0.68);
        }

        if (textEl) {
          cardTl.to(
            textEl,
            {
              clipPath: "inset(0 0% 0 0)",
              duration: 0.32,
              ease: "power3.out",
            },
            0.14
          );
        }

        if (quoteEl) {
          cardTl.to(
            quoteEl,
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              ease: "power3.out",
              clearProps: "transform",
            },
            0.2
          );
        }

        ScrollTrigger.create({
          trigger: card,
          start: "top 85%",
          once: true,
          invalidateOnRefresh: true,
          onEnter: () => cardTl.play(),
          onRefresh: (self) => {
            if (self.progress > 0 || self.isActive) cardTl.play();
          },
        });

        if (parallaxEl) {
          gsap.fromTo(
            parallaxEl,
            { y: 20 },
            {
              y: -20,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: card,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
                invalidateOnRefresh: true,
              },
            }
          );
        }
      });

      const mobileFinal = mobileFinalRef.current;
      if (mobileFinal) {
        const finalWords = gsap.utils.toArray<HTMLElement>(
          ".mobile-final-word",
          mobileFinal
        );
        const finalDescLines = gsap.utils.toArray<HTMLElement>(
          ".mobile-final-desc-line",
          mobileFinal
        );
        const accentWords = gsap.utils.toArray<HTMLElement>(
          ".mobile-final-accent",
          mobileFinal
        );
        const finalImgs = gsap.utils.toArray<HTMLElement>(
          ".mobile-final-img",
          mobileFinal
        );

        if (finalWords.length) {
          gsap.set(finalWords, { yPercent: 110, autoAlpha: 0 });
        }
        if (finalDescLines.length) {
          gsap.set(finalDescLines, { y: 14, autoAlpha: 0 });
        }
        if (accentWords.length) {
          gsap.set(accentWords, { yPercent: 110, autoAlpha: 0 });
        }
        if (finalImgs.length) gsap.set(finalImgs, { autoAlpha: 0, y: 20, scale: 0.96 });

        const mobileFinalTl = gsap.timeline({ paused: true });

        if (finalWords.length) {
          mobileFinalTl.to(
            finalWords,
            {
              yPercent: 0,
              autoAlpha: 1,
              duration: 0.5,
              stagger: 0.05,
              ease: "power3.out",
            },
            0
          );
        }

        if (accentWords.length) {
          mobileFinalTl.to(
            accentWords,
            {
              yPercent: 0,
              autoAlpha: 1,
              duration: 0.52,
              stagger: 0.06,
              ease: "power3.out",
            },
            0.22
          );
        }

        if (finalDescLines.length) {
          mobileFinalTl.to(
            finalDescLines,
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.5,
              stagger: 0.08,
              ease: "power3.out",
            },
            0.26
          );
        }

        if (finalImgs.length) {
          mobileFinalTl.to(
            finalImgs,
            {
              autoAlpha: 1,
              y: 0,
              scale: 1,
              duration: 0.6,
              stagger: 0.08,
              ease: "power3.out",
              clearProps: "transform",
            },
            0.32
          );
        }

        ScrollTrigger.create({
          trigger: mobileFinal,
          start: "top 85%",
          once: true,
          invalidateOnRefresh: true,
          onEnter: () => mobileFinalTl.play(),
          onRefresh: (self) => {
            if (self.progress > 0 || self.isActive) mobileFinalTl.play();
          },
        });

        const tabletStatsBar = tabletStatsBarRef.current;
        const cleanupTabletStats = tabletStatsBar
          ? attachStatsBarController({
              barEl: tabletStatsBar,
              reducedMotion,
              entranceTrigger: {
                trigger: tabletStatsBar,
                start: "top 92%",
              },
              activeTrigger: {
                trigger: tabletStatsBar,
                start: "top bottom",
                end: "bottom top",
              },
            })
          : null;

        return () => {
          mobileFinalTl.kill();
          cleanupTabletStats?.();
        };
      }
    });

    // MOBILE (<768px): Flexbox timeline spine + glowing year pills + elevated white cards
    mm.add("(max-width: 767px)", () => {
      const mobileStack = mobileStackRef.current;
      if (!mobileStack) return;

      const phoneIntros = gsap.utils.toArray<HTMLElement>(
        ".phone-journey-intro",
        mobileStack
      );
      if (phoneIntros.length) {
        gsap.set(phoneIntros, { opacity: 0, y: 18 });
        const playIntro = () => {
          gsap.to(phoneIntros, {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.06,
            ease: "power3.out",
            clearProps: "transform",
          });
        };
        ScrollTrigger.create({
          trigger: phoneIntros[0],
          start: "top 88%",
          once: true,
          invalidateOnRefresh: true,
          onEnter: playIntro,
          onRefresh: (self) => {
            if (self.progress > 0 || self.isActive) playIntro();
          },
        });
      }

      const timelineItems = gsap.utils.toArray<HTMLElement>(
        ".phone-timeline-item",
        mobileStack
      );
      timelineItems.forEach((itemEl) => {
        const parallaxEl = itemEl.querySelector<HTMLElement>(
          ".phone-card-parallax"
        );
        gsap.set(itemEl, {
          opacity: 0,
          y: 22,
          scale: 0.97,
          transformOrigin: "center bottom",
          force3D: true,
        });

        const itemTl = gsap.timeline({ paused: true });
        itemTl.to(itemEl, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.55,
          ease: "power3.out",
          clearProps: "transform",
        });

        ScrollTrigger.create({
          trigger: itemEl,
          start: "top 86%",
          once: true,
          invalidateOnRefresh: true,
          onEnter: () => itemTl.play(),
          onRefresh: (self) => {
            if (self.progress > 0 || self.isActive) itemTl.play();
          },
        });

        if (parallaxEl) {
          gsap.fromTo(
            parallaxEl,
            { y: 16 },
            {
              y: -16,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: itemEl,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
                invalidateOnRefresh: true,
              },
            }
          );
        }
      });

      const phoneFinal = phoneTimelineFinalRef.current;
      if (phoneFinal) {
        gsap.set(phoneFinal, { opacity: 0, y: 24, force3D: true });
        const playFinal = () => {
          gsap.to(phoneFinal, {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: "power3.out",
            clearProps: "transform",
          });
        };
        ScrollTrigger.create({
          trigger: phoneFinal,
          start: "top 86%",
          once: true,
          invalidateOnRefresh: true,
          onEnter: playFinal,
          onRefresh: (self) => {
            if (self.progress > 0 || self.isActive) playFinal();
          },
        });
      }

      const phoneStatsBar = phoneStatsBarRef.current;
      const cleanupPhoneStats = phoneStatsBar
        ? attachStatsBarController({
            barEl: phoneStatsBar,
            reducedMotion,
            entranceTrigger: {
              trigger: phoneStatsBar,
              start: "top 92%",
            },
            activeTrigger: {
              trigger: phoneStatsBar,
              start: "top bottom",
              end: "bottom top",
            },
          })
        : null;

      return () => {
        cleanupPhoneStats?.();
      };
    });

    let cancelled = false;
    const refreshAfterLoad = () => {
      if (!cancelled) ScrollTrigger.refresh();
    };

    const rafId = window.requestAnimationFrame(refreshAfterLoad);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refreshAfterLoad);
    }
    window.addEventListener("load", refreshAfterLoad);

    const sectionImgs = Array.from(section.querySelectorAll("img"));
    const pendingImgs = sectionImgs.filter((img) => !img.complete);
    pendingImgs.forEach((img) =>
      img.addEventListener("load", refreshAfterLoad, { once: true })
    );

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("load", refreshAfterLoad);
      pendingImgs.forEach((img) =>
        img.removeEventListener("load", refreshAfterLoad)
      );
      mm.revert();
    };
  }, [reducedMotion]);

  const item2015 = siteContent.journey.items[2];
  const t1EmphasisSet = new Set(
    (item2015.emphasis ?? []).map((w) => normalizeToken(w))
  );
  const t1Words = splitWords(item2015.quote);
  const t2Lines = [
    "Dedicated enterprise AI, SaaS,",
    "cloud and Odoo ERP delivery.",
  ];
  const leaderNameLines = splitNameIntoTwoLines(leadershipData.name);
  const leaderDesignationLines = splitDesignationIntoTwoLines(
    leadershipData.designation
  );
  const leaderBioLines = leadershipData.bio;
  const leaderAriaLabel = `${leadershipData.name}, ${leadershipData.designation}`;
  const scaledSlots = CONFIG.slots;

  return (
    <section
      id="journey"
      ref={desktopSectionRef}
      aria-labelledby="journey-heading"
      className="relative z-10 bg-transparent overflow-x-clip"
      style={{ "--u": "1vw" } as React.CSSProperties}
    >
      {/* DESKTOP (>=1024px, motion enabled): Leadership overview + Stats Bar BEFORE "Our Journey / Fifteen years of momentum" */}
      {!reducedMotion && (
        <div
          ref={panelGroupRef}
          className="hidden lg:flex relative w-full h-[100svh] pt-16 items-center justify-center overflow-hidden"
        >
          {/* Full-width 12-col horizontal row: Left photo + Name/Designation + Expanded Right Bio */}
          <div className="relative z-10 w-full px-[3vw] lg:px-[4vw] mb-[clamp(96px,14vh,148px)]">
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,26vw)_auto_minmax(0,1fr)] xl:grid-cols-[minmax(0,380px)_auto_minmax(0,1fr)] gap-[clamp(24px,3.2vw,52px)] items-center">
              {/* Left Director Photo */}
              <div className="flex items-center">
                <div className="final-exit-photo-left w-full max-w-[330px] xl:max-w-[380px]">
                  <div
                    role="img"
                    aria-label={leaderAriaLabel}
                    className="final-split-left relative w-full aspect-square overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white"
                    style={{
                      backgroundImage: `url("${leadershipData.photo}")`,
                      backgroundSize: "100% auto",
                      backgroundPosition: "50% 26%",
                      backgroundRepeat: "no-repeat",
                    }}
                  />
                </div>
              </div>

              {/* Center Name & Designation Column */}
              <div>
                <div className="final-exit-text-left">
                  <div className="final-split-left space-y-3">
                    <p
                      className="font-semibold uppercase tracking-[0.2em] text-[var(--color-orange)]"
                      style={{ fontSize: "calc(0.75 * var(--u))" }}
                    >
                      {leadershipData.eyebrow}
                    </p>
                    <h3
                      className="font-bold tracking-tight text-[var(--color-navy)] leading-[1.04]"
                      style={{ fontSize: "calc(2.95 * var(--u))" }}
                    >
                      {leaderNameLines.map((line, idx) => (
                        <span
                          key={`name-${idx}`}
                          className="relative block overflow-hidden align-bottom"
                        >
                          <span className="inline-block">{line}</span>
                          <span
                            className="final-cover-mask pointer-events-none absolute inset-0 bg-[var(--color-navy)]"
                            aria-hidden="true"
                          />
                        </span>
                      ))}
                      {leaderDesignationLines.map((line, idx) => (
                        <span
                          key={`desig-${idx}`}
                          className="relative block overflow-hidden align-bottom"
                        >
                          <span className="final-accent-word inline-block font-serif italic font-normal text-[var(--color-orange)]">
                            {line}
                          </span>
                        </span>
                      ))}
                    </h3>
                  </div>
                </div>
              </div>

              {/* Right Expanded Bio Column (fills full remaining width naturally) */}
              <div className="min-w-0 lg:pl-[clamp(2.25rem,4.2vw,5.5rem)]">
                <div className="final-exit-text-right">
                  <div className="final-split-right">
                    <div className="flex flex-col items-start text-left gap-6">
                      {leaderBioLines.slice(1).map((line, idx) => (
                        <div key={idx} className="relative overflow-hidden max-w-full">
                          <p
                            className="font-serif italic font-normal text-[var(--color-orange)] leading-[1.1] lg:whitespace-nowrap"
                            style={{ fontSize: "calc(2.95 * var(--u))" }}
                          >
                            {line}
                          </p>
                          <span
                            className="final-cover-mask pointer-events-none absolute inset-0 bg-[var(--color-navy)]"
                            aria-hidden="true"
                          />
                        </div>
                      ))}
                      <div className="relative overflow-hidden">
                        <p className="font-[family-name:var(--font-logo)] font-semibold text-[#0C0C0E] leading-[1.55] max-w-[34ch] text-[clamp(15px,1.25vw,22px)]">
                          {leaderBioLines[0]}
                        </p>
                        <span
                          className="final-cover-mask pointer-events-none absolute inset-0 bg-[var(--color-navy)]"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="relative overflow-hidden">
                        <LeadershipMembershipRow />
                        <span
                          className="final-cover-mask pointer-events-none absolute inset-0 bg-[var(--color-navy)]"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width edge-to-edge bottom stats bar */}
          <div
            ref={desktopStatsBarRef}
            className="pointer-events-auto absolute inset-x-0 bottom-0 z-20 w-full"
          >
            <FinalStatsBar reducedMotion={reducedMotion} />
          </div>
        </div>
      )}

      {/* DESKTOP (>=1024px, motion enabled): Pinned 100svh horizontal gallery starting cleanly below the 64px navbar */}
      {!reducedMotion && (
        <div
          ref={stageRef}
          className="hidden lg:block relative w-full h-[100svh] pt-16"
        >
          <div ref={clipBoxRef} className="relative w-full h-full overflow-clip">
            <div
              id="journey-canvas"
              ref={canvasRef}
              className="absolute top-0 left-0 will-change-transform"
              style={{
                width: "calc(255 * var(--u))",
                height: "calc(120 * var(--u))",
              }}
            >
              {/* HEADING block */}
              <header
                data-fit-key="heading"
                className="absolute space-y-3"
                style={{
                  left: `calc(${CONFIG.textSlots.heading.x} * var(--u))`,
                  top: `calc(${CONFIG.textSlots.heading.y} * var(--u))`,
                  width: `calc(${CONFIG.textSlots.heading.w} * var(--u))`,
                }}
              >
                <p
                  className="font-semibold uppercase tracking-[0.2em] text-[var(--color-blue)]"
                  style={{ fontSize: "calc(0.75 * var(--u))" }}
                >
                  {siteContent.journey.eyebrow}
                </p>
                <h2
                  id="journey-heading"
                  className="font-bold tracking-tight text-[var(--color-navy)] leading-[1.03]"
                  style={{ fontSize: "calc(2.95 * var(--u))" }}
                >
                  {siteContent.journey.title}
                </h2>
                <p
                  className="text-[var(--color-navy-muted)] leading-relaxed"
                  style={{ fontSize: "calc(0.98 * var(--u))" }}
                >
                  {siteContent.journey.subtitle}
                </p>
              </header>

              {/* Photo Slots A..L (2011–2026) */}
              {scaledSlots.map((slotCfg) => {
                const item = siteContent.journey.items[slotCfg.itemIndex];
                const isDecorative = Boolean(slotCfg.decorative);

                return (
                  <figure
                    key={slotCfg.slot}
                    data-fit-key={`slot-${slotCfg.slot}`}
                    aria-hidden={isDecorative || undefined}
                    className="group absolute"
                    style={{
                      left: `calc(${slotCfg.x} * var(--u))`,
                      top: `calc(${slotCfg.y} * var(--u))`,
                      width: `calc(${slotCfg.w} * var(--u))`,
                    }}
                  >
                    {/* Label 1.4u above photo slot */}
                    {!isDecorative && (
                      <figcaption
                        data-wipe-x={slotCfg.x}
                        className="absolute left-0 right-0"
                        style={{
                          bottom: `calc(100% + ${CONFIG.label.offsetAboveU} * var(--u))`,
                        }}
                      >
                        {slotCfg.accentBar && (
                          <span
                            className="slot-accent-bar block mb-1.5 bg-[var(--color-orange)]"
                            style={{
                              width: `calc(${CONFIG.label.accentBarW} * var(--u))`,
                              height: `calc(${CONFIG.label.accentBarH} * var(--u))`,
                            }}
                            aria-hidden="true"
                          />
                        )}
                        <span className="wipe-line relative inline-block w-fit max-w-full overflow-hidden">
                          <span
                            className="wipe-text block font-semibold uppercase text-[var(--color-navy)]/70 leading-tight"
                            style={{
                              fontSize: `calc(${CONFIG.label.fontSizeU} * var(--u))`,
                              letterSpacing: "0.06em",
                            }}
                          >
                            {item.caption}
                          </span>
                          <span
                            className="wipe-bar pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[0.95em] w-full bg-[var(--color-orange)]"
                            aria-hidden="true"
                          />
                        </span>
                      </figcaption>
                    )}

                    {/* Photo card */}
                    <div
                      tabIndex={isDecorative ? -1 : 0}
                      className="relative w-full overflow-hidden rounded-2xl border border-[var(--color-border)] focus-visible:outline-2 focus-visible:outline-[var(--color-blue)]"
                      style={{
                        aspectRatio: `${slotCfg.aspectW} / ${slotCfg.aspectH}`,
                        filter: slotCfg.muted ? "grayscale(1)" : undefined,
                        opacity: slotCfg.muted ? 0.6 : 1,
                      }}
                    >
                      <Image
                        src={item.image}
                        alt={isDecorative ? "" : item.alt}
                        fill
                        sizes={`${Math.ceil(slotCfg.w)}vw`}
                        className="object-cover"
                      />
                    </div>

                    {/* Visually hidden quote for screen readers (never renders overlapping hover tooltips) */}
                    {!isDecorative &&
                      slotCfg.slot !== "C" &&
                      slotCfg.slot !== "K" && (
                        <blockquote className="sr-only">
                          “{item.quote}”
                        </blockquote>
                      )}
                  </figure>
                );
              })}

              {/* Text Slot T1: 2015 quote above slot C */}
              <blockquote
                data-fit-key="t1"
                className="absolute font-serif italic text-[var(--color-navy)] leading-[1.22]"
                style={{
                  left: `calc(${CONFIG.textSlots.t1.x} * var(--u))`,
                  top: `calc(${CONFIG.textSlots.t1.y} * var(--u))`,
                  width: `calc(${CONFIG.textSlots.t1.w} * var(--u))`,
                  fontSize: `calc(${CONFIG.textSlots.t1.fontSizeU} * var(--u))`,
                }}
              >
                “
                {t1Words.map((word, idx) => {
                  const isEmphasised = t1EmphasisSet.has(normalizeToken(word));
                  return (
                    <span key={`${word}-${idx}`}>
                      <span
                        className={`inline-block ${
                          isEmphasised
                            ? "t1-word-emphasis font-bold not-italic text-[var(--color-navy)]"
                            : "t1-word-normal text-[var(--color-navy-muted)]"
                        }`}
                      >
                        {word}
                      </span>
                      {idx < t1Words.length - 1 ? " " : ""}
                    </span>
                  );
                })}
                ”
              </blockquote>

              {/* Text Slot T2: 2024 quote below slot H with multi-line highlighter wipe */}
              <blockquote
                data-fit-key="t2"
                data-wipe-x={CONFIG.textSlots.t2.x}
                className="absolute font-serif italic text-[var(--color-navy)] leading-[1.2]"
                style={{
                  left: `calc(${CONFIG.textSlots.t2.x} * var(--u))`,
                  top: `calc(${CONFIG.textSlots.t2.y} * var(--u))`,
                  width: `calc(${CONFIG.textSlots.t2.w} * var(--u))`,
                  fontSize: "calc(1.45 * var(--u))",
                }}
              >
                {t2Lines.map((line, lineIdx) => (
                  <span
                    key={lineIdx}
                    className="wipe-line relative block overflow-hidden w-fit"
                  >
                    <span className="wipe-text block">
                      {lineIdx === 0 ? `“${line}` : `${line}”`}
                    </span>
                    <span
                      className="wipe-bar pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[0.95em] w-full bg-[var(--color-orange)]"
                      aria-hidden="true"
                    />
                  </span>
                ))}
              </blockquote>

            </div>
          </div>
        </div>
      )}

      {/* MOBILE (<768px) Flexbox Timeline + TABLET (768px–1023px) / REDUCED MOTION */}
      <div
        ref={mobileStackRef}
        className={reducedMotion ? "block" : "lg:hidden"}
      >
        {/* MOBILE (<768px) ONLY: Leadership card + Stats Bar BEFORE "Our Journey" */}
        <div className="block md:hidden w-full">
          <div className="mx-auto max-w-xl pt-8 pb-8 px-4 sm:px-6">
            <div
              ref={phoneTimelineFinalRef}
              className="phone-timeline-final flex flex-col gap-3"
            >
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <span
                    className="inline-flex items-center rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-[0.08em] text-white"
                    style={{
                      background: MOBILE_TIMELINE_ACCENTS[0].pillBg,
                      boxShadow: MOBILE_TIMELINE_ACCENTS[0].pillShadow,
                    }}
                  >
                    {leadershipData.eyebrow}
                  </span>
                </div>

                <div className="flex flex-col items-center text-center gap-4 rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-[0_12px_32px_-12px_rgba(11,31,58,0.14)]">
                  {/* 1. Centered Director Photo */}
                  <div
                    role="img"
                    aria-label={leaderAriaLabel}
                    className="relative mx-auto aspect-square w-full max-w-[260px] overflow-hidden rounded-xl border border-[var(--color-border)] bg-white"
                    style={{
                      backgroundImage: `url("${leadershipData.photo}")`,
                      backgroundSize: "100% auto",
                      backgroundPosition: "50% 26%",
                      backgroundRepeat: "no-repeat",
                    }}
                  />

                  {/* 2. Person's Name & Designation directly below photo */}
                  <h3 className="text-2xl font-extrabold tracking-tight text-[var(--color-navy)] leading-[1.08]">
                    {leaderNameLines.map((line, idx) => (
                      <span key={`m-name-${idx}`} className="block">
                        {line}
                      </span>
                    ))}
                    {leaderDesignationLines.map((line, idx) => (
                      <span
                        key={`m-desig-${idx}`}
                        className="block mt-0.5 font-serif italic font-normal text-[var(--color-orange)]"
                      >
                        {line}
                      </span>
                    ))}
                  </h3>

                  {/* 3. Bio / Description below name */}
                  <div className="w-full flex flex-col items-start text-left gap-6">
                    {leaderBioLines.slice(1).map((line, idx) => (
                      <p
                        key={idx}
                        className="font-serif italic font-normal text-[var(--color-orange)] text-2xl leading-[1.12]"
                      >
                        {line}
                      </p>
                    ))}
                    <p className="font-[family-name:var(--font-logo)] font-semibold text-[#0C0C0E] text-[15px] leading-[1.55]">
                      {leaderBioLines[0]}
                    </p>
                    <LeadershipMembershipRow />
                  </div>
                </div>
            </div>
          </div>

          {/* Mobile (<768px) full-width edge-to-edge stats bar */}
          <div ref={phoneStatsBarRef} className="w-full">
            <FinalStatsBar reducedMotion={reducedMotion} />
          </div>

          <div className="mx-auto max-w-xl pt-12 pb-8 px-4 sm:px-6">
          <div className="text-center space-y-3">
            <p className="phone-journey-intro text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-blue)]">
              {siteContent.journey.eyebrow}
            </p>
            <h2 className="phone-journey-intro text-3xl font-bold tracking-tight text-[var(--color-navy)] leading-[1.08]">
              {siteContent.journey.title}
            </h2>
            <p className="phone-journey-intro mx-auto max-w-md text-sm text-[var(--color-navy-muted)] leading-relaxed">
              {siteContent.journey.subtitle}
            </p>

            {/* Centered divider hairline with circular down-chevron badge */}
            <div className="phone-journey-intro relative flex items-center justify-center pt-3">
              <div className="h-[1px] w-full max-w-[210px] bg-[var(--color-border)]" />
              <span
                aria-hidden="true"
                className="absolute inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-orange)] shadow-sm"
              >
                <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                  <path
                    d="M4.5 6.5L8 10L11.5 6.5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>
          </div>

          {/* Vertical Flexbox Spine + Milestone Cards */}
          <div className="relative mt-10 flex flex-col gap-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[13px] top-3 bottom-4 w-[2px] rounded-full bg-[var(--color-navy)]/12"
            />

            {siteContent.journey.items.map((item, idx) => {
              const accent =
                MOBILE_TIMELINE_ACCENTS[idx % MOBILE_TIMELINE_ACCENTS.length];

              return (
                <article
                  key={item.id}
                  className="phone-timeline-item relative flex items-start gap-3.5"
                >
                  {/* Timeline spine dot node */}
                  <div className="shrink-0 w-7 flex justify-center pt-1.5">
                    <span
                      aria-hidden="true"
                      className="relative z-10 block h-3.5 w-3.5 rounded-full border-[2.5px] border-white"
                      style={{
                        backgroundColor: accent.color,
                        boxShadow: `0 0 0 4px ${accent.dotHalo}`,
                      }}
                    />
                  </div>

                  {/* Milestone pill header + elevated white Flexbox card */}
                  <div className="flex-1 min-w-0 flex flex-col gap-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center rounded-full px-3.5 py-1 text-xs font-bold tracking-[0.06em] text-white"
                        style={{
                          background: accent.pillBg,
                          boxShadow: accent.pillShadow,
                        }}
                      >
                        {item.year}
                      </span>
                      <h3 className="text-[15px] font-bold tracking-tight text-[var(--color-navy)] leading-snug">
                        {item.milestone}
                      </h3>
                    </div>

                    <figure className="flex flex-col gap-3 rounded-2xl border border-[var(--color-border)] bg-white p-3.5 shadow-[0_10px_28px_-10px_rgba(11,31,58,0.12)]">
                      <div
                        className={`relative w-full ${
                          item.id === "nexcore-llp-2024" ? "aspect-[3/4]" : "aspect-[16/10]"
                        } overflow-hidden rounded-xl bg-[var(--color-gallery-bg)]`}
                      >
                        <div
                          className={
                            item.id === "nexcore-llp-2024"
                              ? "relative w-full h-full"
                              : "phone-card-parallax relative w-full h-[calc(100%+32px)] -top-[16px]"
                          }
                        >
                          <Image
                            src={item.image}
                            alt={item.alt}
                            fill
                            loading="lazy"
                            sizes="(max-width: 767px) 84vw"
                            className={item.id === "nexcore-llp-2024" ? "object-contain bg-white" : "object-cover"}
                          />
                        </div>
                      </div>

                      <figcaption className="flex flex-col gap-2">
                        <blockquote className="font-serif italic text-[17px] text-[var(--color-navy-muted)] leading-snug">
                          “{item.quote}”
                        </blockquote>
                        <SignatureStroke
                          variant="mini"
                          color={accent.color}
                          animateOnMount={!reducedMotion}
                        />
                      </figcaption>
                    </figure>
                  </div>
                </article>
              );
            })}
          </div>
          </div>
        </div>

        {/* TABLET (768px–1023px) & REDUCED MOTION FALLBACK: Leadership + Stats Bar BEFORE "Our Journey" */}
        <div className="hidden md:block w-full">
          <div className="mx-auto max-w-7xl pt-16 sm:pt-24 pb-10 sm:pb-14 px-6 sm:px-10">
            <div
              ref={mobileFinalRef}
              className="grid grid-cols-12 gap-8 items-center"
            >
              <div className="col-span-4">
                <div
                  role="img"
                  aria-label={leaderAriaLabel}
                  className="mobile-final-img relative aspect-square w-full max-w-[320px] overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white"
                  style={{
                    backgroundImage: `url("${leadershipData.photo}")`,
                    backgroundSize: "100% auto",
                    backgroundPosition: "50% 26%",
                    backgroundRepeat: "no-repeat",
                  }}
                />
              </div>

              <div className="col-span-8 space-y-5">
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-orange)]">
                    {leadershipData.eyebrow}
                  </p>
                  <h3 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--color-navy)] leading-[1.04]">
                    {leaderNameLines.map((line, idx) => (
                      <span
                        key={`t-name-${idx}`}
                        className="relative block overflow-hidden align-bottom"
                      >
                        <span className="mobile-final-word inline-block">
                          {line}
                        </span>
                      </span>
                    ))}
                    {leaderDesignationLines.map((line, idx) => (
                      <span
                        key={`t-desig-${idx}`}
                        className="relative block overflow-hidden align-bottom"
                      >
                        <span className="mobile-final-accent inline-block font-serif italic font-normal text-[var(--color-orange)]">
                          {line}
                        </span>
                      </span>
                    ))}
                  </h3>
                </div>

                <div className="flex flex-col items-start text-left gap-6">
                  {leaderBioLines.slice(1).map((line, idx) => (
                    <div key={idx} className="relative overflow-hidden">
                      <p className="mobile-final-desc-line font-serif italic font-normal text-[var(--color-orange)] text-4xl sm:text-5xl leading-[1.08]">
                        {line}
                      </p>
                    </div>
                  ))}
                  <div className="relative overflow-hidden">
                    <p className="mobile-final-desc-line font-[family-name:var(--font-logo)] font-semibold text-[#0C0C0E] text-base sm:text-lg leading-[1.55] max-w-[38ch]">
                      {leaderBioLines[0]}
                    </p>
                  </div>
                  <div className="relative overflow-hidden">
                    <LeadershipMembershipRow className="mobile-final-desc-line" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tablet / reduced-motion full-width edge-to-edge stats bar */}
          <div ref={tabletStatsBarRef} className="w-full">
            <FinalStatsBar reducedMotion={reducedMotion} />
          </div>

          <div className="mx-auto max-w-7xl pt-14 sm:pt-16 pb-12 sm:pb-16 px-6 sm:px-10">
          <div className="max-w-3xl mb-14 sm:mb-16 space-y-4">
            <p className="mobile-journey-intro text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-blue)]">
              {siteContent.journey.eyebrow}
            </p>
            <h2
              id={reducedMotion ? "journey-heading" : undefined}
              className="mobile-journey-intro text-4xl sm:text-5xl font-bold tracking-tight text-[var(--color-navy)] leading-[1.05]"
            >
              {siteContent.journey.title}
            </h2>
            <p className="mobile-journey-intro text-base sm:text-lg text-[var(--color-navy-muted)] leading-relaxed">
              {siteContent.journey.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-y-12 md:gap-x-8 items-start">
            {siteContent.journey.items.map((item, idx) => {
              const sizeConfig = MOBILE_SIZE_CONFIG[item.size];
              const strokeColor =
                SIGNATURE_COLORS[idx % SIGNATURE_COLORS.length];

              return (
                <figure
                  key={item.id}
                  className={`mobile-journey-card ${sizeConfig.span} flex flex-col gap-4`}
                >
                  <div
                    className={`mobile-card-photo relative w-full ${
                      item.id === "nexcore-llp-2024" ? "aspect-[3/4]" : sizeConfig.aspect
                    } overflow-hidden rounded-2xl bg-white border border-[var(--color-border)]`}
                  >
                    <div
                      className={
                        item.id === "nexcore-llp-2024"
                          ? "relative w-full h-full"
                          : "mobile-card-parallax relative w-full h-[calc(100%+40px)] -top-[20px]"
                      }
                    >
                      <Image
                        src={item.image}
                        alt={item.alt}
                        fill
                        loading="lazy"
                        sizes="(max-width: 767px) 100vw, 50vw"
                        className={item.id === "nexcore-llp-2024" ? "object-contain bg-white" : "object-cover"}
                      />
                    </div>
                  </div>

                  <figcaption className="space-y-2 px-1">
                    <span className="mobile-card-label relative inline-block w-fit max-w-full overflow-hidden">
                      <span className="mobile-wipe-text block text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[var(--color-navy)]">
                        {item.caption}
                      </span>
                      {!reducedMotion && (
                        <span
                          className="mobile-wipe-bar pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[0.95em] w-full bg-[var(--color-orange)]"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                    <blockquote className="mobile-card-quote font-serif italic text-lg sm:text-xl text-[var(--color-navy-muted)] leading-snug">
                      “{item.quote}”
                    </blockquote>
                    <SignatureStroke
                      variant="mini"
                      color={strokeColor}
                      animateOnMount={!reducedMotion}
                      className="-mt-0.5"
                    />
                  </figcaption>
                </figure>
              );
            })}
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import type { ReactNode } from "react";
import { WaveBottomEdge, WaveTopEdge } from "@/components/ui/WaveEdge";

export interface FloodRingProps {
  label: string;
  bg: string;
  text: string;
  ring: string;
  sizePx?: number;
  zIndex?: number;
  circleAttr?: string;
}

export function FloodRingCircle({
  label,
  bg,
  text,
  ring,
  sizePx = 90,
  zIndex = 20,
  circleAttr,
}: FloodRingProps) {
  const attr = circleAttr ? { "data-flood-circle": circleAttr } : {};

  return (
    <div
      {...attr}
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full font-extrabold text-base tracking-wider shadow-lg"
      style={{
        zIndex,
        width: `${sizePx}px`,
        height: `${sizePx}px`,
        backgroundColor: bg,
        color: text,
        border: `3px solid ${ring}`,
        opacity: 0,
      }}
    >
      {label}
    </div>
  );
}

interface FloodPanelProps {
  bg: string;
  text: string;
  zIndex: number;
  panelAttr: string;
  hasTopWave?: boolean;
  hasBottomWave?: boolean;
  className?: string;
  children: ReactNode;
}

export function FloodPanel({
  bg,
  text,
  zIndex,
  panelAttr,
  hasTopWave = false,
  hasBottomWave = false,
  className = "",
  children,
}: FloodPanelProps) {
  return (
    <div
      data-flood-panel={panelAttr}
      className={`absolute inset-0 flex items-center ${className}`}
      style={{
        zIndex,
        backgroundColor: bg,
        color: text,
        opacity: 0,
      }}
    >
      {hasTopWave && <WaveTopEdge fill={bg} />}
      {hasBottomWave && <WaveBottomEdge fill={bg} />}
      {children}
    </div>
  );
}

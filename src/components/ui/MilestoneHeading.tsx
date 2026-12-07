"use client";

import { useEffect, useState } from "react";
import {
  FOUNDING_DATE,
  formatMilestoneHeading,
  formatMilestoneSubtitle,
  getElapsedSince,
  getISTCalendarDate,
  getMsUntilNextISTMidnight,
  type ElapsedDuration,
} from "@/lib/milestones";

interface MilestoneSnapshot {
  elapsed: ElapsedDuration;
  currentYear: number;
}

// Deterministic fallback so SSR and initial client hydration match exactly
const INITIAL_SNAPSHOT: MilestoneSnapshot = {
  elapsed: { years: 15, months: 0, days: 0 },
  currentYear: 2026,
};

function computeLiveSnapshot(): MilestoneSnapshot {
  const istToday = getISTCalendarDate();
  return {
    elapsed: getElapsedSince(FOUNDING_DATE, istToday),
    currentYear: istToday.getFullYear(),
  };
}

function useMilestoneSnapshot(): MilestoneSnapshot {
  const [snapshot, setSnapshot] = useState<MilestoneSnapshot>(INITIAL_SNAPSHOT);

  useEffect(() => {
    let timerId: number | null = null;

    const refreshAndSchedule = () => {
      setSnapshot(computeLiveSnapshot());
      if (timerId !== null) window.clearTimeout(timerId);
      timerId = window.setTimeout(
        refreshAndSchedule,
        getMsUntilNextISTMidnight()
      );
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refreshAndSchedule();
      }
    };

    refreshAndSchedule();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (timerId !== null) window.clearTimeout(timerId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return snapshot;
}

export function MilestoneHeading() {
  const { elapsed } = useMilestoneSnapshot();
  const { primary, secondary } = formatMilestoneHeading(elapsed);

  return (
    <>
      <span className="block">{primary}</span>
      <span className="sr-only"> </span>
      <span className="mt-1 block text-[0.62em] font-semibold leading-[1.2]">
        {secondary}
      </span>
    </>
  );
}

export function MilestoneSubtitle() {
  const { currentYear } = useMilestoneSnapshot();
  return <>{formatMilestoneSubtitle(currentYear, FOUNDING_DATE)}</>;
}

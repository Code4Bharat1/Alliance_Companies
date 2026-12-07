export const FOUNDING_DATE = new Date(2011, 8, 14);
export const MILESTONE_TIMEZONE = "Asia/Kolkata";

export interface ElapsedDuration {
  years: number;
  months: number;
  days: number;
}

export interface FormattedMilestoneHeading {
  primary: string;
  secondary: string;
  fullText: string;
}

function getISTParts(now: Date = new Date()): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
} {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: MILESTONE_TIMEZONE,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const parts = formatter.formatToParts(now);
  const read = (type: Intl.DateTimeFormatPartTypes): number => {
    const val = parts.find((p) => p.type === type)?.value ?? "0";
    return Number.parseInt(val, 10);
  };

  return {
    year: read("year"),
    month: read("month"),
    day: read("day"),
    hour: read("hour") % 24,
    minute: read("minute"),
    second: read("second"),
  };
}

/**
 * Returns a local Date object representing the current calendar date in Asia/Kolkata (IST).
 */
export function getISTCalendarDate(now: Date = new Date()): Date {
  const { year, month, day } = getISTParts(now);
  return new Date(year, month - 1, day);
}

/**
 * Computes exact calendar years, months, and days elapsed from startDate to today.
 */
export function getElapsedSince(
  startDate: Date,
  today: Date = getISTCalendarDate()
): ElapsedDuration {
  let years = today.getFullYear() - startDate.getFullYear();
  let months = today.getMonth() - startDate.getMonth();
  let days = today.getDate() - startDate.getDate();

  if (days < 0) {
    months -= 1;
    const daysInPrevMonth = new Date(
      today.getFullYear(),
      today.getMonth(),
      0
    ).getDate();
    days += daysInPrevMonth;
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  if (years < 0) {
    return { years: 0, months: 0, days: 0 };
  }

  return { years, months, days };
}

function pluralize(value: number, singular: string, plural: string): string {
  return `${value} ${value === 1 ? singular : plural}`;
}

export function formatMilestoneHeading(
  elapsed: ElapsedDuration
): FormattedMilestoneHeading {
  const parts: string[] = [];

  if (elapsed.years > 0) {
    parts.push(pluralize(elapsed.years, "year", "years"));
  }
  if (elapsed.months > 0) {
    parts.push(pluralize(elapsed.months, "month", "months"));
  }
  if (elapsed.days > 0 || parts.length === 0) {
    parts.push(pluralize(elapsed.days, "day", "days"));
  }

  const [firstPart, ...restParts] = parts;
  const hasRest = restParts.length > 0;
  const primary = hasRest ? `${firstPart},` : firstPart;
  const secondary = hasRest
    ? `${restParts.join(", ")} of milestones`
    : "of milestones";

  return {
    primary,
    secondary,
    fullText: `${parts.join(", ")} of milestones`,
  };
}

export function formatMilestoneSubtitle(
  currentYear: number,
  foundingDate: Date = FOUNDING_DATE
): string {
  return `From the first classroom in ${foundingDate.getFullYear()} to the Alliance Group ecosystem in ${currentYear}.`;
}

export function getMsUntilNextISTMidnight(now: Date = new Date()): number {
  const { hour, minute, second } = getISTParts(now);
  const elapsedMs =
    ((hour * 3600 + minute * 60 + second) * 1000) + now.getMilliseconds();
  const msInDay = 24 * 60 * 60 * 1000;
  return Math.max(1000, msInDay - elapsedMs + 50);
}

import { fromIsoDate } from "./dates";
import type { Bucket, DateSpan, Granularity } from "./ranges";

const UTC = "UTC";

const fullNumber = new Intl.NumberFormat("en-US");
const compactNumber = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const monthDay = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: UTC,
});
const monthDayYear = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: UTC,
});
const monthOnly = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: UTC });
const monthYear = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: UTC,
});
const weekdayDate = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: UTC,
});
const timeOfDay = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });

export function formatCount(value: number): string {
  return fullNumber.format(Math.round(value));
}

/** One style per axis: compact only when the axis reaches 10,000. */
export function axisTickFormatter(maxTick: number): (value: number) => string {
  return maxTick >= 10_000
    ? (value) => compactNumber.format(value)
    : (value) => fullNumber.format(value);
}

export function formatSpan(span: DateSpan): string {
  const start = monthDayYear.format(fromIsoDate(span.start));
  const end = monthDayYear.format(fromIsoDate(span.end));
  return `${start} – ${end}`;
}

export function formatShortDate(isoDate: string): string {
  return monthDay.format(fromIsoDate(isoDate));
}

export function formatMonth(isoDate: string): string {
  return monthOnly.format(fromIsoDate(isoDate));
}

export function formatDate(isoDate: string): string {
  return monthDayYear.format(fromIsoDate(isoDate));
}

export function formatTime(isoTimestamp: string): string {
  return timeOfDay.format(new Date(isoTimestamp));
}

export function yearOf(isoDate: string): string {
  return isoDate.slice(0, 4);
}

/** "Tue, Nov 3, 2026", "Week of Nov 3, 2026", or "November 2026". */
export function formatBucket(bucket: Bucket, granularity: Granularity): string {
  const start = fromIsoDate(bucket.start);
  if (granularity === "day") return weekdayDate.format(start);
  if (granularity === "week") return `Week of ${monthDayYear.format(start)}`;
  return monthYear.format(start);
}

export const GRANULARITY_NOUN: Record<Granularity, string> = {
  day: "day",
  week: "week",
  month: "month",
};

export const GRANULARITY_ADJECTIVE: Record<Granularity, string> = {
  day: "daily",
  week: "weekly",
  month: "monthly",
};

export function formatPercentChange(current: number, previous: number): string | null {
  if (previous === 0) return null;
  const change = ((current - previous) / previous) * 100;
  const rounded = Math.round(change);
  if (rounded === 0) return "No change";
  return `${rounded > 0 ? "+" : "−"}${Math.abs(rounded)}%`;
}

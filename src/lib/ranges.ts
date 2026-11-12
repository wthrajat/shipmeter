import {
  addDays,
  addMonths,
  daysBetweenInclusive,
  fromIsoDate,
  startOfMonth,
  startOfWeek,
  toIsoDate,
} from "./dates";

export const RANGE_KEYS = ["1m", "2m", "3m", "4m", "5m", "6m", "1y", "2y", "3y"] as const;
export type RangeKey = (typeof RANGE_KEYS)[number];
export const DEFAULT_RANGE: RangeKey = "6m";

export const METRIC_KEYS = ["merged", "opened"] as const;
export type MetricKey = (typeof METRIC_KEYS)[number];
export const DEFAULT_METRIC: MetricKey = "merged";

export type Granularity = "day" | "week" | "month";

type RangeConfig = {
  shortLabel: string;
  longLabel: string;
  granularity: Granularity;
  bucketCount: number;
};

export const RANGE_CONFIG: Record<RangeKey, RangeConfig> = {
  "1m": { shortLabel: "1M", longLabel: "1 month", granularity: "day", bucketCount: 30 },
  "2m": { shortLabel: "2M", longLabel: "2 months", granularity: "week", bucketCount: 9 },
  "3m": { shortLabel: "3M", longLabel: "3 months", granularity: "week", bucketCount: 13 },
  "4m": { shortLabel: "4M", longLabel: "4 months", granularity: "week", bucketCount: 17 },
  "5m": { shortLabel: "5M", longLabel: "5 months", granularity: "week", bucketCount: 22 },
  "6m": { shortLabel: "6M", longLabel: "6 months", granularity: "week", bucketCount: 26 },
  "1y": { shortLabel: "1Y", longLabel: "1 year", granularity: "month", bucketCount: 12 },
  "2y": { shortLabel: "2Y", longLabel: "2 years", granularity: "month", bucketCount: 24 },
  "3y": { shortLabel: "3Y", longLabel: "3 years", granularity: "month", bucketCount: 36 },
};

export const METRIC_LABEL: Record<MetricKey, { noun: string; verb: string }> = {
  merged: { noun: "Merged pull requests", verb: "merged" },
  opened: { noun: "Opened pull requests", verb: "opened" },
};

/** Inclusive ISO date range, e.g. 2026-10-01..2026-10-31. */
export type DateSpan = { start: string; end: string };

export type Bucket = DateSpan & {
  /** The bucket that contains today and is still filling up. */
  isPartial: boolean;
};

export function parseRange(value: string | undefined): RangeKey {
  const match = RANGE_KEYS.find((key) => key === value);
  return match ?? DEFAULT_RANGE;
}

export function parseMetric(value: string | undefined): MetricKey {
  const match = METRIC_KEYS.find((key) => key === value);
  return match ?? DEFAULT_METRIC;
}

function bucketStart(granularity: Granularity, today: Date, stepsBack: number): Date {
  if (granularity === "day") return addDays(today, -stepsBack);
  if (granularity === "week") return addDays(startOfWeek(today), -7 * stepsBack);
  return addMonths(startOfMonth(today), -stepsBack);
}

function bucketEnd(granularity: Granularity, start: Date): Date {
  if (granularity === "day") return start;
  if (granularity === "week") return addDays(start, 6);
  return addDays(addMonths(start, 1), -1);
}

/** Oldest bucket first; the last bucket ends today and is partial. */
export function buildBuckets(range: RangeKey, today: Date): Bucket[] {
  const { granularity, bucketCount } = RANGE_CONFIG[range];
  const buckets: Bucket[] = [];

  for (let stepsBack = bucketCount - 1; stepsBack >= 0; stepsBack--) {
    const start = bucketStart(granularity, today, stepsBack);
    const isPartial = stepsBack === 0;
    const end = isPartial ? today : bucketEnd(granularity, start);
    buckets.push({ start: toIsoDate(start), end: toIsoDate(end), isPartial });
  }

  return buckets;
}

/** The window of equal length that ends the day before `period` starts. */
export function previousSpan(period: DateSpan): DateSpan {
  const periodStart = fromIsoDate(period.start);
  const lengthInDays = daysBetweenInclusive(periodStart, fromIsoDate(period.end));
  const previousEnd = addDays(periodStart, -1);
  const previousStart = addDays(previousEnd, -(lengthInDays - 1));
  return { start: toIsoDate(previousStart), end: toIsoDate(previousEnd) };
}

export function spanOfBuckets(buckets: Bucket[]): DateSpan {
  return { start: buckets[0].start, end: buckets[buckets.length - 1].end };
}

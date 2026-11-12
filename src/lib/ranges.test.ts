import { describe, expect, test } from "bun:test";

import { fromIsoDate } from "./dates";
import { buildBuckets, parseRange, parseTimeView, previousSpan, spanOfBuckets } from "./ranges";

// A Thursday, so weekly buckets have a partial current week.
const today = fromIsoDate("2026-11-12");

describe("buildBuckets", () => {
  test("1M is 30 daily buckets ending today", () => {
    const buckets = buildBuckets({ range: "1m", granularity: "day" }, today);
    expect(buckets).toHaveLength(30);
    expect(buckets[0]).toEqual({ start: "2026-10-14", end: "2026-10-14", isPartial: false });
    expect(buckets.at(-1)).toEqual({ start: "2026-11-12", end: "2026-11-12", isPartial: true });
  });

  test("weekly buckets start on Monday and the last one ends today", () => {
    const buckets = buildBuckets({ range: "6m", granularity: "week" }, today);
    expect(buckets).toHaveLength(26);
    expect(buckets.at(-2)).toEqual({ start: "2026-11-02", end: "2026-11-08", isPartial: false });
    expect(buckets.at(-1)).toEqual({ start: "2026-11-09", end: "2026-11-12", isPartial: true });
  });

  test("monthly buckets cover whole calendar months, including leap days", () => {
    const buckets = buildBuckets({ range: "1y", granularity: "month" }, fromIsoDate("2028-03-05"));
    expect(buckets).toHaveLength(12);
    expect(buckets.find((bucket) => bucket.start === "2028-02-01")?.end).toBe("2028-02-29");
    expect(buckets.at(-1)).toEqual({ start: "2028-03-01", end: "2028-03-05", isPartial: true });
  });

  test("buckets are contiguous with no gaps or overlaps", () => {
    const buckets = buildBuckets({ range: "3y", granularity: "month" }, today);
    for (let i = 1; i < buckets.length; i++) {
      const dayAfterPrevious = fromIsoDate(buckets[i - 1].end).getTime() + 86_400_000;
      expect(fromIsoDate(buckets[i].start).getTime()).toBe(dayAfterPrevious);
    }
  });
});

describe("previousSpan", () => {
  test("is the same length and ends the day before the period starts", () => {
    const period = spanOfBuckets(buildBuckets({ range: "1m", granularity: "day" }, today));
    expect(previousSpan(period)).toEqual({ start: "2026-09-14", end: "2026-10-13" });
  });
});

describe("parseTimeView", () => {
  test("months by default, days for one month", () => {
    expect(parseTimeView("6m", undefined)).toEqual({ range: "6m", granularity: "month" });
    expect(parseTimeView("1m", undefined)).toEqual({ range: "1m", granularity: "day" });
  });

  test("weeks only when asked for and the range is under a year", () => {
    expect(parseTimeView("3m", "week")).toEqual({ range: "3m", granularity: "week" });
    expect(parseTimeView("2y", "week")).toEqual({ range: "2y", granularity: "month" });
  });

  test("monthly 6M is six calendar months ending today", () => {
    const buckets = buildBuckets(parseTimeView("6m", undefined), today);
    expect(buckets).toHaveLength(6);
    expect(buckets[0].start).toBe("2026-06-01");
    expect(buckets.at(-1)).toEqual({ start: "2026-11-01", end: "2026-11-12", isPartial: true });
  });
});

describe("parseRange", () => {
  test("falls back to 6 months for unknown values", () => {
    expect(parseRange("2y")).toBe("2y");
    expect(parseRange("10y")).toBe("6m");
    expect(parseRange(undefined)).toBe("6m");
  });
});

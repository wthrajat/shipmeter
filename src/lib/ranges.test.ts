import { describe, expect, test } from "bun:test";

import { fromIsoDate } from "./dates";
import { buildBuckets, parseRange, previousSpan, spanOfBuckets } from "./ranges";

// A Thursday, so weekly buckets have a partial current week.
const today = fromIsoDate("2026-11-12");

describe("buildBuckets", () => {
  test("1M is 30 daily buckets ending today", () => {
    const buckets = buildBuckets("1m", today);
    expect(buckets).toHaveLength(30);
    expect(buckets[0]).toEqual({ start: "2026-10-14", end: "2026-10-14", isPartial: false });
    expect(buckets.at(-1)).toEqual({ start: "2026-11-12", end: "2026-11-12", isPartial: true });
  });

  test("weekly buckets start on Monday and the last one ends today", () => {
    const buckets = buildBuckets("6m", today);
    expect(buckets).toHaveLength(26);
    expect(buckets.at(-2)).toEqual({ start: "2026-11-02", end: "2026-11-08", isPartial: false });
    expect(buckets.at(-1)).toEqual({ start: "2026-11-09", end: "2026-11-12", isPartial: true });
  });

  test("monthly buckets cover whole calendar months, including leap days", () => {
    const buckets = buildBuckets("1y", fromIsoDate("2028-03-05"));
    expect(buckets).toHaveLength(12);
    expect(buckets.find((bucket) => bucket.start === "2028-02-01")?.end).toBe("2028-02-29");
    expect(buckets.at(-1)).toEqual({ start: "2028-03-01", end: "2028-03-05", isPartial: true });
  });

  test("buckets are contiguous with no gaps or overlaps", () => {
    const buckets = buildBuckets("3y", today);
    for (let i = 1; i < buckets.length; i++) {
      const dayAfterPrevious = fromIsoDate(buckets[i - 1].end).getTime() + 86_400_000;
      expect(fromIsoDate(buckets[i].start).getTime()).toBe(dayAfterPrevious);
    }
  });
});

describe("previousSpan", () => {
  test("is the same length and ends the day before the period starts", () => {
    const period = spanOfBuckets(buildBuckets("1m", today));
    expect(previousSpan(period)).toEqual({ start: "2026-09-14", end: "2026-10-13" });
  });
});

describe("parseRange", () => {
  test("falls back to 6 months for unknown values", () => {
    expect(parseRange("2y")).toBe("2y");
    expect(parseRange("10y")).toBe("6m");
    expect(parseRange(undefined)).toBe("6m");
  });
});

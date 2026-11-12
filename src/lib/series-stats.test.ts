import { describe, expect, test } from "bun:test";

import { averageOfSettled, peakIndex } from "./series-stats";

describe("peakIndex", () => {
  test("picks the most recent bucket when two tie", () => {
    expect(peakIndex([3, 9, 2, 9, 1])).toBe(3);
  });

  test("an all-zero series still points at the latest bucket", () => {
    expect(peakIndex([0, 0, 0])).toBe(2);
  });
});

describe("averageOfSettled", () => {
  test("leaves out the bucket still in progress", () => {
    const buckets = [
      { count: 4, isPartial: false },
      { count: 6, isPartial: false },
      { count: 1, isPartial: true },
    ];
    expect(averageOfSettled(buckets)).toBe(5);
  });
});

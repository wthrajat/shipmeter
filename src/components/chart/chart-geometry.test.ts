import { describe, expect, test } from "bun:test";

import { buildBands, buildYAxis, columnPath, pickLabelIndices } from "./chart-geometry";

describe("pickLabelIndices", () => {
  test("labels every bucket when there is room", () => {
    expect(pickLabelIndices(12, 1_000, "month")).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  });

  test("always labels the latest bucket when thinning labels", () => {
    const indices = pickLabelIndices(36, 300, "month");
    expect(indices.at(-1)).toBe(35);
    expect(indices.length).toBeLessThanOrEqual(Math.floor(300 / 36));
  });
});

describe("buildBands", () => {
  test("caps bars at 24px so wide charts keep air between columns", () => {
    expect(buildBands(4, 1_000).barWidth).toBe(24);
  });
});

describe("buildYAxis", () => {
  test("uses whole-number ticks even for tiny counts", () => {
    const { ticks } = buildYAxis(1, 300);
    expect(ticks.every(Number.isInteger)).toBe(true);
    expect(ticks[0]).toBe(0);
  });
});

describe("columnPath", () => {
  test("draws nothing for a zero-height column", () => {
    expect(columnPath(10, 100, 20, 100)).toBe("");
  });
});

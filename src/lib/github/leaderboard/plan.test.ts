import { describe, expect, test } from "bun:test";

import { EXACT_MODE_LIMIT, MAX_SAMPLE_SPANS, planLeaderboard } from "./plan";

describe("planLeaderboard", () => {
  test("reads every PR when the total is small, one request per 100 PRs per bucket", () => {
    expect(planLeaderboard([0, 50, 100, 250])).toEqual({ mode: "exact", estimatedRequests: 5 });
  });

  test("switches to estimated mode above the exact limit", () => {
    const plan = planLeaderboard([EXACT_MODE_LIMIT, 1]);
    expect(plan.mode).toBe("estimated");
  });

  test("caps sample requests however many buckets there are", () => {
    const busyMonths = Array.from({ length: 36 }, () => 1_000);
    const plan = planLeaderboard(busyMonths);
    expect(plan.mode).toBe("estimated");
    expect(plan.estimatedRequests).toBeLessThan(MAX_SAMPLE_SPANS + 20);
  });
});

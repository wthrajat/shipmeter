import { describe, expect, test } from "bun:test";

import { reportStepsForUrl } from "./loading-copy";

const labels = (url: string, includeLookup: boolean) =>
  reportStepsForUrl(new URL(url), includeLookup).map((step) => step.label);

describe("reportStepsForUrl", () => {
  test("first visit names the target and counts the range's buckets", () => {
    expect(labels("http://x/vercel/next.js?range=1y&metric=opened", true)).toEqual([
      "Connecting to the GitHub API",
      "Looking up vercel/next.js",
      "Checking the 1 year before, to compare",
      "Counting opened PRs across 12 months",
    ]);
  });

  test("range switches skip the lookup and fall back to the defaults", () => {
    expect(labels("http://x/vercel", false)).toEqual([
      "Checking the 6 months before, to compare",
      "Counting merged PRs across 6 months",
    ]);
  });

  test("the weekly view counts weeks, but only up to six months", () => {
    expect(labels("http://x/vercel?range=3m&by=week", false)[1]).toBe(
      "Counting merged PRs across 13 weeks",
    );
    expect(labels("http://x/vercel?range=2y&by=week", false)[1]).toBe(
      "Counting merged PRs across 24 months",
    );
  });

  test("a URL without a target still reads well", () => {
    expect(labels("http://x/", true)[1]).toBe("Looking up the account");
  });
});

import "server-only";

import { toIsoDate } from "@/lib/dates";
import { MINUTE_MS, cached } from "@/lib/memory-cache";
import type { MetricKey, TimeView } from "@/lib/ranges";
import { type Target, targetLabel } from "@/lib/target";
import { tokenFingerprint } from "../api/token";
import { getPrSeries } from "../pr-series";
import { estimatedLeaderboard } from "./estimated-leaderboard";
import { exactLeaderboard } from "./exact-leaderboard";
import { planLeaderboard } from "./plan";
import { type Contributor, PrPageReader } from "./pr-author-tally";

export type { Contributor };

export type Leaderboard = {
  mode: "exact" | "estimated";
  total: number;
  contributors: Contributor[];
  /** GitHub API requests spent building this leaderboard. */
  requestsUsed: number;
};

async function buildLeaderboard(
  target: Target,
  metric: MetricKey,
  view: TimeView,
  today: Date,
): Promise<Leaderboard> {
  const series = await getPrSeries(target, metric, view, today);
  const activeBuckets = series.buckets.filter((bucket) => bucket.count > 0);
  const { mode } = planLeaderboard(series.buckets.map((bucket) => bucket.count));
  const reader = new PrPageReader();

  const contributors =
    mode === "exact"
      ? await exactLeaderboard(target, metric, activeBuckets, reader)
      : await estimatedLeaderboard(target, metric, activeBuckets, series.period, reader);

  return { mode, total: series.total, contributors, requestsUsed: reader.requestsMade };
}

export function getLeaderboard(
  target: Target,
  metric: MetricKey,
  view: TimeView,
  today: Date,
): Promise<Leaderboard> {
  const key = [
    "leaderboard",
    tokenFingerprint(),
    targetLabel(target).toLowerCase(),
    metric,
    view.range,
    view.granularity,
    toIsoDate(today),
  ].join(":");
  return cached(key, 10 * MINUTE_MS, () => buildLeaderboard(target, metric, view, today));
}

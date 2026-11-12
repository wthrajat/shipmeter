import "server-only";

import { toIsoDate } from "@/lib/dates";
import {
  type Bucket,
  type DateSpan,
  type Granularity,
  type MetricKey,
  type RangeKey,
  RANGE_CONFIG,
  buildBuckets,
  previousSpan,
  spanOfBuckets,
} from "@/lib/ranges";
import type { Target } from "@/lib/target";
import { type RateLimitSnapshot, getLatestRateLimit } from "./api/rate-limit";
import { countSearches } from "./counts/count-searches";
import { prSearchQuery } from "./counts/search-query";

export type CountedBucket = Bucket & { count: number };

export type PrSeries = {
  metric: MetricKey;
  range: RangeKey;
  granularity: Granularity;
  buckets: CountedBucket[];
  period: DateSpan;
  total: number;
  previousPeriod: DateSpan;
  previousTotal: number;
  generatedOn: string;
  rateLimit: RateLimitSnapshot | null;
};

export async function getPrSeries(
  target: Target,
  metric: MetricKey,
  range: RangeKey,
  today: Date,
): Promise<PrSeries> {
  const buckets = buildBuckets(range, today);
  const period = spanOfBuckets(buckets);
  const previous = previousSpan(period);

  const bucketRequests = buckets.map((bucket) => ({
    query: prSearchQuery(target, metric, bucket),
    isSettled: !bucket.isPartial,
  }));
  const previousRequest = { query: prSearchQuery(target, metric, previous), isSettled: true };

  const { counts } = await countSearches([...bucketRequests, previousRequest]);
  const previousTotal = counts.pop() ?? 0;
  const countedBuckets = buckets.map((bucket, i) => ({ ...bucket, count: counts[i] }));
  const total = counts.reduce((sum, count) => sum + count, 0);

  return {
    metric,
    range,
    granularity: RANGE_CONFIG[range].granularity,
    buckets: countedBuckets,
    period,
    total,
    previousPeriod: previous,
    previousTotal,
    generatedOn: toIsoDate(today),
    rateLimit: getLatestRateLimit(),
  };
}

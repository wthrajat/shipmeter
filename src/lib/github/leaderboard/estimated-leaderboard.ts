import "server-only";

import { chunk, mapWithConcurrency } from "@/lib/concurrency";
import { CANDIDATE_COUNT, MAX_SAMPLE_SPANS } from "./plan";
import type { DateSpan, MetricKey } from "@/lib/ranges";
import type { Target } from "@/lib/target";
import { countSearches } from "../counts/count-searches";
import type { CountedBucket } from "../pr-series";
import { prSearchQuery } from "../counts/search-query";
import {
  type Contributor,
  type PrPageReader,
  type Tally,
  addToTally,
  rankTally,
} from "./pr-author-tally";

const SAMPLES_IN_FLIGHT = 6;

type SampleSpan = DateSpan & { count: number };

/** Merges neighbouring buckets so a long range needs at most MAX_SAMPLE_SPANS requests. */
function groupIntoSampleSpans(buckets: CountedBucket[]): SampleSpan[] {
  const groupSize = Math.ceil(buckets.length / MAX_SAMPLE_SPANS);
  return chunk(buckets, groupSize).map((group) => ({
    start: group[0].start,
    end: group[group.length - 1].end,
    count: group.reduce((sum, bucket) => sum + bucket.count, 0),
  }));
}

/** Samples 100 PRs per span, weighted by span size, to find likely top authors. */
async function sampleCandidates(
  target: Target,
  metric: MetricKey,
  buckets: CountedBucket[],
  reader: PrPageReader,
): Promise<Contributor[]> {
  const tally: Tally = new Map();
  await mapWithConcurrency(groupIntoSampleSpans(buckets), SAMPLES_IN_FLIGHT, async (span) => {
    const page = await reader.read(prSearchQuery(target, metric, span));
    const weight = page.nodes.length ? span.count / page.nodes.length : 0;
    addToTally(tally, page.nodes, weight);
  });
  return rankTally(tally, CANDIDATE_COUNT);
}

function authorQualifier(contributor: Contributor): string {
  return contributor.isBot ? `author:app/${contributor.login}` : `author:${contributor.login}`;
}

/**
 * Finds likely top authors from samples, then counts each candidate's PRs
 * exactly. The ranking is an estimate; every count shown is exact.
 */
export async function estimatedLeaderboard(
  target: Target,
  metric: MetricKey,
  buckets: CountedBucket[],
  period: DateSpan,
  reader: PrPageReader,
): Promise<Contributor[]> {
  const candidates = await sampleCandidates(target, metric, buckets, reader);
  const countRequests = candidates.map((candidate) => ({
    query: prSearchQuery(target, metric, period, [authorQualifier(candidate)]),
    isSettled: false,
  }));

  const { counts, requestsMade } = await countSearches(countRequests);
  reader.requestsMade += requestsMade;

  return candidates
    .map((candidate, i) => ({ ...candidate, count: counts[i] }))
    .filter((candidate) => candidate.count > 0)
    .sort((a, b) => b.count - a.count);
}

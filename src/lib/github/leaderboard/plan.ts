import { PRS_PER_PAGE, SEARCHES_PER_REQUEST } from "../search-limits";

/** Up to this many PRs we read every one; above it we sample, then count exactly. */
export const EXACT_MODE_LIMIT = 2_500;
export const CANDIDATE_COUNT = 24;
/** Estimated mode reads one page of 100 PRs from each of at most this many spans. */
export const MAX_SAMPLE_SPANS = 12;

export type LeaderboardPlan = {
  mode: "exact" | "estimated";
  estimatedRequests: number;
};

/** Predicts how a leaderboard will be built and roughly what it costs, before running it. */
export function planLeaderboard(bucketCounts: number[]): LeaderboardPlan {
  const activeCounts = bucketCounts.filter((count) => count > 0);
  const total = activeCounts.reduce((sum, count) => sum + count, 0);

  if (total <= EXACT_MODE_LIMIT) {
    const pages = activeCounts.reduce((sum, count) => sum + Math.ceil(count / PRS_PER_PAGE), 0);
    return { mode: "exact", estimatedRequests: pages };
  }

  const candidateRequests = Math.ceil(CANDIDATE_COUNT / SEARCHES_PER_REQUEST);
  const sampleRequests = Math.min(activeCounts.length, MAX_SAMPLE_SPANS);
  return { mode: "estimated", estimatedRequests: sampleRequests + candidateRequests };
}

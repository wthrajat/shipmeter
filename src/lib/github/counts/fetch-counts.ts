import "server-only";

import { chunk, mapWithConcurrency } from "@/lib/concurrency";
import { GithubError } from "../api/errors";
import { githubGraphql } from "../api/graphql";
import { REQUESTS_IN_FLIGHT, SEARCHES_PER_REQUEST } from "../search-limits";

export type CountResult = {
  /** One count per query, in the same order. */
  counts: number[];
  /** GitHub API requests made, for cost reporting. */
  requestsMade: number;
};

type CountResponse = Record<string, { issueCount: number }>;

function buildAliasedQuery(size: number): string {
  const variables = Array.from({ length: size }, (_, i) => `$q${i}: String!`).join(", ");
  const fields = Array.from(
    { length: size },
    (_, i) => `q${i}: search(type: ISSUE, query: $q${i}, first: 0) { issueCount }`,
  );
  return `query(${variables}) {\n${fields.join("\n")}\n}`;
}

/** One request for a few searches; halves the batch if GitHub times out. */
async function fetchCountBatch(queries: string[]): Promise<CountResult> {
  const variables = Object.fromEntries(queries.map((query, i) => [`q${i}`, query]));

  try {
    const data = await githubGraphql<CountResponse>(buildAliasedQuery(queries.length), variables);
    return { counts: queries.map((_, i) => data[`q${i}`].issueCount), requestsMade: 1 };
  } catch (error) {
    const isTimeout = error instanceof GithubError && error.code === "timeout";
    if (!isTimeout || queries.length === 1) throw error;

    const half = Math.ceil(queries.length / 2);
    const [first, second] = await Promise.all([
      fetchCountBatch(queries.slice(0, half)),
      fetchCountBatch(queries.slice(half)),
    ]);
    return {
      counts: [...first.counts, ...second.counts],
      requestsMade: 1 + first.requestsMade + second.requestsMade,
    };
  }
}

/** Fetches `issueCount` for every query straight from GitHub, with no caching. */
export async function fetchCounts(queries: string[]): Promise<CountResult> {
  const batches = chunk(queries, SEARCHES_PER_REQUEST);
  const results = await mapWithConcurrency(batches, REQUESTS_IN_FLIGHT, fetchCountBatch);

  return {
    counts: results.flatMap((result) => result.counts),
    requestsMade: results.reduce((sum, result) => sum + result.requestsMade, 0),
  };
}

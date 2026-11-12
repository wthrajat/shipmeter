import "server-only";

import { githubGraphql } from "../api/graphql";
import { PRS_PER_PAGE } from "../search-limits";

export type Contributor = {
  login: string;
  avatarUrl: string;
  url: string;
  isBot: boolean;
  count: number;
};

/** Contributors by login, accumulating PR counts. */
export type Tally = Map<string, Contributor>;

type PrAuthor = { __typename: string; login: string; avatarUrl: string; url: string } | null;

export type PrPage = {
  issueCount: number;
  pageInfo: { hasNextPage: boolean; endCursor: string | null };
  nodes: { author?: PrAuthor }[];
};

const PAGE_QUERY = `query($q: String!, $after: String) {
  search(type: ISSUE, query: $q, first: ${PRS_PER_PAGE}, after: $after) {
    issueCount
    pageInfo { hasNextPage endCursor }
    nodes { ... on PullRequest { author { __typename login avatarUrl url } } }
  }
}`;

/** Reads pages of 100 PR authors and counts the requests it makes. */
export class PrPageReader {
  requestsMade = 0;

  async read(query: string, after: string | null = null): Promise<PrPage> {
    this.requestsMade++;
    const data = await githubGraphql<{ search: PrPage }>(PAGE_QUERY, { q: query, after });
    return data.search;
  }
}

function toContributor(author: NonNullable<PrAuthor>): Contributor {
  return {
    login: author.login,
    avatarUrl: author.avatarUrl,
    url: author.url,
    isBot: author.__typename === "Bot",
    count: 0,
  };
}

/** Adds each PR's author to the tally; deleted accounts have no author and are skipped. */
export function addToTally(tally: Tally, nodes: PrPage["nodes"], weight = 1): void {
  for (const { author } of nodes) {
    if (!author) continue;
    const entry = tally.get(author.login) ?? toContributor(author);
    entry.count += weight;
    tally.set(author.login, entry);
  }
}

export function rankTally(tally: Tally, limit: number): Contributor[] {
  return [...tally.values()].sort((a, b) => b.count - a.count).slice(0, limit);
}

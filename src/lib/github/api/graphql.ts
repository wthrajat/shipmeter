import "server-only";

import { sleep } from "@/lib/concurrency";
import { GithubError } from "./errors";
import { rateLimitError, recordRateLimit, secondaryRetryDelay } from "./rate-limit";
import { readToken } from "./token";

const GRAPHQL_ENDPOINT = "https://api.github.com/graphql";
const REQUEST_TIMEOUT_MS = 20_000;
const MAX_SECONDARY_RETRIES = 2;
const MAX_INLINE_WAIT_SECONDS = 10;

type GraphqlErrorEntry = { type?: string; message: string };
type GraphqlResponse<Data> = { data?: Data | null; errors?: GraphqlErrorEntry[] };

async function postQuery(query: string, variables: Record<string, unknown>) {
  try {
    return await fetch(GRAPHQL_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${readToken()}`,
        "Content-Type": "application/json",
        "User-Agent": "shipmeter",
      },
      body: JSON.stringify({ query, variables }),
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof GithubError) throw error;
    throw new GithubError("timeout", "GitHub took too long to answer.");
  }
}

function throwForStatus(response: Response): void {
  if (response.ok) return;
  if (response.status === 401) {
    throw new GithubError("unauthorized", "GitHub rejected GITHUB_TOKEN. Check that it is valid.");
  }
  if (response.status === 403 || response.status === 429) throw rateLimitError();
  if (response.status === 502 || response.status === 504) {
    throw new GithubError("timeout", "GitHub took too long to answer.");
  }
  throw new GithubError("upstream", `GitHub answered with HTTP ${response.status}.`);
}

function throwForGraphqlErrors(errors: GraphqlErrorEntry[] | undefined): void {
  const first = errors?.[0];
  if (!first) return;
  if (first.type === "NOT_FOUND") throw new GithubError("not-found", first.message);
  if (first.type === "RATE_LIMITED") throw rateLimitError();
  throw new GithubError("upstream", first.message);
}

/** Runs a GraphQL query, retrying short "slow down" limits that GitHub asks us to wait out. */
export async function githubGraphql<Data>(
  query: string,
  variables: Record<string, unknown> = {},
): Promise<Data> {
  for (let attempt = 0; ; attempt++) {
    const response = await postQuery(query, variables);
    recordRateLimit(response.headers);

    const retryDelay = secondaryRetryDelay(response);
    const canWaitInline = retryDelay !== null && retryDelay <= MAX_INLINE_WAIT_SECONDS;
    if (canWaitInline && attempt < MAX_SECONDARY_RETRIES) {
      await sleep(retryDelay * 1000 * (attempt + 1));
      continue;
    }

    throwForStatus(response);
    const body = (await response.json()) as GraphqlResponse<Data>;
    throwForGraphqlErrors(body.errors);
    if (!body.data) throw new GithubError("upstream", "GitHub returned no data.");
    return body.data;
  }
}

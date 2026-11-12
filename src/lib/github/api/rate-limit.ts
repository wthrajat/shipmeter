import "server-only";

import { GithubError } from "./errors";

export type RateLimitSnapshot = {
  limit: number;
  remaining: number;
  resetAt: string;
};

let latestRateLimit: RateLimitSnapshot | null = null;

/** The budget GitHub reported on the most recent response. */
export function getLatestRateLimit(): RateLimitSnapshot | null {
  return latestRateLimit;
}

export function recordRateLimit(headers: Headers): void {
  const limit = Number(headers.get("x-ratelimit-limit"));
  const remaining = Number(headers.get("x-ratelimit-remaining"));
  const resetSeconds = Number(headers.get("x-ratelimit-reset"));
  if (!limit || Number.isNaN(remaining) || !resetSeconds) return;

  const resetAt = new Date(resetSeconds * 1000).toISOString();
  latestRateLimit = { limit, remaining, resetAt };
}

export function rateLimitError(): GithubError {
  return new GithubError(
    "rate-limited",
    "GitHub's rate limit for this token is used up.",
    latestRateLimit?.resetAt,
  );
}

/** Seconds to wait before retrying a short "slow down" limit, or null if it isn't one. */
export function secondaryRetryDelay(response: Response): number | null {
  if (response.status !== 403 && response.status !== 429) return null;
  if (response.headers.get("x-ratelimit-remaining") === "0") return null;
  const retryAfter = Number(response.headers.get("retry-after"));
  return Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 60;
}

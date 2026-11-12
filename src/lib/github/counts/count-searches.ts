import "server-only";

import { after } from "next/server";

import { type CacheLifetime, DAY_MS, MINUTE_MS, readCache, writeCache } from "@/lib/memory-cache";
import { tokenFingerprint } from "../api/token";
import { type CountResult, fetchCounts } from "./fetch-counts";
import {
  MAX_SAVED_AGE_MS,
  loadPersistedCounts,
  persistCount,
  readPersistedCount,
} from "./persisted-counts";

export type CountRequest = {
  query: string;
  /** Spans that ended before today never change. */
  isSettled: boolean;
};

const SETTLED_LIFETIME: CacheLifetime = { freshMs: MAX_SAVED_AGE_MS, maxAgeMs: MAX_SAVED_AGE_MS };

/** The current period's query ends today, so it naturally changes every day. */
const CURRENT_LIFETIME: CacheLifetime = { freshMs: 10 * MINUTE_MS, maxAgeMs: DAY_MS };

function lifetimeFor(request: CountRequest): CacheLifetime {
  return request.isSettled ? SETTLED_LIFETIME : CURRENT_LIFETIME;
}

function cacheKey(query: string): string {
  return `count:${tokenFingerprint()}:${query}`;
}

/** Memory first, then disk, keeping each saved count's remaining lifetime. */
function lookUpCount(request: CountRequest) {
  const key = cacheKey(request.query);
  const hit = readCache<number>(key);
  if (hit) return hit;

  const saved = readPersistedCount(key);
  if (!saved) return undefined;

  const lifetime = lifetimeFor(request);
  const age = Date.now() - saved.savedAt;
  if (age >= lifetime.maxAgeMs) return undefined;

  writeCache(key, saved.count, {
    freshMs: lifetime.freshMs - age,
    maxAgeMs: lifetime.maxAgeMs - age,
  });
  return readCache<number>(key);
}

async function fetchAndStore(requests: CountRequest[]): Promise<CountResult> {
  const result = await fetchCounts(requests.map(({ query }) => query));

  requests.forEach((request, i) => {
    const key = cacheKey(request.query);
    writeCache(key, result.counts[i], lifetimeFor(request));
    persistCount(key, result.counts[i]);
  });
  return result;
}

function refreshInBackground(requests: CountRequest[]): void {
  after(async () => {
    try {
      await fetchAndStore(requests);
    } catch (error) {
      console.warn("Background refresh of GitHub counts failed:", error);
    }
  });
}

function uniqueByQuery(requests: CountRequest[]): CountRequest[] {
  return [...new Map(requests.map((request) => [request.query, request])).values()];
}

/**
 * Resolves `issueCount` for every query. Cached values come back immediately;
 * stale ones are refreshed after the response so nobody waits for them.
 */
export async function countSearches(requests: CountRequest[]): Promise<CountResult> {
  await loadPersistedCounts();

  const known = new Map<string, number>();
  const missing: CountRequest[] = [];
  const stale: CountRequest[] = [];

  for (const request of uniqueByQuery(requests)) {
    const hit = lookUpCount(request);
    if (!hit) {
      missing.push(request);
      continue;
    }
    known.set(request.query, hit.value);
    if (!hit.isFresh) stale.push(request);
  }

  let requestsMade = 0;
  if (missing.length > 0) {
    const fetched = await fetchAndStore(missing);
    requestsMade = fetched.requestsMade;
    missing.forEach((request, i) => known.set(request.query, fetched.counts[i]));
  }
  if (stale.length > 0) refreshInBackground(stale);

  const counts = requests.map(({ query }) => known.get(query) ?? 0);
  return { counts, requestsMade };
}

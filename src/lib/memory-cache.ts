export const MINUTE_MS = 60_000;
export const DAY_MS = 24 * 60 * MINUTE_MS;

/**
 * `freshMs`: how long a value is served as-is.
 * `maxAgeMs`: how long a value may still be served while a refresh runs.
 */
export type CacheLifetime = { freshMs: number; maxAgeMs: number };

type Entry = { value: unknown; freshUntil: number; expiresAt: number };
export type CacheHit<T> = { value: T; isFresh: boolean };

const MAX_ENTRIES = 20_000;
const store = new Map<string, Entry>();
const inFlight = new Map<string, Promise<unknown>>();

export function readCache<T>(key: string): CacheHit<T> | undefined {
  const entry = store.get(key);
  if (!entry) return undefined;

  const now = Date.now();
  if (entry.expiresAt <= now) {
    store.delete(key);
    return undefined;
  }
  return { value: entry.value as T, isFresh: entry.freshUntil > now };
}

export function writeCache(key: string, value: unknown, lifetime: CacheLifetime): void {
  if (store.size >= MAX_ENTRIES && !store.has(key)) {
    const oldestKey = store.keys().next().value;
    if (oldestKey !== undefined) store.delete(oldestKey);
  }
  const now = Date.now();
  store.set(key, {
    value,
    freshUntil: now + lifetime.freshMs,
    expiresAt: now + lifetime.maxAgeMs,
  });
}

/**
 * Returns a fresh cached value or loads it. Failures are never stored, and
 * concurrent callers for the same key share one load.
 */
export async function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = readCache<T>(key);
  if (hit?.isFresh) return hit.value;

  const pending = inFlight.get(key);
  if (pending) return pending as Promise<T>;

  const request = load()
    .then((value) => {
      writeCache(key, value, { freshMs: ttlMs, maxAgeMs: ttlMs });
      return value;
    })
    .finally(() => inFlight.delete(key));

  inFlight.set(key, request);
  return request;
}

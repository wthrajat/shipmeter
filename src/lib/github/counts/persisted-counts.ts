import "server-only";

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import { DAY_MS } from "@/lib/memory-cache";

/**
 * Saves counts to disk so a server restart doesn't throw them away. The caller
 * decides how old a saved count may be. On read-only hosts this quietly turns
 * itself off and the in-memory cache still works.
 */
const CACHE_DIR = path.join(process.cwd(), ".cache");
const CACHE_FILE = path.join(CACHE_DIR, "github-counts.json");
const FLUSH_DELAY_MS = 1_000;
export const MAX_SAVED_AGE_MS = 30 * DAY_MS;

type StoredCount = { count: number; savedAt: number };
type StoredCounts = Record<string, StoredCount>;

let counts: StoredCounts | null = null;
let loading: Promise<StoredCounts> | null = null;
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let isDisabled = false;

function disable(reason: unknown): void {
  if (isDisabled) return;
  isDisabled = true;
  console.warn("Saving GitHub counts to disk is off:", reason);
}

function dropExpired(stored: StoredCounts): StoredCounts {
  const oldestAllowed = Date.now() - MAX_SAVED_AGE_MS;
  const kept = Object.entries(stored).filter(([, entry]) => entry.savedAt > oldestAllowed);
  return Object.fromEntries(kept);
}

async function readCountsFile(): Promise<StoredCounts> {
  try {
    const stored = JSON.parse(await readFile(CACHE_FILE, "utf8")) as StoredCounts;
    return dropExpired(stored);
  } catch (error) {
    const isMissingFile = (error as NodeJS.ErrnoException).code === "ENOENT";
    if (!isMissingFile) disable(error);
    return {};
  }
}

async function flush(): Promise<void> {
  flushTimer = null;
  if (!counts || isDisabled) return;

  // Write to a temporary file first so a crash never leaves half a file behind.
  const temporaryFile = `${CACHE_FILE}.${process.pid}.tmp`;
  try {
    await mkdir(CACHE_DIR, { recursive: true });
    await writeFile(temporaryFile, JSON.stringify(counts));
    await rename(temporaryFile, CACHE_FILE);
  } catch (error) {
    disable(error);
  }
}

/** Loads the file once per server process. */
export async function loadPersistedCounts(): Promise<void> {
  if (counts || isDisabled) return;
  loading ??= readCountsFile();
  counts = await loading;
}

export function readPersistedCount(key: string): StoredCount | undefined {
  return counts?.[key];
}

export function persistCount(key: string, count: number): void {
  if (!counts || isDisabled) return;
  counts[key] = { count, savedAt: Date.now() };
  flushTimer ??= setTimeout(flush, FLUSH_DELAY_MS);
}

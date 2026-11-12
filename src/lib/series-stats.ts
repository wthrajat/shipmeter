/** Index of the highest count; on a tie, the most recent one wins. */
export function peakIndex(counts: number[]): number {
  return counts.reduce((best, count, index) => (count >= counts[best] ? index : best), 0);
}

/** Mean of the finished buckets; the one still in progress would drag it down. */
export function averageOfSettled(buckets: { count: number; isPartial: boolean }[]): number {
  const settled = buckets.filter((bucket) => !bucket.isPartial);
  const sum = settled.reduce((total, bucket) => total + bucket.count, 0);
  return settled.length ? sum / settled.length : 0;
}

import type { ReactNode } from "react";

import type { PrSeries } from "@/lib/github/pr-series";
import {
  GRANULARITY_NOUN,
  formatBucket,
  formatCount,
  formatPercentChange,
  formatSpan,
} from "@/lib/format";
import { RANGE_CONFIG } from "@/lib/ranges";

function averageOfSettledBuckets(series: PrSeries): { average: number; bucketCount: number } {
  const settled = series.buckets.filter((bucket) => !bucket.isPartial);
  const sum = settled.reduce((total, bucket) => total + bucket.count, 0);
  return { average: settled.length ? sum / settled.length : 0, bucketCount: settled.length };
}

function busiestBucket(series: PrSeries) {
  return series.buckets.reduce((best, bucket) => (bucket.count > best.count ? bucket : best));
}

function Tile({
  label,
  value,
  children,
}: {
  label: string;
  value: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-rule bg-card px-5 py-4">
      <p className="caption">{label}</p>
      <div className="mt-2 text-3xl leading-none font-semibold tracking-tight text-ink">
        {value}
      </div>
      <div className="mt-2 text-sm leading-snug text-ink-2">{children}</div>
    </div>
  );
}

function ChangeValue({ total, previousTotal }: { total: number; previousTotal: number }) {
  const change = formatPercentChange(total, previousTotal);
  if (!change) return <span className="text-ink-3">New</span>;
  if (total === previousTotal || change === "No change") return <span>{change}</span>;

  const isUp = total > previousTotal;
  return (
    <span className={`inline-flex items-center gap-1.5 ${isUp ? "text-good" : "text-bad"}`}>
      <svg aria-hidden viewBox="0 0 16 16" className={`size-5 ${isUp ? "" : "rotate-180"}`}>
        <path d="M8 2.5 13.5 9H10v4.5H6V9H2.5Z" fill="currentColor" />
      </svg>
      {change}
      <span className="sr-only">{isUp ? "increase" : "decrease"}</span>
    </span>
  );
}

export function StatTiles({ series }: { series: PrSeries }) {
  const noun = GRANULARITY_NOUN[series.granularity];
  const { average, bucketCount } = averageOfSettledBuckets(series);
  const busiest = busiestBucket(series);

  return (
    <section aria-label="Summary" className="grid gap-3 sm:grid-cols-3">
      <Tile
        label={`Change vs previous ${RANGE_CONFIG[series.range].longLabel}`}
        value={<ChangeValue total={series.total} previousTotal={series.previousTotal} />}
      >
        {formatCount(series.previousTotal)} → {formatCount(series.total)} PRs.{" "}
        <span className="text-ink-3">Previous: {formatSpan(series.previousPeriod)}</span>
      </Tile>
      <Tile label={`Average per full ${noun}`} value={formatCount(average)}>
        Across {bucketCount} complete {noun}s. The current {noun} is left out.
      </Tile>
      <Tile label={`Busiest ${noun}`} value={formatCount(busiest.count)}>
        {formatBucket(busiest, series.granularity)}
        {busiest.isPartial ? " (still in progress)" : ""}
      </Tile>
    </section>
  );
}

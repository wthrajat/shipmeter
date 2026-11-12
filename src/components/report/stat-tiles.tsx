import { ArrowRightIcon } from "@primer/octicons-react";
import type { ReactNode } from "react";

import type { PrSeries } from "@/lib/github/pr-series";
import { GRANULARITY_NOUN, formatBucket, formatCount, formatPercentChange } from "@/lib/format";
import { RANGE_CONFIG } from "@/lib/ranges";
import { averageOfSettled, peakIndex } from "@/lib/series-stats";

function Stat({ label, value, note }: { label: string; value: ReactNode; note: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-5 text-center">
      <p className="caption">{label}</p>
      <div className="text-3xl leading-none font-semibold tracking-tight text-ink">{value}</div>
      <div className="flex items-center gap-1.5 text-sm text-ink-3">{note}</div>
    </div>
  );
}

function ChangeValue({ total, previousTotal }: { total: number; previousTotal: number }) {
  const change = formatPercentChange(total, previousTotal);
  if (!change) return <span className="text-ink-3">New</span>;
  if (total === previousTotal) return <span>{change}</span>;

  const direction = total > previousTotal ? "increase" : "decrease";
  return (
    <span>
      {change}
      <span className="sr-only"> {direction}</span>
    </span>
  );
}

/** Three summary numbers in one card, split by hairlines. */
export function StatTiles({ series }: { series: PrSeries }) {
  const noun = GRANULARITY_NOUN[series.granularity];
  const busiest = series.buckets[peakIndex(series.buckets.map((bucket) => bucket.count))];

  return (
    <section
      aria-label="Summary"
      className="grid divide-y divide-rule rounded-md border border-rule bg-card shadow-resting sm:grid-cols-3 sm:divide-x sm:divide-y-0"
    >
      <Stat
        label={`Change from the ${RANGE_CONFIG[series.range].longLabel} before`}
        value={<ChangeValue total={series.total} previousTotal={series.previousTotal} />}
        note={
          <>
            {formatCount(series.previousTotal)}
            <ArrowRightIcon size={12} aria-label="to" />
            {formatCount(series.total)}
          </>
        }
      />
      <Stat
        label={`Average per ${noun}`}
        value={formatCount(averageOfSettled(series.buckets))}
        note={noun === "day" ? "Not counting today" : `Not counting this ${noun}`}
      />
      <Stat
        label={`Busiest ${noun}`}
        value={formatCount(busiest.count)}
        note={formatBucket(busiest, series.granularity)}
      />
    </section>
  );
}

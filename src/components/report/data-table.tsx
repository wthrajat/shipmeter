import type { PrSeries } from "@/lib/github/pr-series";
import { GRANULARITY_NOUN, formatBucket, formatCount } from "@/lib/format";
import { METRIC_LABEL } from "@/lib/ranges";

export function DataTable({ series }: { series: PrSeries }) {
  const noun = GRANULARITY_NOUN[series.granularity];
  const verb = METRIC_LABEL[series.metric].verb;

  return (
    <details className="group rounded-lg border border-rule bg-card">
      <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-3.5 text-sm font-medium text-ink">
        Show the numbers as a table
        <span
          aria-hidden
          className="font-mono text-xs text-ink-3 transition-transform group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <div className="max-h-96 overflow-auto border-t border-rule">
        <table className="w-full text-sm">
          <caption className="sr-only">
            PRs {verb} per {noun}
          </caption>
          <thead className="sticky top-0 bg-card">
            <tr className="border-b border-rule text-left">
              <th scope="col" className="px-5 py-2 caption font-normal">
                {noun}
              </th>
              <th scope="col" className="px-5 py-2 text-right caption font-normal">
                PRs {verb}
              </th>
            </tr>
          </thead>
          <tbody>
            {[...series.buckets].reverse().map((bucket) => (
              <tr key={bucket.start} className="border-b border-grid last:border-0">
                <td className="px-5 py-2 text-ink-2">
                  {formatBucket(bucket, series.granularity)}
                  {bucket.isPartial ? <span className="ml-2 text-ink-3">so far</span> : null}
                </td>
                <td className="px-5 py-2 text-right font-mono text-ink tabular-nums">
                  {formatCount(bucket.count)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

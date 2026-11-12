import type { PrSeries } from "@/lib/github/pr-series";
import { GRANULARITY_NOUN, formatBucket, formatCount } from "@/lib/format";
import { METRIC_LABEL } from "@/lib/ranges";

export function DataTable({ series }: { series: PrSeries }) {
  const noun = GRANULARITY_NOUN[series.granularity];
  const verb = METRIC_LABEL[series.metric].verb;

  return (
    <div className="max-h-96 max-w-xl overflow-auto rounded-md border border-rule bg-card">
      <table className="w-full text-sm">
        <caption className="sr-only">
          PRs {verb} per {noun}
        </caption>
        <thead className="sticky top-0 bg-paper">
          <tr className="border-b border-rule text-left">
            <th scope="col" className="px-4 py-2 caption capitalize">
              {noun}
            </th>
            <th scope="col" className="px-4 py-2 text-right caption">
              PRs {verb}
            </th>
          </tr>
        </thead>
        <tbody>
          {[...series.buckets].reverse().map((bucket) => (
            <tr key={bucket.start} className="border-b border-grid last:border-0">
              <td className="px-4 py-1.5 text-ink-2">
                {formatBucket(bucket, series.granularity)}
                {bucket.isPartial ? <span className="ml-2 text-ink-3">so far</span> : null}
              </td>
              <td className="px-4 py-1.5 text-right text-ink">{formatCount(bucket.count)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

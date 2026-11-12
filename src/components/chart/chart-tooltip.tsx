import type { CountedBucket } from "@/lib/github/pr-series";
import { formatBucket, formatCount } from "@/lib/format";
import { METRIC_LABEL, type Granularity, type MetricKey } from "@/lib/ranges";

const TOOLTIP_WIDTH = 188;

type ChartTooltipProps = {
  bucket: CountedBucket;
  granularity: Granularity;
  metric: MetricKey;
  left: number;
  top: number;
  containerWidth: number;
};

export function ChartTooltip({
  bucket,
  granularity,
  metric,
  left,
  top,
  containerWidth,
}: ChartTooltipProps) {
  const clampedLeft = Math.min(
    Math.max(left - TOOLTIP_WIDTH / 2, 0),
    containerWidth - TOOLTIP_WIDTH,
  );

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute z-10 rounded-md border border-ink bg-card px-3 py-2 shadow-[3px_3px_0_0_var(--color-ink)]"
      style={{ left: clampedLeft, top: Math.max(top - 86, 0), width: TOOLTIP_WIDTH }}
    >
      <p className="text-xl leading-tight font-semibold text-ink">
        {formatCount(bucket.count)}{" "}
        <span className="text-sm font-normal text-ink-2">{METRIC_LABEL[metric].verb}</span>
      </p>
      <p className="mt-0.5 text-xs text-ink-2">{formatBucket(bucket, granularity)}</p>
      {bucket.isPartial ? (
        <p className="mt-1 font-mono text-[10px] tracking-wider text-ink-3 uppercase">
          In progress · to today
        </p>
      ) : null}
    </div>
  );
}

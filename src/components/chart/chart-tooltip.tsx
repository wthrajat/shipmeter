import type { CountedBucket } from "@/lib/github/pr-series";
import { GRANULARITY_NOUN, formatBucket, formatCount } from "@/lib/format";
import { METRIC_LABEL, type Granularity, type MetricKey } from "@/lib/ranges";

const TOOLTIP_WIDTH = 176;
const GAP_FROM_BAND = 6;

type ChartTooltipProps = {
  bucket: CountedBucket;
  granularity: Granularity;
  metric: MetricKey;
  /** Horizontal center of the hovered bar, in container pixels. */
  barCenter: number;
  bandWidth: number;
  barTop: number;
  containerWidth: number;
};

/** Sits beside the hovered column, flipping to its left past the middle, so neighbors stay visible. */
function tooltipLeft(barCenter: number, bandWidth: number, containerWidth: number): number {
  const isRightHalf = barCenter > containerWidth / 2;
  const left = isRightHalf
    ? barCenter - bandWidth / 2 - GAP_FROM_BAND - TOOLTIP_WIDTH
    : barCenter + bandWidth / 2 + GAP_FROM_BAND;
  return Math.min(Math.max(left, 0), containerWidth - TOOLTIP_WIDTH);
}

export function ChartTooltip({
  bucket,
  granularity,
  metric,
  barCenter,
  bandWidth,
  barTop,
  containerWidth,
}: ChartTooltipProps) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute z-10 rounded-md bg-card px-3 py-2 shadow-floating"
      style={{
        left: tooltipLeft(barCenter, bandWidth, containerWidth),
        top: Math.max(barTop - 12, 0),
        width: TOOLTIP_WIDTH,
      }}
    >
      <p className="text-xl leading-tight font-semibold text-ink">
        {formatCount(bucket.count)}{" "}
        <span className="text-sm font-normal text-ink-2">{METRIC_LABEL[metric].verb}</span>
      </p>
      <p className="mt-0.5 text-xs text-ink-2">{formatBucket(bucket, granularity)}</p>
      {bucket.isPartial ? (
        <p className="mt-1 text-xs text-ink-3">This {GRANULARITY_NOUN[granularity]} so far</p>
      ) : null}
    </div>
  );
}

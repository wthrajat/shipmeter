import type { CountedBucket } from "@/lib/github/pr-series";
import { formatCount } from "@/lib/format";
import { CHART_COLORS, METRIC_COLOR } from "@/lib/palette";
import type { Granularity, MetricKey } from "@/lib/ranges";
import { XAxis, YAxis } from "./chart-axes";
import {
  CHART_MARGIN,
  buildBands,
  buildYAxis,
  columnPath,
  pickLabelIndices,
} from "./chart-geometry";
import { xAxisTitle, yAxisTitle } from "./axis-titles";

export type ChartSvgProps = {
  buckets: CountedBucket[];
  granularity: Granularity;
  metric: MetricKey;
  width: number;
  height: number;
  /** The hovered or focused column; the others are dimmed. */
  activeIndex?: number | null;
};

const PARTIAL_OPACITY = 0.45;
const DIMMED_FACTOR = 0.5;

function lastIndexOfMax(buckets: CountedBucket[]): number {
  return buckets.reduce(
    (best, bucket, index) => (bucket.count >= buckets[best].count ? index : best),
    0,
  );
}

function barOpacity(bucket: CountedBucket, index: number, activeIndex: number | null): number {
  const base = bucket.isPartial ? PARTIAL_OPACITY : 1;
  const isDimmed = activeIndex !== null && index !== activeIndex;
  return isDimmed ? base * DIMMED_FACTOR : base;
}

/** The static column chart, used both on screen and in the exported image. */
export function ChartSvg({
  buckets,
  granularity,
  metric,
  width,
  height,
  activeIndex = null,
}: ChartSvgProps) {
  const plotWidth = width - CHART_MARGIN.left - CHART_MARGIN.right;
  const plotHeight = height - CHART_MARGIN.top - CHART_MARGIN.bottom;
  const maxCount = Math.max(0, ...buckets.map((bucket) => bucket.count));

  const { scale, ticks } = buildYAxis(maxCount, plotHeight);
  const { barWidth, centerOf } = buildBands(buckets.length, plotWidth);
  const labelIndices = pickLabelIndices(buckets.length, plotWidth, granularity);
  const peakIndex = lastIndexOfMax(buckets);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden
      className="block overflow-visible"
    >
      <g transform={`translate(${CHART_MARGIN.left},${CHART_MARGIN.top})`}>
        <YAxis
          ticks={ticks}
          scale={scale}
          plotWidth={plotWidth}
          plotHeight={plotHeight}
          title={yAxisTitle(metric, granularity)}
        />

        {buckets.map((bucket, index) => (
          <path
            key={bucket.start}
            d={columnPath(centerOf(index), scale(bucket.count), barWidth, plotHeight)}
            fill={METRIC_COLOR[metric]}
            opacity={barOpacity(bucket, index, activeIndex)}
          />
        ))}

        {maxCount > 0 ? (
          <text
            x={centerOf(peakIndex)}
            y={scale(maxCount) - 9}
            textAnchor="middle"
            className="font-sans text-[13px] font-semibold"
            fill={CHART_COLORS.ink}
          >
            {formatCount(maxCount)}
          </text>
        ) : null}

        <XAxis
          buckets={buckets}
          labelIndices={labelIndices}
          centerOf={centerOf}
          plotWidth={plotWidth}
          plotHeight={plotHeight}
          granularity={granularity}
          title={xAxisTitle(granularity)}
        />
      </g>
    </svg>
  );
}

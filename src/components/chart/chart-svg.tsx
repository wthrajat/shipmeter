import type { CountedBucket } from "@/lib/github/pr-series";
import { formatCount } from "@/lib/format";
import { METRIC_FILL_CLASS, METRIC_STROKE_CLASS } from "@/lib/metric-colors";
import { peakIndex } from "@/lib/series-stats";
import type { Granularity, MetricKey } from "@/lib/ranges";
import { XAxis, YAxis } from "./chart-axes";
import {
  buildBands,
  chartMargin,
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
  /** Exported images name both axes so they make sense on their own. */
  withAxisTitles?: boolean;
};

/** The bucket still filling up is drawn as an outline with a faint fill. */
const PARTIAL_FILL_OPACITY = 0.3;
const PARTIAL_STROKE_WIDTH = 1.5;
const DIMMED_OPACITY = 0.75;

function barStyle(bucket: CountedBucket, index: number, activeIndex: number | null) {
  const isDimmed = activeIndex !== null && index !== activeIndex;
  return {
    opacity: isDimmed ? DIMMED_OPACITY : 1,
    fillOpacity: bucket.isPartial ? PARTIAL_FILL_OPACITY : 1,
    strokeWidth: bucket.isPartial ? PARTIAL_STROKE_WIDTH : 0,
  };
}

/** The static column chart, used both on screen and in the exported image. */
export function ChartSvg({
  buckets,
  granularity,
  metric,
  width,
  height,
  activeIndex = null,
  withAxisTitles = false,
}: ChartSvgProps) {
  const margin = chartMargin(withAxisTitles);
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const maxCount = Math.max(0, ...buckets.map((bucket) => bucket.count));

  const { scale, ticks } = buildYAxis(maxCount, plotHeight);
  const { bandWidth, barWidth, centerOf } = buildBands(buckets.length, plotWidth);
  const labelIndices = pickLabelIndices(buckets.length, plotWidth, granularity);
  const peak = peakIndex(buckets.map((bucket) => bucket.count));

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden
      className="block overflow-visible"
    >
      <g transform={`translate(${margin.left},${margin.top})`}>
        <YAxis
          ticks={ticks}
          scale={scale}
          plotWidth={plotWidth}
          plotHeight={plotHeight}
          margin={margin}
          title={withAxisTitles ? yAxisTitle(metric, granularity) : undefined}
        />

        {activeIndex !== null ? (
          <rect
            x={centerOf(activeIndex) - bandWidth / 2}
            width={bandWidth}
            height={plotHeight}
            rx={4}
            className="fill-ink"
            opacity={0.06}
          />
        ) : null}

        {buckets.map((bucket, index) => (
          <path
            key={bucket.start}
            d={columnPath(centerOf(index), scale(bucket.count), barWidth, plotHeight)}
            className={`${METRIC_FILL_CLASS[metric]} ${METRIC_STROKE_CLASS[metric]}`}
            {...barStyle(bucket, index, activeIndex)}
          />
        ))}

        {maxCount > 0 ? (
          <text
            x={centerOf(peak)}
            y={scale(maxCount) - 9}
            textAnchor="middle"
            className="fill-ink font-sans text-[13px] font-semibold"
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
          margin={margin}
          title={withAxisTitles ? xAxisTitle(granularity) : undefined}
        />
      </g>
    </svg>
  );
}

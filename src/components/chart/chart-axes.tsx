import type { CountedBucket } from "@/lib/github/pr-series";
import { axisTickFormatter, formatMonth, formatShortDate, yearOf } from "@/lib/format";
import { CHART_COLORS } from "@/lib/palette";
import type { Granularity } from "@/lib/ranges";
import { CHART_MARGIN } from "./chart-geometry";

type YAxisProps = {
  ticks: number[];
  scale: (value: number) => number;
  plotWidth: number;
  plotHeight: number;
  title: string;
};

/** Gridlines, tick values, and the rotated axis title. */
export function YAxis({ ticks, scale, plotWidth, plotHeight, title }: YAxisProps) {
  const formatTick = axisTickFormatter(ticks[ticks.length - 1] ?? 0);

  return (
    <>
      {ticks.map((tick) => (
        <g key={tick} transform={`translate(0,${scale(tick)})`}>
          {tick > 0 ? <line x2={plotWidth} stroke={CHART_COLORS.grid} strokeWidth={1} /> : null}
          <text
            x={-12}
            dy="0.32em"
            textAnchor="end"
            className="font-mono text-[11px] tabular-nums"
            fill={CHART_COLORS.ink3}
          >
            {formatTick(tick)}
          </text>
        </g>
      ))}
      <text
        transform={`translate(${-CHART_MARGIN.left + 14},${plotHeight / 2}) rotate(-90)`}
        textAnchor="middle"
        className="font-sans text-[12px] font-medium"
        fill={CHART_COLORS.ink2}
      >
        {title}
      </text>
    </>
  );
}

type XAxisLabelProps = {
  bucket: CountedBucket;
  previous?: CountedBucket;
  granularity: Granularity;
};

/** "Nov 3" or "Jan", with the year underneath whenever it changes. */
function XAxisLabel({ bucket, previous, granularity }: XAxisLabelProps) {
  const primary =
    granularity === "month" ? formatMonth(bucket.start) : formatShortDate(bucket.start);
  const showYear = !previous || yearOf(previous.start) !== yearOf(bucket.start);

  return (
    <>
      <tspan x={0} dy={0} fill={CHART_COLORS.ink2}>
        {primary}
      </tspan>
      {showYear ? (
        <tspan x={0} dy={15} fill={CHART_COLORS.ink3}>
          {yearOf(bucket.start)}
        </tspan>
      ) : null}
    </>
  );
}

type XAxisProps = {
  buckets: CountedBucket[];
  labelIndices: number[];
  centerOf: (index: number) => number;
  plotWidth: number;
  plotHeight: number;
  granularity: Granularity;
  title: string;
};

/** Baseline, tick marks, date labels, and the axis title. */
export function XAxis({
  buckets,
  labelIndices,
  centerOf,
  plotWidth,
  plotHeight,
  granularity,
  title,
}: XAxisProps) {
  return (
    <>
      <line
        x2={plotWidth}
        y1={plotHeight}
        y2={plotHeight}
        stroke={CHART_COLORS.baseline}
        strokeWidth={1}
      />
      {labelIndices.map((index, position) => (
        <g key={buckets[index].start} transform={`translate(${centerOf(index)},${plotHeight})`}>
          <line y2={5} stroke={CHART_COLORS.baseline} strokeWidth={1} />
          <text y={20} textAnchor="middle" className="font-mono text-[11px]">
            <XAxisLabel
              bucket={buckets[index]}
              previous={position > 0 ? buckets[labelIndices[position - 1]] : undefined}
              granularity={granularity}
            />
          </text>
        </g>
      ))}
      <text
        x={plotWidth / 2}
        y={plotHeight + CHART_MARGIN.bottom - 6}
        textAnchor="middle"
        className="font-sans text-[12px] font-medium"
        fill={CHART_COLORS.ink2}
      >
        {title}
      </text>
    </>
  );
}

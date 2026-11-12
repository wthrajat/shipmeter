"use client";

import { type KeyboardEvent, type PointerEvent, useState } from "react";

import type { CountedBucket } from "@/lib/github/pr-series";
import { GRANULARITY_NOUN, formatBucket, formatCount } from "@/lib/format";
import { METRIC_LABEL, type Granularity, type MetricKey } from "@/lib/ranges";
import { buildBands, buildYAxis, chartMargin } from "./chart-geometry";
import { ChartSvg } from "./chart-svg";
import { ChartTooltip } from "./chart-tooltip";
import { useElementWidth } from "./use-element-width";

type PrChartProps = {
  buckets: CountedBucket[];
  granularity: Granularity;
  metric: MetricKey;
  height: number;
  description: string;
};

function describeBucket(
  bucket: CountedBucket,
  granularity: Granularity,
  metric: MetricKey,
): string {
  const progress = bucket.isPartial ? `, ${GRANULARITY_NOUN[granularity]} in progress` : "";
  return `${formatBucket(bucket, granularity)}: ${formatCount(bucket.count)} ${METRIC_LABEL[metric].verb}${progress}`;
}

function nextIndex(key: string, current: number | null, count: number): number | null {
  const last = count - 1;
  if (key === "Home") return 0;
  if (key === "End") return last;
  if (key === "ArrowLeft") return current === null ? last : Math.max(0, current - 1);
  if (key === "ArrowRight") return current === null ? last : Math.min(last, current + 1);
  return null;
}

export function PrChart({ buckets, granularity, metric, height, description }: PrChartProps) {
  const [containerRef, width] = useElementWidth<HTMLDivElement>();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const margin = chartMargin(false);
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const { bandWidth, centerOf } = buildBands(buckets.length, plotWidth);
  const maxCount = Math.max(0, ...buckets.map((bucket) => bucket.count));
  const yScale = buildYAxis(maxCount, plotHeight).scale;

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const plotX = event.clientX - bounds.left - margin.left;
    const index = Math.floor(plotX / bandWidth);
    setActiveIndex(index >= 0 && index < buckets.length ? index : null);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = nextIndex(event.key, activeIndex, buckets.length);
    if (index === null) return;
    event.preventDefault();
    setActiveIndex(index);
  }

  const active = activeIndex === null ? null : buckets[activeIndex];

  return (
    <div
      ref={containerRef}
      role="group"
      tabIndex={0}
      aria-label={`${description}. Use the arrow keys to read each ${GRANULARITY_NOUN[granularity]}.`}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setActiveIndex(null)}
      onKeyDown={handleKeyDown}
      onBlur={() => setActiveIndex(null)}
      className="relative w-full touch-pan-y rounded-sm outline-offset-4"
      style={{ height }}
    >
      {width > 0 ? (
        <ChartSvg
          buckets={buckets}
          granularity={granularity}
          metric={metric}
          width={width}
          height={height}
          activeIndex={activeIndex}
        />
      ) : null}

      {active && activeIndex !== null && width > 0 ? (
        <ChartTooltip
          bucket={active}
          granularity={granularity}
          metric={metric}
          barCenter={margin.left + centerOf(activeIndex)}
          bandWidth={bandWidth}
          barTop={margin.top + yScale(active.count)}
          containerWidth={width}
        />
      ) : null}

      <p className="sr-only" aria-live="polite">
        {active ? describeBucket(active, granularity, metric) : ""}
      </p>
    </div>
  );
}

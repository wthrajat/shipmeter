import { scaleLinear } from "d3-scale";

import type { Granularity } from "@/lib/ranges";

export type ChartMargin = { top: number; right: number; bottom: number; left: number };

/** Exported images carry axis titles so they stand on their own. */
const MARGIN_WITH_AXIS_TITLES: ChartMargin = { top: 36, right: 12, bottom: 64, left: 76 };
/** On screen the card around the chart already says what it shows. */
const MARGIN_COMPACT: ChartMargin = { top: 28, right: 8, bottom: 40, left: 44 };

export function chartMargin(withAxisTitles: boolean): ChartMargin {
  return withAxisTitles ? MARGIN_WITH_AXIS_TITLES : MARGIN_COMPACT;
}

const MAX_BAR_WIDTH = 44;
const BAR_SHARE_OF_BAND = 0.74;
const CORNER_RADIUS = 6;
const Y_TICK_TARGET = 5;

/** Minimum horizontal room for one x-axis label, per granularity. */
const LABEL_SPACING: Record<Granularity, number> = { day: 54, week: 54, month: 36 };

export function buildYAxis(maxValue: number, plotHeight: number) {
  const scale = scaleLinear()
    .domain([0, Math.max(maxValue, 4)])
    .range([plotHeight, 0])
    .nice(Y_TICK_TARGET);
  const ticks = scale.ticks(Y_TICK_TARGET).filter(Number.isInteger);
  return { scale, ticks };
}

export function buildBands(count: number, plotWidth: number) {
  const bandWidth = plotWidth / Math.max(count, 1);
  const barWidth = Math.max(2, Math.min(MAX_BAR_WIDTH, bandWidth * BAR_SHARE_OF_BAND));
  const centerOf = (index: number) => bandWidth * index + bandWidth / 2;
  return { bandWidth, barWidth, centerOf };
}

/** A column with a 4px rounded data-end and a square baseline. */
export function columnPath(centerX: number, top: number, width: number, baseline: number): string {
  const height = baseline - top;
  if (height <= 0) return "";
  const radius = Math.min(CORNER_RADIUS, width / 4, height);
  const left = centerX - width / 2;
  const right = centerX + width / 2;

  return [
    `M${left},${baseline}`,
    `V${top + radius}`,
    `Q${left},${top} ${left + radius},${top}`,
    `H${right - radius}`,
    `Q${right},${top} ${right},${top + radius}`,
    `V${baseline}`,
    "Z",
  ].join(" ");
}

/** Which buckets get an x-axis label; counts back from the latest so it is always labeled. */
export function pickLabelIndices(
  count: number,
  plotWidth: number,
  granularity: Granularity,
): number[] {
  const labelsThatFit = Math.max(1, Math.floor(plotWidth / LABEL_SPACING[granularity]));
  const step = Math.max(1, Math.ceil(count / labelsThatFit));
  const indices: number[] = [];
  for (let index = count - 1; index >= 0; index -= step) indices.unshift(index);
  return indices;
}

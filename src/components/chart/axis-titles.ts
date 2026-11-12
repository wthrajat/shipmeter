import type { Granularity, MetricKey } from "@/lib/ranges";

const X_AXIS_TITLE: Record<Granularity, string> = {
  day: "Day (UTC)",
  week: "Week starting Monday (UTC)",
  month: "Month (UTC)",
};

export function xAxisTitle(granularity: Granularity): string {
  return X_AXIS_TITLE[granularity];
}

export function yAxisTitle(metric: MetricKey, granularity: Granularity): string {
  const verb = metric === "merged" ? "Merged" : "Opened";
  return `${verb} PRs per ${granularity}`;
}

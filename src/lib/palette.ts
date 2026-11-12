import type { MetricKey } from "./ranges";

/**
 * Literal hex values for SVG marks, mirrored from globals.css so exported
 * images never depend on CSS variables resolving inside the capture.
 */
export const CHART_COLORS = {
  paper: "#e7ecf0",
  surface: "#f8fafb",
  ink: "#0e1a2b",
  ink2: "#485467",
  ink3: "#5f6b7c",
  grid: "#e2e8ed",
  baseline: "#9aa5b1",
} as const;

export const METRIC_COLOR: Record<MetricKey, string> = {
  merged: "#e4531c",
  opened: "#2f55d4",
};

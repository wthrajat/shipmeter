import type { MetricKey } from "./ranges";

/** Full class names so Tailwind can see them; the colors live in globals.css. */
export const METRIC_FILL_CLASS: Record<MetricKey, string> = {
  merged: "fill-merged",
  opened: "fill-opened",
};

export const METRIC_BG_CLASS: Record<MetricKey, string> = {
  merged: "bg-merged",
  opened: "bg-opened",
};

export const METRIC_TEXT_CLASS: Record<MetricKey, string> = {
  merged: "text-merged",
  opened: "text-opened",
};

export const METRIC_STROKE_CLASS: Record<MetricKey, string> = {
  merged: "stroke-merged",
  opened: "stroke-opened",
};

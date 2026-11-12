"use client";

import { usePathname } from "next/navigation";
import { useOptimistic } from "react";

import { MetricIcon } from "@/components/metric-icon";
import {
  METRIC_KEYS,
  METRIC_LABEL,
  type MetricKey,
  RANGE_CONFIG,
  RANGE_KEYS,
  type RangeKey,
  type TimeView,
  viewSearchParams,
  weeksAllowed,
} from "@/lib/ranges";
import { useReportNavigation } from "./report-navigation";
import { SegmentedControl } from "./segmented-control";
import { WeeklyToggle } from "./weekly-toggle";

type ReportControlsProps = {
  metric: MetricKey;
  view: TimeView;
};

/** Only the selected metric's icon wears its color, so the eye lands on the active choice. */
function metricOptions(selected: MetricKey) {
  return METRIC_KEYS.map((key) => ({
    value: key,
    label: key === "merged" ? "Merged" : "Opened",
    title: METRIC_LABEL[key].noun,
    icon: <MetricIcon metric={key} muted={key !== selected} />,
  }));
}

const RANGE_OPTIONS = RANGE_KEYS.map((key) => ({
  value: key,
  label: RANGE_CONFIG[key].shortLabel,
  title: `Last ${RANGE_CONFIG[key].longLabel}`,
}));

type Selection = { metric: MetricKey; range: RangeKey; weekly: boolean };

/** Weeks only survive on ranges that allow them; longer ranges fall back to months. */
function viewFor({ range, weekly }: Selection): TimeView {
  const granularity =
    weekly && weeksAllowed(range) ? "week" : RANGE_CONFIG[range].defaultGranularity;
  return { range, granularity };
}

export function ReportControls({ metric, view }: ReportControlsProps) {
  const pathname = usePathname();
  const { navigate } = useReportNavigation();
  // Show the new selection right away; the server props catch up when the data arrives.
  const [selection, setSelection] = useOptimistic<Selection>({
    metric,
    range: view.range,
    weekly: view.granularity === "week",
  });

  function update(change: Partial<Selection>) {
    const merged = { ...selection, ...change };
    const next = { ...merged, weekly: viewFor(merged).granularity === "week" };
    const params = viewSearchParams(next.metric, viewFor(next));
    navigate(`${pathname}?${params}`, () => setSelection(next));
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <SegmentedControl
        legend="Pull requests"
        options={metricOptions(selection.metric)}
        value={selection.metric}
        onChange={(value) => update({ metric: value })}
      />
      <SegmentedControl
        legend="Time range"
        options={RANGE_OPTIONS}
        value={selection.range}
        onChange={(value) => update({ range: value })}
      />
      <WeeklyToggle
        pressed={selection.weekly}
        disabled={!weeksAllowed(selection.range)}
        onToggle={() => update({ weekly: !selection.weekly })}
      />
    </div>
  );
}

"use client";

import { usePathname } from "next/navigation";
import { useOptimistic } from "react";

import {
  METRIC_LABEL,
  type MetricKey,
  RANGE_CONFIG,
  RANGE_KEYS,
  type RangeKey,
} from "@/lib/ranges";
import { useReportNavigation } from "./report-navigation";
import { SegmentedControl } from "./segmented-control";

type ReportControlsProps = {
  metric: MetricKey;
  range: RangeKey;
};

const METRIC_OPTIONS = [
  { value: "merged" as const, label: "Merged", title: METRIC_LABEL.merged.noun },
  { value: "opened" as const, label: "Opened", title: METRIC_LABEL.opened.noun },
];

const RANGE_OPTIONS = RANGE_KEYS.map((key) => ({
  value: key,
  label: RANGE_CONFIG[key].shortLabel,
  title: `Last ${RANGE_CONFIG[key].longLabel}`,
}));

export function ReportControls({ metric, range }: ReportControlsProps) {
  const pathname = usePathname();
  const { navigate } = useReportNavigation();
  // Show the new selection right away; the server props catch up when the data arrives.
  const [selection, setSelection] = useOptimistic({ metric, range });

  function update(change: { metric?: MetricKey; range?: RangeKey }) {
    const next = { ...selection, ...change };
    const params = new URLSearchParams({ range: next.range, metric: next.metric });
    navigate(`${pathname}?${params}`, () => setSelection(next));
  }

  return (
    <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
      <SegmentedControl
        legend="Pull requests"
        options={METRIC_OPTIONS}
        value={selection.metric}
        onChange={(value) => update({ metric: value })}
      />
      <SegmentedControl
        legend="Time range"
        options={RANGE_OPTIONS}
        value={selection.range}
        onChange={(value) => update({ range: value })}
      />
    </div>
  );
}

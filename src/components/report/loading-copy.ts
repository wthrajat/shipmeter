import { formatCount } from "@/lib/format";
import { CANDIDATE_COUNT, type LeaderboardPlan } from "@/lib/github/leaderboard/plan";
import {
  METRIC_LABEL,
  type MetricKey,
  RANGE_CONFIG,
  type TimeView,
  bucketCount,
  parseMetric,
  parseTimeView,
} from "@/lib/ranges";
import { targetFromParams, targetLabel } from "@/lib/target";

export type LoadingStep = {
  label: string;
  /** How long the step shows before the next one. The last step stays until loading ends. */
  durationMs: number;
};

type ReportStepsInput = {
  /** Null when the name isn't known yet. */
  label: string | null;
  metric: MetricKey;
  view: TimeView;
  /** First visits also connect and look up the name; range switches skip that. */
  includeLookup: boolean;
};

export function reportLoadingSteps({
  label,
  metric,
  view,
  includeLookup,
}: ReportStepsInput): LoadingStep[] {
  const { longLabel } = RANGE_CONFIG[view.range];
  const lookup = [
    { label: "Connecting to the GitHub API", durationMs: 500 },
    { label: label ? `Looking up ${label}` : "Looking up the account", durationMs: 700 },
  ];

  return [
    ...(includeLookup ? lookup : []),
    { label: `Checking the ${longLabel} before, to compare`, durationMs: 900 },
    {
      label: `Counting ${METRIC_LABEL[metric].verb} PRs across ${bucketCount(view)} ${view.granularity}s`,
      durationMs: 0,
    },
  ];
}

/** Reads the name, metric, and view from a report URL like /vercel/next.js?range=6m&by=week. */
export function reportStepsForUrl(url: URL, includeLookup: boolean): LoadingStep[] {
  const [owner, repo] = url.pathname.split("/").filter(Boolean);
  const target = owner ? targetFromParams(owner, repo) : null;

  return reportLoadingSteps({
    label: target ? targetLabel(target) : null,
    metric: parseMetric(url.searchParams.get("metric") ?? undefined),
    view: parseTimeView(
      url.searchParams.get("range") ?? undefined,
      url.searchParams.get("by") ?? undefined,
    ),
    includeLookup,
  });
}

export function leaderboardLoadingSteps(plan: LeaderboardPlan, total: number): LoadingStep[] {
  if (plan.mode === "exact") {
    return [
      { label: "Splitting the period into chunks GitHub can search", durationMs: 700 },
      { label: `Reading all ${formatCount(total)} PRs, 100 at a time`, durationMs: 0 },
    ];
  }

  return [
    { label: "Sampling PRs from across the period", durationMs: 4000 },
    { label: `Picking the ${CANDIDATE_COUNT} likeliest top authors`, durationMs: 1500 },
    { label: "Counting each of their PRs exactly", durationMs: 0 },
  ];
}

export const SLOW_REPORT_HINT =
  "The first look at a big org takes a few seconds. After that it's cached.";

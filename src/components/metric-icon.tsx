import { GitMergeIcon, GitPullRequestIcon } from "@primer/octicons-react";

import { METRIC_TEXT_CLASS } from "@/lib/metric-colors";
import type { MetricKey } from "@/lib/ranges";

const ICON_BY_METRIC = { merged: GitMergeIcon, opened: GitPullRequestIcon };

/** GitHub's own merged and open pull request icons, in their state colors. */
export function MetricIcon({ metric, muted = false }: { metric: MetricKey; muted?: boolean }) {
  const MetricGlyph = ICON_BY_METRIC[metric];
  const color = muted ? "text-ink-3" : METRIC_TEXT_CLASS[metric];
  return <MetricGlyph size={16} className={`shrink-0 ${color}`} />;
}

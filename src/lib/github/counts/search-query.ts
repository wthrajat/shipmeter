import type { DateSpan, MetricKey } from "@/lib/ranges";
import { type Target, targetSearchQualifier } from "@/lib/target";

/** A GitHub issue-search query string, e.g. `repo:a/b is:pr is:merged merged:…`. */
export function prSearchQuery(
  target: Target,
  metric: MetricKey,
  span: DateSpan,
  extraQualifiers: string[] = [],
): string {
  const dateRange = `${span.start}..${span.end}`;
  const metricQualifier =
    metric === "merged" ? `is:merged merged:${dateRange}` : `created:${dateRange}`;

  return [targetSearchQualifier(target), "is:pr", metricQualifier, ...extraQualifiers].join(" ");
}

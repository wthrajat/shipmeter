import { formatTime } from "@/lib/format";
import { planLeaderboard } from "@/lib/github/leaderboard/plan";
import { ContributorsPanel } from "./contributors-panel";
import { DataTable } from "./data-table";
import { ManifestCard } from "./manifest-card";
import { ReportControls } from "./report-controls";
import { PendingFade, ReportNavigationProvider } from "./report-navigation";
import type { ReportData } from "./report-types";
import { ShareActions } from "./share-actions";
import { StatTiles } from "./stat-tiles";

export function ReportView({ resolved, series }: ReportData) {
  const plan = planLeaderboard(series.buckets.map((bucket) => bucket.count));
  const contributorsKey = [resolved.label, series.metric, series.range].join(":");
  // A person's leaderboard would only ever list themselves.
  const showContributors = resolved.target.kind !== "person";

  return (
    <ReportNavigationProvider>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <ReportControls metric={series.metric} range={series.range} />
          <ShareActions resolved={resolved} series={series} />
        </div>

        <PendingFade>
          <div className="flex flex-col gap-6">
            <ManifestCard resolved={resolved} series={series} variant="screen" />
            <StatTiles series={series} />
            <DataTable series={series} />
            {showContributors ? (
              <ContributorsPanel
                key={contributorsKey}
                targetLabel={resolved.label}
                metric={series.metric}
                range={series.range}
                total={series.total}
                plan={plan}
                requestsRemaining={series.rateLimit?.remaining ?? null}
              />
            ) : null}
          </div>
        </PendingFade>

        {series.rateLimit ? (
          <p className="caption tracking-normal normal-case">
            GitHub API budget: {series.rateLimit.remaining.toLocaleString("en-US")} of{" "}
            {series.rateLimit.limit.toLocaleString("en-US")} requests left, resets at{" "}
            {formatTime(series.rateLimit.resetAt)}.
          </p>
        ) : null}
      </div>
    </ReportNavigationProvider>
  );
}

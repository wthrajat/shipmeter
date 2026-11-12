import { planLeaderboard } from "@/lib/github/leaderboard/plan";
import { ContributorsPanel } from "./contributors-panel";
import { ReportCard } from "./report-card";
import { ReportControls } from "./report-controls";
import { ReportDetails } from "./report-details";
import { PendingFade, ReportNavigationProvider } from "./report-navigation";
import type { ReportData } from "./report-types";
import { ShareActions } from "./share-actions";
import { StatTiles } from "./stat-tiles";

export function ReportView({ resolved, series }: ReportData) {
  const plan = planLeaderboard(series.buckets.map((bucket) => bucket.count));
  const view = { range: series.range, granularity: series.granularity };
  const contributorsKey = [resolved.label, series.metric, series.range, series.granularity].join(
    ":",
  );
  // A person's leaderboard would only ever list themselves.
  const showContributors = resolved.target.kind !== "person";

  return (
    <ReportNavigationProvider>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ReportControls metric={series.metric} view={view} />
          <ShareActions resolved={resolved} series={series} />
        </div>

        <PendingFade>
          <div className="flex flex-col gap-6">
            <ReportCard resolved={resolved} series={series} variant="screen" />
            <StatTiles series={series} />
            {showContributors ? (
              <ContributorsPanel
                key={contributorsKey}
                targetLabel={resolved.label}
                metric={series.metric}
                view={view}
                total={series.total}
                plan={plan}
              />
            ) : null}
          </div>
        </PendingFade>

        <ReportDetails resolved={resolved} series={series} />
      </div>
    </ReportNavigationProvider>
  );
}

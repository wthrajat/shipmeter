import type { PrSeries } from "@/lib/github/pr-series";
import type { ResolvedTarget } from "@/lib/github/resolve-target";

/** Everything the client-side report needs, already fetched on the server. */
export type ReportData = {
  resolved: ResolvedTarget;
  series: PrSeries;
};

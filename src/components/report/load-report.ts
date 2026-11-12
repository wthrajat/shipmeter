import { connection } from "next/server";

import { utcToday } from "@/lib/dates";
import { type SerializedGithubError, serializeGithubError } from "@/lib/github/api/errors";
import { getPrSeries } from "@/lib/github/pr-series";
import { resolveTarget } from "@/lib/github/resolve-target";
import { parseMetric, parseTimeView } from "@/lib/ranges";
import { targetFromParams, targetLabel } from "@/lib/target";
import type { ReportData } from "./report-types";

type RouteParams = { owner: string; repo?: string };
type RouteSearchParams = Record<string, string | string[] | undefined>;

export type ReportPageProps = {
  params: Promise<RouteParams>;
  searchParams: Promise<RouteSearchParams>;
};

export type ReportResult =
  | { kind: "ready"; data: ReportData }
  | { kind: "invalid"; input: string }
  | { kind: "missing"; label: string }
  | { kind: "error"; error: SerializedGithubError };

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function loadReport({ params, searchParams }: ReportPageProps): Promise<ReportResult> {
  // Counts depend on today's date and live GitHub data, so always render per request.
  await connection();
  const { owner, repo } = await params;
  const query = await searchParams;
  const target = targetFromParams(owner, repo);
  if (!target) return { kind: "invalid", input: repo ? `${owner}/${repo}` : owner };

  try {
    const resolved = await resolveTarget(target);
    if (!resolved) return { kind: "missing", label: targetLabel(target) };

    const metric = parseMetric(firstValue(query.metric));
    const view = parseTimeView(firstValue(query.range), firstValue(query.by));
    const series = await getPrSeries(resolved.target, metric, view, utcToday());
    return { kind: "ready", data: { resolved, series } };
  } catch (error) {
    return { kind: "error", error: serializeGithubError(error) };
  }
}

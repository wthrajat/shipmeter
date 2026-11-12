import type { NextRequest } from "next/server";

import { utcToday } from "@/lib/dates";
import { getLeaderboard } from "@/lib/github/leaderboard/get-leaderboard";
import { serializeGithubError } from "@/lib/github/api/errors";
import { resolveTarget } from "@/lib/github/resolve-target";
import { parseMetric, parseTimeView } from "@/lib/ranges";
import { parseTarget } from "@/lib/target";

const STATUS_BY_CODE = {
  "missing-token": 500,
  unauthorized: 502,
  "rate-limited": 429,
  timeout: 504,
  "not-found": 404,
  upstream: 502,
} as const;

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const target = parseTarget(params.get("target") ?? "");
  if (!target) {
    const error = { code: "not-found", message: "That isn't a GitHub account or repository." };
    return Response.json({ error }, { status: 400 });
  }

  const metric = parseMetric(params.get("metric") ?? undefined);
  const view = parseTimeView(params.get("range") ?? undefined, params.get("by") ?? undefined);

  try {
    // Search only accepts current names, so follow renames and transfers first.
    const resolved = await resolveTarget(target);
    if (!resolved) {
      const error = {
        code: "not-found",
        message: "No GitHub account or repository has that name.",
      };
      return Response.json({ error }, { status: 404 });
    }
    const leaderboard = await getLeaderboard(resolved.target, metric, view, utcToday());
    return Response.json({ leaderboard });
  } catch (caught) {
    const error = serializeGithubError(caught);
    return Response.json({ error }, { status: STATUS_BY_CODE[error.code] });
  }
}

"use client";

import { useState } from "react";

import type { Leaderboard } from "@/lib/github/leaderboard/get-leaderboard";
import type { SerializedGithubError } from "@/lib/github/api/errors";
import type { LeaderboardPlan } from "@/lib/github/leaderboard/plan";
import { formatCount } from "@/lib/format";
import { METRIC_LABEL, type MetricKey, type RangeKey } from "@/lib/ranges";
import { LeaderboardList } from "./leaderboard-list";

type ContributorsPanelProps = {
  targetLabel: string;
  metric: MetricKey;
  range: RangeKey;
  total: number;
  plan: LeaderboardPlan;
  requestsRemaining: number | null;
};

type PanelState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "loaded"; leaderboard: Leaderboard }
  | { status: "failed"; error: SerializedGithubError };

async function fetchLeaderboard(targetLabel: string, metric: MetricKey, range: RangeKey) {
  const params = new URLSearchParams({ target: targetLabel, metric, range });
  const response = await fetch(`/api/contributors?${params}`);
  const body = (await response.json()) as {
    leaderboard?: Leaderboard;
    error?: SerializedGithubError;
  };
  if (body.leaderboard) return body.leaderboard;
  throw body.error ?? { code: "upstream", message: "GitHub didn't return a leaderboard." };
}

export function ContributorsPanel(props: ContributorsPanelProps) {
  const [state, setState] = useState<PanelState>({ status: "idle" });

  async function load() {
    setState({ status: "loading" });
    try {
      const leaderboard = await fetchLeaderboard(props.targetLabel, props.metric, props.range);
      setState({ status: "loaded", leaderboard });
    } catch (error) {
      setState({ status: "failed", error: error as SerializedGithubError });
    }
  }

  return (
    <section
      aria-labelledby="contributors-heading"
      className="rounded-lg border border-ink bg-card"
    >
      <header className="border-b border-rule px-5 py-4 sm:px-8">
        <p className="caption">Crew</p>
        <h2 id="contributors-heading" className="mt-1 text-xl font-semibold text-ink">
          Top contributors
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-2">
          Ranks the authors of the {formatCount(props.total)} PRs {METRIC_LABEL[props.metric].verb}{" "}
          in this period.
        </p>
      </header>

      <div className="px-5 py-5 sm:px-8">
        {state.status === "loaded" ? (
          <LeaderboardList leaderboard={state.leaderboard} metric={props.metric} />
        ) : (
          <LoadPrompt {...props} state={state} onLoad={load} />
        )}
      </div>
    </section>
  );
}

function LoadPrompt({
  plan,
  total,
  requestsRemaining,
  state,
  onLoad,
}: ContributorsPanelProps & {
  state: PanelState;
  onLoad: () => void;
}) {
  const isLoading = state.status === "loading";
  const budget =
    requestsRemaining === null ? "" : ` You have ${formatCount(requestsRemaining)} left this hour.`;

  return (
    <div className="flex flex-col gap-4">
      <p className="max-w-2xl text-sm leading-relaxed text-ink-2">
        {plan.mode === "exact"
          ? `Reads all ${formatCount(total)} PRs, so the ranking is exact.`
          : `With ${formatCount(total)} PRs, reading every one would take too long. The ranking is estimated: it samples PRs from across the period to find likely top authors, then counts each of their PRs exactly.`}{" "}
        Uses about {formatCount(plan.estimatedRequests)} GitHub API requests.{budget}
      </p>

      {state.status === "failed" ? (
        <p role="alert" className="text-sm text-bad">
          {state.error.message}
        </p>
      ) : null}

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onLoad}
          disabled={isLoading}
          className="rounded-md border border-ink bg-ink px-4 py-2 text-sm font-medium text-card shadow-[3px_3px_0_0_var(--color-signal)] transition-colors hover:bg-ink-2 disabled:cursor-progress disabled:opacity-70"
        >
          {isLoading
            ? "Loading contributors…"
            : state.status === "failed"
              ? "Try again"
              : "Load contributor leaderboard"}
        </button>
        {isLoading ? (
          <span className="caption tracking-normal normal-case">
            This can take a minute on big organizations.
          </span>
        ) : null}
      </div>
    </div>
  );
}

"use client";

import { PeopleIcon, SyncIcon } from "@primer/octicons-react";
import { useState } from "react";

import { Button } from "@/components/button";

import type { Leaderboard } from "@/lib/github/leaderboard/get-leaderboard";
import type { SerializedGithubError } from "@/lib/github/api/errors";
import type { LeaderboardPlan } from "@/lib/github/leaderboard/plan";
import { type MetricKey, type TimeView, viewSearchParams } from "@/lib/ranges";
import { LeaderboardList } from "./leaderboard-list";
import { leaderboardLoadingSteps } from "./loading-copy";
import { LoadingSteps } from "./loading-steps";

type ContributorsPanelProps = {
  targetLabel: string;
  metric: MetricKey;
  view: TimeView;
  total: number;
  plan: LeaderboardPlan;
};

type PanelState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "loaded"; leaderboard: Leaderboard }
  | { status: "failed"; error: SerializedGithubError };

async function fetchLeaderboard(targetLabel: string, metric: MetricKey, view: TimeView) {
  const params = viewSearchParams(metric, view);
  params.set("target", targetLabel);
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
      const leaderboard = await fetchLeaderboard(props.targetLabel, props.metric, props.view);
      setState({ status: "loaded", leaderboard });
    } catch (error) {
      setState({ status: "failed", error: error as SerializedGithubError });
    }
  }

  const isLoading = state.status === "loading";

  return (
    <section
      aria-labelledby="contributors-heading"
      className="rounded-md border border-rule bg-card shadow-resting"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
        <div>
          <h2 id="contributors-heading" className="flex items-center gap-2 font-semibold text-ink">
            <PeopleIcon size={16} className="text-ink-3" />
            Top contributors
          </h2>
          {state.status === "loaded" ? null : (
            <p className="mt-0.5 caption">{PANEL_SUMMARY[props.metric]}</p>
          )}
        </div>
        {state.status === "loaded" ? null : (
          <Button
            icon={state.status === "failed" ? SyncIcon : PeopleIcon}
            onClick={load}
            disabled={isLoading}
          >
            {state.status === "failed" ? "Try again" : "Load leaderboard"}
          </Button>
        )}
      </header>

      {state.status === "idle" ? null : (
        <div className="border-t border-rule px-5 py-4 sm:px-6">
          {state.status === "loaded" ? (
            <LeaderboardList leaderboard={state.leaderboard} metric={props.metric} />
          ) : state.status === "failed" ? (
            <p role="alert" className="text-sm text-danger">
              {state.error.message}
            </p>
          ) : (
            <LoadingSteps
              steps={leaderboardLoadingSteps(props.plan, props.total)}
              slowHint="Big orgs can take up to a minute."
            />
          )}
        </div>
      )}
    </section>
  );
}

const PANEL_SUMMARY: Record<MetricKey, string> = {
  merged: "See who got the most PRs merged in this period.",
  opened: "See who opened the most PRs in this period.",
};

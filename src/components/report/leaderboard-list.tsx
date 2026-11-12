"use client";

import Image from "next/image";
import { useState } from "react";

import type { Contributor, Leaderboard } from "@/lib/github/leaderboard/get-leaderboard";
import { formatCount } from "@/lib/format";
import { METRIC_COLOR } from "@/lib/palette";
import type { MetricKey } from "@/lib/ranges";

const PAGE_SIZE = 10;

export function LeaderboardList({
  leaderboard,
  metric,
}: {
  leaderboard: Leaderboard;
  metric: MetricKey;
}) {
  const [hideBots, setHideBots] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const botCount = leaderboard.contributors.filter((contributor) => contributor.isBot).length;
  const shown = hideBots
    ? leaderboard.contributors.filter((contributor) => !contributor.isBot)
    : leaderboard.contributors;
  const visible = shown.slice(0, visibleCount);
  const topCount = shown[0]?.count ?? 0;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="caption tracking-normal normal-case">
          {leaderboard.mode === "exact"
            ? "Exact counts from every PR."
            : "Estimated ranking, exact counts per person."}{" "}
          Used {formatCount(leaderboard.requestsUsed)} API requests.
        </p>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-2">
          <input
            type="checkbox"
            checked={hideBots}
            onChange={(event) => setHideBots(event.target.checked)}
            className="size-4 accent-ink"
          />
          Hide bots{botCount ? ` (${botCount})` : ""}
        </label>
      </div>

      {visible.length === 0 ? (
        <p className="text-sm text-ink-2">No PR authors found in this period.</p>
      ) : (
        <ol className="divide-y divide-grid">
          {visible.map((contributor, index) => (
            <ContributorRow
              key={contributor.login}
              rank={index + 1}
              contributor={contributor}
              share={leaderboard.total ? contributor.count / leaderboard.total : 0}
              barFraction={topCount ? contributor.count / topCount : 0}
              color={METRIC_COLOR[metric]}
            />
          ))}
        </ol>
      )}

      {shown.length > visibleCount ? (
        <button
          type="button"
          onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
          className="mt-4 rounded-md border border-ink px-3 py-1.5 text-sm font-medium text-ink hover:bg-paper"
        >
          Show {Math.min(PAGE_SIZE, shown.length - visibleCount)} more
        </button>
      ) : null}
    </div>
  );
}

function ContributorRow({
  rank,
  contributor,
  share,
  barFraction,
  color,
}: {
  rank: number;
  contributor: Contributor;
  share: number;
  barFraction: number;
  color: string;
}) {
  return (
    <li className="grid grid-cols-[2rem_2rem_1fr_auto] items-center gap-x-3 py-2.5 sm:grid-cols-[2rem_2rem_minmax(8rem,14rem)_1fr_auto]">
      <span className="font-mono text-xs text-ink-3 tabular-nums">
        {String(rank).padStart(2, "0")}
      </span>
      <Image
        src={contributor.avatarUrl}
        alt=""
        width={32}
        height={32}
        className="size-8 rounded-full border border-rule"
      />
      <a
        href={contributor.url}
        target="_blank"
        rel="noreferrer"
        className="min-w-0 truncate font-medium text-ink hover:underline"
      >
        {contributor.login}
        {contributor.isBot ? (
          <span className="ml-2 rounded border border-rule px-1 py-px caption">bot</span>
        ) : null}
      </a>
      <span aria-hidden className="hidden h-2 rounded-full bg-grid sm:block">
        <span
          className="block h-full rounded-full"
          style={{ width: `${barFraction * 100}%`, background: color }}
        />
      </span>
      <span className="text-right text-sm text-ink">
        <span className="font-mono tabular-nums">{formatCount(contributor.count)}</span>
        <span className="ml-2 inline-block w-12 font-mono text-xs text-ink-3 tabular-nums">
          {(share * 100).toFixed(1)}%
        </span>
      </span>
    </li>
  );
}

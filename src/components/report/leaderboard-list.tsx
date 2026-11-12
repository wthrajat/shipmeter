"use client";

import { ChevronDownIcon } from "@primer/octicons-react";
import Image from "next/image";
import { useState } from "react";

import type { Contributor, Leaderboard } from "@/lib/github/leaderboard/get-leaderboard";
import { Button } from "@/components/button";
import { formatCount } from "@/lib/format";
import { METRIC_BG_CLASS } from "@/lib/metric-colors";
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
        <p className="caption">
          {leaderboard.mode === "exact"
            ? "Counted from every PR."
            : "Top names found from a sample of PRs. Each count is exact."}
        </p>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-2">
          <input
            type="checkbox"
            checked={hideBots}
            onChange={(event) => setHideBots(event.target.checked)}
            className="size-4 accent-accent"
          />
          Hide bots{botCount ? ` (${botCount})` : ""}
        </label>
      </div>

      {visible.length === 0 ? (
        <p className="text-sm text-ink-2">No PR authors found in this period.</p>
      ) : (
        <ol className="grid grid-cols-[1.5rem_2rem_1fr_3rem_3.5rem] gap-x-3 divide-y divide-grid sm:grid-cols-[1.5rem_2rem_minmax(8rem,14rem)_1fr_3rem_3.5rem]">
          {visible.map((contributor, index) => (
            <ContributorRow
              key={contributor.login}
              rank={index + 1}
              contributor={contributor}
              share={leaderboard.total ? contributor.count / leaderboard.total : 0}
              barFraction={topCount ? contributor.count / topCount : 0}
              barClass={METRIC_BG_CLASS[metric]}
            />
          ))}
        </ol>
      )}

      {shown.length > visibleCount ? (
        <Button
          icon={ChevronDownIcon}
          onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
          className="mt-4"
        >
          Show {Math.min(PAGE_SIZE, shown.length - visibleCount)} more
        </Button>
      ) : null}
    </div>
  );
}

function ContributorRow({
  rank,
  contributor,
  share,
  barFraction,
  barClass,
}: {
  rank: number;
  contributor: Contributor;
  share: number;
  barFraction: number;
  barClass: string;
}) {
  return (
    <li className="col-span-full grid grid-cols-subgrid items-center py-2.5">
      <span className="text-sm text-ink-3">{rank}</span>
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
          <span className="ml-2 rounded-full border border-rule px-1.5 py-px text-xs font-normal text-ink-3">
            bot
          </span>
        ) : null}
      </a>
      <span aria-hidden className="hidden h-2 rounded-full bg-grid sm:block">
        <span
          className={`block h-full rounded-full ${barClass}`}
          style={{ width: `${barFraction * 100}%` }}
        />
      </span>
      <span className="text-right text-sm text-ink">{formatCount(contributor.count)}</span>
      <span className="text-right text-xs text-ink-3">{(share * 100).toFixed(1)}%</span>
    </li>
  );
}

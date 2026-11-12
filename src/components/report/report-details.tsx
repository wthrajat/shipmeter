import { ChevronRightIcon } from "@primer/octicons-react";
import type { ReactNode } from "react";

import { GRANULARITY_NOUN, formatSpan, formatTime } from "@/lib/format";
import type { PrSeries } from "@/lib/github/pr-series";
import { RANGE_CONFIG } from "@/lib/ranges";
import { DataTable } from "./data-table";
import type { ReportData } from "./report-types";

/** Says what was counted, because a person and an org mean different things. */
export function scopeSentence({ target, label }: ReportData["resolved"]): string {
  if (target.kind === "person") return `PRs written by ${label} in any repo Shipmeter can see.`;
  if (target.kind === "owner") return `PRs in repos owned by ${label}.`;
  return `PRs in ${label}.`;
}

function budgetNote(rateLimit: PrSeries["rateLimit"]): string | null {
  if (!rateLimit) return null;
  const remaining = rateLimit.remaining.toLocaleString("en-US");
  const limit = rateLimit.limit.toLocaleString("en-US");
  return `You have ${remaining} of ${limit} GitHub requests left this hour. The count resets at ${formatTime(rateLimit.resetAt)}.`;
}

function notesFor({ resolved, series }: ReportData): string[] {
  const noun = GRANULARITY_NOUN[series.granularity];
  const previous = `${RANGE_CONFIG[series.range].longLabel} before (${formatSpan(series.previousPeriod)})`;

  const notes = [
    `${scopeSentence(resolved)} Any branch.`,
    `Dates are UTC.${series.granularity === "week" ? " Weeks start on Monday." : ""}`,
    `The outlined bar is the current ${noun}, counted up to today. The average leaves it out.`,
    `The change compares with the ${previous}.`,
    "Counts come from GitHub search. Past periods are cached; the current one refreshes every 10 minutes.",
    "The contributor leaderboard reads every PR when there are up to 2,500. Above that, it samples PRs to find the likely top authors, then counts each of theirs exactly.",
  ];
  const budget = budgetNote(series.rateLimit);
  return budget ? [...notes, budget] : notes;
}

function Collapsible({ summary, children }: { summary: string; children: ReactNode }) {
  return (
    <details className="group">
      <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-ink-2 hover:text-ink">
        <ChevronRightIcon size={16} className="transition-transform group-open:rotate-90" />
        {summary}
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}

/** Everything that explains the numbers, collapsed so the page stays quiet. */
export function ReportDetails(report: ReportData) {
  return (
    <section aria-label="Details" className="flex flex-col gap-3 border-t border-rule pt-5">
      <Collapsible summary="Details">
        <ul className="flex max-w-3xl list-disc flex-col gap-1.5 pl-5 text-sm text-ink-2 marker:text-ink-3">
          {notesFor(report).map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </Collapsible>
      <Collapsible summary="Data table">
        <DataTable series={report.series} />
      </Collapsible>
    </section>
  );
}

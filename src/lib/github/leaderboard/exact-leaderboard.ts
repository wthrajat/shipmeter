import "server-only";

import { mapWithConcurrency } from "@/lib/concurrency";
import { addDays, daysBetweenInclusive, fromIsoDate, toIsoDate } from "@/lib/dates";
import type { DateSpan, MetricKey } from "@/lib/ranges";
import type { Target } from "@/lib/target";
import { prSearchQuery } from "../counts/search-query";
import { SEARCH_RESULT_CAP } from "../search-limits";
import {
  type Contributor,
  type PrPageReader,
  type Tally,
  addToTally,
  rankTally,
} from "./pr-author-tally";

const LEADERBOARD_SIZE = 40;
const SPANS_IN_FLIGHT = 4;

function splitSpan(span: DateSpan): [DateSpan, DateSpan] {
  const start = fromIsoDate(span.start);
  const halfLength = Math.floor(daysBetweenInclusive(start, fromIsoDate(span.end)) / 2);
  const firstEnd = addDays(start, halfLength - 1);
  return [
    { start: span.start, end: toIsoDate(firstEnd) },
    { start: toIsoDate(addDays(firstEnd, 1)), end: span.end },
  ];
}

/** Reads every PR in the span, halving spans that exceed the search result cap. */
async function tallyEveryPr(
  target: Target,
  metric: MetricKey,
  span: DateSpan,
  tally: Tally,
  reader: PrPageReader,
): Promise<void> {
  const query = prSearchQuery(target, metric, span);
  const firstPage = await reader.read(query);
  const isSingleDay = span.start === span.end;

  if (firstPage.issueCount > SEARCH_RESULT_CAP && !isSingleDay) {
    const [firstHalf, secondHalf] = splitSpan(span);
    await tallyEveryPr(target, metric, firstHalf, tally, reader);
    await tallyEveryPr(target, metric, secondHalf, tally, reader);
    return;
  }

  addToTally(tally, firstPage.nodes);
  let pageInfo = firstPage.pageInfo;
  while (pageInfo.hasNextPage) {
    const nextPage = await reader.read(query, pageInfo.endCursor);
    addToTally(tally, nextPage.nodes);
    pageInfo = nextPage.pageInfo;
  }
}

export async function exactLeaderboard(
  target: Target,
  metric: MetricKey,
  spans: DateSpan[],
  reader: PrPageReader,
): Promise<Contributor[]> {
  const tally: Tally = new Map();
  await mapWithConcurrency(spans, SPANS_IN_FLIGHT, (span) =>
    tallyEveryPr(target, metric, span, tally, reader),
  );
  return rankTally(tally, LEADERBOARD_SIZE);
}

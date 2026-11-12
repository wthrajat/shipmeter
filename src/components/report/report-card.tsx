"use client";

import Image from "next/image";

import { ChartSvg } from "@/components/chart/chart-svg";
import { PrChart } from "@/components/chart/pr-chart";
import { LogoMark } from "@/components/logo-mark";
import { MetricIcon } from "@/components/metric-icon";
import { GRANULARITY_NOUN, formatCount, formatDate, formatSpan } from "@/lib/format";
import { METRIC_LABEL } from "@/lib/ranges";
import { scopeSentence } from "./report-details";
import type { ReportData } from "./report-types";

export const EXPORT_WIDTH = 1200;
const EXPORT_CHART_WIDTH = EXPORT_WIDTH - 48;
const SCREEN_CHART_HEIGHT = 360;
const EXPORT_CHART_HEIGHT = 400;

type ReportCardProps = ReportData & {
  variant: "screen" | "export";
  /** Shown in the exported image so viewers can find the live page. */
  pageUrl?: string;
};

export function ReportCard({ resolved, series, variant, pageUrl }: ReportCardProps) {
  const isExport = variant === "export";
  const metricLabel = METRIC_LABEL[series.metric];
  const granularityNoun = GRANULARITY_NOUN[series.granularity];
  // The card is the page's main heading on screen, but just a figure inside the image.
  const Heading = isExport ? "h2" : "h1";
  const chartDescription = `Column chart of ${metricLabel.noun.toLowerCase()} per ${granularityNoun} for ${resolved.label}, ${formatSpan(series.period)}`;

  return (
    <article
      aria-label={`${metricLabel.noun} for ${resolved.label}`}
      className="@container overflow-hidden rounded-md border border-rule bg-card shadow-raised"
      style={isExport ? { width: EXPORT_WIDTH } : undefined}
    >
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4 px-5 pt-5 @2xl:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Image
            src={resolved.avatarUrl}
            alt=""
            width={40}
            height={40}
            loading="eager"
            className="size-10 shrink-0 rounded-md border border-rule"
          />
          <div className="min-w-0">
            <Heading className="font-display text-2xl leading-tight font-bold tracking-tight break-all text-ink">
              {resolved.label}
            </Heading>
            <p className="caption">{resolved.kindLabel}</p>
          </div>
        </div>

        <div className="@2xl:text-right">
          <p className="text-4xl leading-none font-semibold tracking-tight text-ink">
            {formatCount(series.total)}
          </p>
          <p className="mt-1 text-sm text-ink-3">PRs {metricLabel.verb}</p>
        </div>
      </header>

      <p className="mt-3 flex flex-wrap items-center gap-x-2 px-5 text-sm text-ink-2 @2xl:px-6">
        <MetricIcon metric={series.metric} />
        <span className="font-medium text-ink">{metricLabel.noun}</span>
        <span aria-hidden className="hidden text-ink-3 @md:inline">
          ·
        </span>
        <span className="inline-flex items-center gap-x-2 whitespace-nowrap">
          {formatSpan(series.period)}
          <span aria-hidden className="text-ink-3">
            ·
          </span>
          per {granularityNoun}
        </span>
      </p>

      <div className="px-2 pt-4 pb-2 @2xl:px-4">
        {isExport ? (
          <ChartSvg
            buckets={series.buckets}
            granularity={series.granularity}
            metric={series.metric}
            width={EXPORT_CHART_WIDTH}
            height={EXPORT_CHART_HEIGHT}
            withAxisTitles
          />
        ) : (
          <PrChart
            buckets={series.buckets}
            granularity={series.granularity}
            metric={series.metric}
            height={SCREEN_CHART_HEIGHT}
            description={chartDescription}
          />
        )}
      </div>

      {isExport ? (
        <footer className="flex items-end justify-between gap-6 border-t border-rule px-6 py-3.5 text-xs text-ink-3">
          <p>
            {scopeSentence(resolved)} Any branch, UTC. Outlined bar: this {granularityNoun} so far.
          </p>
          <p className="shrink-0 text-right">
            <span className="inline-flex items-center gap-1.5 align-middle">
              <LogoMark className="h-3.5 w-auto" />
              <span className="font-display text-sm font-bold text-ink">Shipmeter</span>
            </span>
            {" · "}
            {formatDate(series.generatedOn)}
            {pageUrl ? <span className="block">{pageUrl}</span> : null}
          </p>
        </footer>
      ) : null}
    </article>
  );
}

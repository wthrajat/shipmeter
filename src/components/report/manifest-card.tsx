"use client";

import Image from "next/image";
import type { ReactNode } from "react";

import { ChartSvg } from "@/components/chart/chart-svg";
import { PrChart } from "@/components/chart/pr-chart";
import {
  GRANULARITY_ADJECTIVE,
  GRANULARITY_NOUN,
  formatCount,
  formatDate,
  formatSpan,
} from "@/lib/format";
import { METRIC_COLOR } from "@/lib/palette";
import { METRIC_LABEL } from "@/lib/ranges";
import type { ReportData } from "./report-types";

export const EXPORT_WIDTH = 1200;
const EXPORT_CHART_WIDTH = EXPORT_WIDTH - 64;
const SCREEN_CHART_HEIGHT = 360;
const EXPORT_CHART_HEIGHT = 400;

type ManifestCardProps = ReportData & {
  variant: "screen" | "export";
  /** Shown in the exported image so viewers can find the live page. */
  pageUrl?: string;
};

/** Says what was counted, because a person and an organization mean different things. */
function scopeSentence({ target, label }: ReportData["resolved"]): string {
  if (target.kind === "person")
    return `PRs written by ${label} in any repository the token can see.`;
  if (target.kind === "owner") return `PRs in repositories owned by ${label}.`;
  return `PRs in ${label}.`;
}

function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`px-5 py-3.5 @2xl:px-8 ${className}`}>
      <p className="caption">{label}</p>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

export function ManifestCard({ resolved, series, variant, pageUrl }: ManifestCardProps) {
  const isExport = variant === "export";
  const metricLabel = METRIC_LABEL[series.metric];
  const granularityNoun = GRANULARITY_NOUN[series.granularity];
  const chartDescription = `Column chart of ${metricLabel.noun.toLowerCase()} per ${granularityNoun} for ${resolved.label}, ${formatSpan(series.period)}`;

  return (
    <article
      aria-label={`${metricLabel.noun} for ${resolved.label}`}
      className="@container overflow-hidden rounded-lg border border-ink bg-card shadow-[4px_4px_0_0_var(--color-ink)]"
      style={isExport ? { width: EXPORT_WIDTH } : undefined}
    >
      <header className="grid border-b border-ink @2xl:grid-cols-[1fr_auto]">
        <Field label={`Shipper · ${resolved.kindLabel}`}>
          <div className="flex items-center gap-3.5">
            <Image
              src={resolved.avatarUrl}
              alt=""
              width={44}
              height={44}
              loading="eager"
              className="size-11 shrink-0 rounded-md border border-rule"
            />
            <h2 className="font-display text-[clamp(2rem,5cqw,3rem)] leading-[0.9] font-extrabold tracking-wide break-all text-ink uppercase">
              {resolved.label}
            </h2>
          </div>
        </Field>
        <Field
          label="Total in period"
          className="border-t border-rule @2xl:border-t-0 @2xl:border-l @2xl:text-right"
        >
          <p className="text-5xl leading-none font-semibold tracking-tight text-ink">
            {formatCount(series.total)}
          </p>
          <p className="mt-1 text-sm text-ink-2">PRs {metricLabel.verb}</p>
        </Field>
      </header>

      <div className="grid border-b border-rule @2xl:grid-cols-3">
        <Field label="Cargo" className="border-b border-rule @2xl:border-b-0">
          <p className="flex items-center gap-2 font-medium text-ink">
            <span
              aria-hidden
              className="size-2.5 rounded-[2px]"
              style={{ background: METRIC_COLOR[series.metric] }}
            />
            {metricLabel.noun}
          </p>
        </Field>
        <Field label="Period" className="border-b border-rule @2xl:border-b-0 @2xl:border-l">
          <p className="font-medium text-ink">{formatSpan(series.period)}</p>
        </Field>
        <Field label="Counted" className="border-rule @2xl:border-l">
          <p className="font-medium text-ink">
            {GRANULARITY_ADJECTIVE[series.granularity][0].toUpperCase()}
            {GRANULARITY_ADJECTIVE[series.granularity].slice(1)} · {series.buckets.length}{" "}
            {granularityNoun}s · UTC
          </p>
        </Field>
      </div>

      <div className="px-2 pt-4 pb-2 @2xl:px-6">
        {isExport ? (
          <ChartSvg
            buckets={series.buckets}
            granularity={series.granularity}
            metric={series.metric}
            width={EXPORT_CHART_WIDTH}
            height={EXPORT_CHART_HEIGHT}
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

      <footer className="flex flex-col gap-2 border-t border-rule px-5 py-3.5 @2xl:flex-row @2xl:items-end @2xl:justify-between @2xl:px-8">
        <p className="max-w-2xl text-xs leading-relaxed text-ink-2">
          {scopeSentence(resolved)} Any branch, dates in UTC. The lighter column is the current{" "}
          {granularityNoun}, counted up to today. Source: GitHub search.
        </p>
        <p className="shrink-0 caption @2xl:text-right">
          <span className="font-display text-sm font-extrabold tracking-wide text-ink">
            Manifest
          </span>
          {" · "}generated {formatDate(series.generatedOn)}
          {pageUrl ? <span className="block tracking-normal normal-case">{pageUrl}</span> : null}
        </p>
      </footer>
    </article>
  );
}

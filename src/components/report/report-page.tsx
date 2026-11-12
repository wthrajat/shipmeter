import { Suspense } from "react";

import { SearchForm } from "@/components/search-form";
import { Wordmark } from "@/components/wordmark";
import { targetFromParams, targetLabel } from "@/lib/target";
import { type ReportPageProps, loadReport } from "./load-report";
import { GithubErrorMessage, ReportMessage } from "./report-message";
import { ReportSkeleton } from "./report-skeleton";
import { ReportView } from "./report-view";

async function ReportContent(props: ReportPageProps) {
  const result = await loadReport(props);

  if (result.kind === "ready") return <ReportView {...result.data} />;
  if (result.kind === "error") return <GithubErrorMessage error={result.error} />;
  if (result.kind === "invalid") {
    return (
      <ReportMessage title={`“${decodeURIComponent(result.input)}” isn't a GitHub name`}>
        Use an organization like vercel, or a repository like vercel/next.js.
      </ReportMessage>
    );
  }
  return (
    <ReportMessage title={`No GitHub account or repository called ${result.label}`}>
      Check the spelling. Private repositories only show up when GITHUB_TOKEN can read them.
    </ReportMessage>
  );
}

async function HeaderSearch({ params }: Pick<ReportPageProps, "params">) {
  const { owner, repo } = await params;
  const target = targetFromParams(owner, repo);
  return <SearchForm size="compact" defaultValue={target ? targetLabel(target) : ""} />;
}

export function ReportPage(props: ReportPageProps) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-rule">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-8">
          <Wordmark />
          <div className="w-full sm:max-w-md">
            <Suspense fallback={<SearchForm size="compact" />}>
              <HeaderSearch params={props.params} />
            </Suspense>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8">
        <Suspense fallback={<ReportSkeleton />}>
          <ReportContent {...props} />
        </Suspense>
      </main>
    </div>
  );
}

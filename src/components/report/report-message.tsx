import Link from "next/link";
import type { ReactNode } from "react";

import type { SerializedGithubError } from "@/lib/github/api/errors";
import { formatTime } from "@/lib/format";

type ReportMessageProps = { title: string; children: ReactNode };

export function ReportMessage({ title, children }: ReportMessageProps) {
  return (
    <div role="alert" className="rounded-lg border border-ink bg-card px-6 py-8 sm:px-10">
      <p className="caption">Not shipped</p>
      <h1 className="mt-2 text-2xl font-semibold text-ink">{title}</h1>
      <div className="mt-2 max-w-xl text-ink-2">{children}</div>
      <Link
        href="/"
        className="mt-6 inline-block text-sm font-medium text-ink underline underline-offset-4"
      >
        Search for something else
      </Link>
    </div>
  );
}

export function GithubErrorMessage({ error }: { error: SerializedGithubError }) {
  if (error.code === "missing-token") {
    return (
      <ReportMessage title="GitHub token missing">
        Add <code className="font-mono text-sm">GITHUB_TOKEN</code> to{" "}
        <code className="font-mono text-sm">.env.local</code> and restart the dev server. A
        fine-grained token with read access to public repositories is enough.
      </ReportMessage>
    );
  }

  if (error.code === "rate-limited") {
    const when = error.resetAt ? ` It resets at ${formatTime(error.resetAt)}.` : "";
    return (
      <ReportMessage title="GitHub rate limit reached">{`${error.message}${when}`}</ReportMessage>
    );
  }

  return <ReportMessage title="Couldn't load these pull requests">{error.message}</ReportMessage>;
}

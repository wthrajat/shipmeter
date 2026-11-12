import { AlertIcon, ArrowLeftIcon } from "@primer/octicons-react";
import Link from "next/link";
import type { ReactNode } from "react";

import type { SerializedGithubError } from "@/lib/github/api/errors";
import { formatTime } from "@/lib/format";

type ReportMessageProps = { title: string; children: ReactNode };

export function ReportMessage({ title, children }: ReportMessageProps) {
  return (
    <div
      role="alert"
      className="mx-auto max-w-xl rounded-md border border-rule bg-card px-6 py-8 shadow-resting sm:px-8"
    >
      <h1 className="flex items-start gap-2 text-xl font-semibold text-ink">
        <AlertIcon size={20} className="mt-1 shrink-0 text-ink-3" />
        {title}
      </h1>
      <div className="mt-2 pl-7 text-ink-2">{children}</div>
      <Link
        href="/"
        className="mt-6 ml-7 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
      >
        <ArrowLeftIcon size={16} />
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
        <code className="font-mono text-sm">.env.local</code> and restart the dev server.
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

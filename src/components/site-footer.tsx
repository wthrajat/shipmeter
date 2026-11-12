import { MarkGithubIcon } from "@primer/octicons-react";

const REPO_URL = "https://github.com/wthrajat/shipmeter";

export function SiteFooter() {
  return (
    <footer className="border-t border-rule">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-2 px-5 py-6 text-center sm:px-8">
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 text-sm text-ink-3 transition-colors hover:text-ink"
        >
          <MarkGithubIcon size={16} />
          wthrajat/shipmeter
        </a>
        <p className="max-w-md text-xs text-ink-3">
          Just for fun. PR counts don&apos;t measure productivity: one PR can be a typo fix or weeks
          of work, and plenty of good work never becomes a PR.
        </p>
      </div>
    </footer>
  );
}

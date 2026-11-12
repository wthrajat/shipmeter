import Link from "next/link";

import { SearchForm } from "@/components/search-form";
import { Wordmark } from "@/components/wordmark";

const EXAMPLES = ["vercel", "facebook/react", "oven-sh/bun", "rust-lang"];

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto w-full max-w-6xl px-5 pt-6 sm:px-8">
        <Wordmark />
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 py-16 sm:px-8">
        <p className="mb-5 caption">Shipping log for any GitHub organization or repository</p>
        <h1 className="font-display text-[clamp(4rem,13vw,10rem)] leading-[0.86] font-extrabold tracking-tight text-ink uppercase">
          What did
          <br />
          they <span className="text-signal">ship?</span>
        </h1>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-ink-2">
          Type an organization or paste a repository link. You get every merged pull request, to any
          branch, counted by day, week, or month for up to three years.
        </p>

        <div className="mt-10 max-w-2xl">
          <SearchForm />
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 caption">Try</span>
            {EXAMPLES.map((example) => (
              <Link
                key={example}
                href={`/${example}`}
                className="rounded-full border border-rule bg-card px-3 py-1 font-mono text-xs text-ink-2 transition-colors hover:border-ink hover:text-ink"
              >
                {example}
              </Link>
            ))}
          </div>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-6xl px-5 pb-8 sm:px-8">
        <p className="caption tracking-normal normal-case">
          Counts come from GitHub search. Contributor leaderboards load only when you ask for them.
        </p>
      </footer>
    </div>
  );
}

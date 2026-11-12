import Link from "next/link";

import { SearchForm } from "@/components/search-form";
import { SiteHeader } from "@/components/site-header";

const EXAMPLES = ["vercel", "facebook/react", "oven-sh/bun", "rust-lang"];

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-5 py-16 sm:px-8">
        <h1 className="font-display text-[clamp(2.75rem,8vw,5rem)] leading-[0.95] font-bold tracking-tight text-ink [font-stretch:115%]">
          What did they <span className="text-merged">ship?</span>
        </h1>
        <p className="mt-5 text-lg text-ink-2">
          Merged and opened PRs for any GitHub org, person, or repo.
        </p>

        <div className="mt-8">
          <SearchForm />
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="mr-1 caption">Try</span>
            {EXAMPLES.map((example) => (
              <Link
                key={example}
                href={`/${example}`}
                className="rounded-full border border-rule bg-card px-3 py-1 font-mono text-xs text-ink-2 transition-colors hover:border-ink-3 hover:text-ink"
              >
                {example}
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

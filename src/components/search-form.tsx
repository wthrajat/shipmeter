"use client";

import { SearchIcon } from "@primer/octicons-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useId, useState } from "react";

import { parseTarget, targetPath } from "@/lib/target";

type SearchFormProps = {
  defaultValue?: string;
  size?: "hero" | "compact";
};

const INVALID_MESSAGE = "Enter an org like vercel, or a repo like vercel/next.js.";

export function SearchForm({ defaultValue = "", size = "hero" }: SearchFormProps) {
  const router = useRouter();
  const inputId = useId();
  const errorId = useId();
  const [value, setValue] = useState(defaultValue);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const target = parseTarget(value);
    if (!target) {
      setError(INVALID_MESSAGE);
      return;
    }
    setError(null);
    // Keep the chosen range and metric when switching to another target.
    const query = window.location.search.slice(1);
    router.push(query ? `${targetPath(target)}?${query}` : targetPath(target));
  }

  const isHero = size === "hero";

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full">
      <label htmlFor={inputId} className="sr-only">
        GitHub org, person, or repo
      </label>
      <div
        className={`flex items-stretch rounded-md border border-rule bg-card shadow-resting focus-within:border-accent focus-within:ring-1 focus-within:ring-accent ${
          isHero ? "h-12" : "h-9"
        }`}
      >
        <span
          aria-hidden
          className={`hidden items-center pl-3 font-mono text-ink-3 sm:flex ${
            isHero ? "text-sm" : "text-xs"
          }`}
        >
          github.com/
        </span>
        <input
          id={inputId}
          name="target"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="vercel/next.js"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`min-w-0 flex-1 bg-transparent px-2 font-mono text-ink outline-none placeholder:text-ink-3 sm:pl-0.5 ${
            isHero ? "text-base" : "text-sm"
          }`}
        />
        <button
          type="submit"
          className={`m-1 inline-flex items-center gap-1.5 rounded-sm bg-solid px-3 font-medium text-on-solid transition-opacity hover:opacity-85 ${
            isHero ? "text-sm" : "text-xs"
          }`}
        >
          <SearchIcon size={14} />
          Show PRs
        </button>
      </div>
      {error ? (
        <p id={errorId} role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </form>
  );
}

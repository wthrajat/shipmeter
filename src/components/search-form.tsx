"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useId, useState } from "react";

import { parseTarget, targetPath } from "@/lib/target";

type SearchFormProps = {
  defaultValue?: string;
  size?: "hero" | "compact";
};

const INVALID_MESSAGE = "Enter an organization like vercel, or a repository like vercel/next.js.";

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
      <label htmlFor={inputId} className="mb-2 block caption">
        Organization, user, or repository
      </label>
      <div
        className={`flex items-stretch rounded-md border border-ink bg-card shadow-[3px_3px_0_0_var(--color-ink)] focus-within:shadow-[3px_3px_0_0_var(--color-cobalt)] ${
          isHero ? "h-14" : "h-11"
        }`}
      >
        <span
          aria-hidden
          className={`hidden items-center border-r border-rule pr-2 pl-4 font-mono text-ink-3 sm:flex ${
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
          placeholder="vercel or vercel/next.js"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`min-w-0 flex-1 bg-transparent px-3 font-mono text-ink outline-none placeholder:text-ink-3/70 ${
            isHero ? "text-base" : "text-sm"
          }`}
        />
        <button
          type="submit"
          className={`m-1 rounded-[4px] bg-ink px-4 font-medium text-card transition-colors hover:bg-ink-2 ${
            isHero ? "text-base" : "text-sm"
          }`}
        >
          Show PRs
        </button>
      </div>
      {error ? (
        <p id={errorId} role="alert" className="mt-2 text-sm text-bad">
          {error}
        </p>
      ) : null}
    </form>
  );
}

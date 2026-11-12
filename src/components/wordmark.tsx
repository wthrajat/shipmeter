import Link from "next/link";

export function Wordmark() {
  return (
    <Link href="/" className="group inline-flex items-baseline gap-3" aria-label="Manifest home">
      <span className="font-display text-2xl leading-none font-extrabold tracking-wide text-ink uppercase">
        Manifest
      </span>
      <span className="hidden caption sm:inline">Pull request shipping log</span>
    </Link>
  );
}

import Link from "next/link";

import { LogoMark } from "./logo-mark";

export function Wordmark() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Shipmeter home">
      <LogoMark className="h-6 w-auto" />
      <span className="font-display text-lg font-bold tracking-tight text-ink">Shipmeter</span>
    </Link>
  );
}

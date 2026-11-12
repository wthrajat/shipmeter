"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, createContext, use, useOptimistic, useTransition } from "react";

import { LoadingCard } from "./loading-steps";
import { reportStepsForUrl } from "./loading-copy";

type ReportNavigation = {
  /** The page being loaded, or null when nothing is loading. */
  pendingHref: string | null;
  /** `beforeNavigate` runs inside the transition, so optimistic updates can use it. */
  navigate: (href: string, beforeNavigate?: () => void) => void;
};

const ReportNavigationContext = createContext<ReportNavigation | null>(null);

/** Range and metric changes run in a transition so the old report stays on screen while loading. */
export function ReportNavigationProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  // Resets to null by itself once the transition finishes.
  const [pendingHref, setPendingHref] = useOptimistic<string | null>(null);

  function navigate(href: string, beforeNavigate?: () => void) {
    startTransition(() => {
      setPendingHref(href);
      beforeNavigate?.();
      router.replace(href, { scroll: false });
    });
  }

  return (
    <ReportNavigationContext value={{ pendingHref, navigate }}>{children}</ReportNavigationContext>
  );
}

export function useReportNavigation(): ReportNavigation {
  const navigation = use(ReportNavigationContext);
  if (!navigation) throw new Error("useReportNavigation needs a ReportNavigationProvider");
  return navigation;
}

function PendingSteps({ href }: { href: string }) {
  const steps = reportStepsForUrl(new URL(href, window.location.origin), false);
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-[min(100%,28rem)] items-center justify-center px-5">
      <div className="w-full max-w-md animate-reveal">
        <LoadingCard steps={steps} />
      </div>
    </div>
  );
}

/** Holds the previous render at reduced opacity, with the loading steps on top. */
export function PendingFade({ children }: { children: ReactNode }) {
  const { pendingHref } = useReportNavigation();
  const isPending = pendingHref !== null;

  return (
    <div aria-busy={isPending} className="relative">
      <div className={`transition-opacity duration-200 ${isPending ? "opacity-40" : ""}`}>
        {children}
      </div>
      {isPending ? <PendingSteps key={pendingHref} href={pendingHref} /> : null}
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, createContext, use, useTransition } from "react";

type ReportNavigation = {
  isPending: boolean;
  /** `beforeNavigate` runs inside the transition, so optimistic updates can use it. */
  navigate: (href: string, beforeNavigate?: () => void) => void;
};

const ReportNavigationContext = createContext<ReportNavigation | null>(null);

/** Range and metric changes run in a transition so the old report stays on screen while loading. */
export function ReportNavigationProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function navigate(href: string, beforeNavigate?: () => void) {
    startTransition(() => {
      beforeNavigate?.();
      router.replace(href, { scroll: false });
    });
  }

  return (
    <ReportNavigationContext value={{ isPending, navigate }}>{children}</ReportNavigationContext>
  );
}

export function useReportNavigation(): ReportNavigation {
  const navigation = use(ReportNavigationContext);
  if (!navigation) throw new Error("useReportNavigation needs a ReportNavigationProvider");
  return navigation;
}

/** Holds the previous render at reduced opacity while new numbers load. */
export function PendingFade({ children }: { children: ReactNode }) {
  const { isPending } = useReportNavigation();
  return (
    <div
      aria-busy={isPending}
      className={`transition-opacity duration-200 ${isPending ? "opacity-45" : "opacity-100"}`}
    >
      {children}
    </div>
  );
}

"use client";

import { CheckIcon } from "@primer/octicons-react";
import { useEffect, useState } from "react";

import type { LoadingStep } from "./loading-copy";

const SLOW_AFTER_SECONDS = 6;

function useElapsedSeconds(): number {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return seconds;
}

/**
 * Walks through the steps on a timer and holds on the last one. The server
 * doesn't stream progress, so the pacing is approximate; the order is real.
 */
function useActiveStepIndex(steps: LoadingStep[]): number {
  const [index, setIndex] = useState(0);
  const lastIndex = steps.length - 1;
  const activeIndex = Math.min(index, lastIndex);
  const activeDuration = steps[activeIndex]?.durationMs ?? 0;

  useEffect(() => {
    if (activeIndex >= lastIndex) return;
    const timer = window.setTimeout(() => setIndex(activeIndex + 1), activeDuration);
    return () => window.clearTimeout(timer);
  }, [activeIndex, activeDuration, lastIndex]);

  return activeIndex;
}

type StepState = "done" | "active" | "waiting";

function StepMarker({ state }: { state: StepState }) {
  if (state === "done") {
    return <CheckIcon size={14} className="text-ink-3" />;
  }
  if (state === "active") {
    return (
      <span aria-hidden className="relative grid size-3.5 place-items-center">
        <span className="absolute size-2.5 rounded-full bg-accent/40 motion-safe:animate-ping" />
        <span className="size-2 rounded-full bg-accent" />
      </span>
    );
  }
  return <span aria-hidden className="mx-[3px] size-2 rounded-full border border-rule" />;
}

const TEXT_BY_STATE: Record<StepState, string> = {
  done: "text-ink-3",
  active: "font-medium text-ink",
  waiting: "text-ink-3",
};

type LoadingStepsProps = {
  steps: LoadingStep[];
  /** Shown once loading takes longer than a few seconds. */
  slowHint?: string;
};

export function LoadingSteps({ steps, slowHint }: LoadingStepsProps) {
  const activeIndex = useActiveStepIndex(steps);
  const seconds = useElapsedSeconds();

  return (
    <div className="flex flex-col gap-2">
      <ol aria-hidden className="flex flex-col gap-1.5 text-sm">
        {steps.map((step, index) => {
          const state: StepState =
            index < activeIndex ? "done" : index === activeIndex ? "active" : "waiting";
          return (
            <li key={step.label} className="flex items-center gap-2.5">
              <span className="grid w-3.5 shrink-0 place-items-center">
                <StepMarker state={state} />
              </span>
              <span className={TEXT_BY_STATE[state]}>{step.label}</span>
              {state === "active" && seconds > 0 ? (
                <span className="text-xs text-ink-3">{seconds}s</span>
              ) : null}
            </li>
          );
        })}
      </ol>
      <p className="sr-only" role="status">
        {steps[activeIndex]?.label}
      </p>
      {slowHint && seconds >= SLOW_AFTER_SECONDS ? (
        <p className="pl-6 text-xs text-ink-3">{slowHint}</p>
      ) : null}
    </div>
  );
}

/** The steps in a small floating card, for placing over a chart while it loads. */
export function LoadingCard(props: LoadingStepsProps) {
  return (
    <div className="w-full max-w-md rounded-md bg-card px-4 py-3.5 shadow-floating">
      <LoadingSteps {...props} />
    </div>
  );
}

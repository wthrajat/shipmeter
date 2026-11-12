"use client";

import { useMemo, useSyncExternalStore } from "react";

import { LoadingCard } from "./loading-steps";
import { SLOW_REPORT_HINT, reportStepsForUrl } from "./loading-copy";

const subscribeToNothing = () => () => {};
const readHref = () => window.location.href;
/** The server doesn't know the URL here, so it renders the default range's wording. */
const SERVER_HREF = "http://localhost/";

export function SkeletonSteps() {
  const href = useSyncExternalStore(subscribeToNothing, readHref, () => SERVER_HREF);
  const steps = useMemo(() => reportStepsForUrl(new URL(href), true), [href]);
  return <LoadingCard steps={steps} slowHint={SLOW_REPORT_HINT} />;
}

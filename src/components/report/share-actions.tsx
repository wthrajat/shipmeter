"use client";

import { domToBlob } from "modern-screenshot";
import { useRef, useState, useSyncExternalStore } from "react";

import { CHART_COLORS } from "@/lib/palette";
import { EXPORT_WIDTH, ManifestCard } from "./manifest-card";
import { downloadBlob, exportFileName } from "./export-file";
import type { ReportData } from "./report-types";
import { ShareButton } from "./share-button";

type ActionId = "download" | "copy-image" | "copy-link";
type Feedback = { action: ActionId; message: string } | null;

const FEEDBACK_MS = 2200;
const EXPORT_PADDING = 32;

const subscribeToNothing = () => () => {};
const readPageUrl = () => window.location.href.replace(/^https?:\/\//, "");

export function ShareActions(report: ReportData) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [busyAction, setBusyAction] = useState<ActionId | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const pageUrl = useSyncExternalStore(subscribeToNothing, readPageUrl, () => "");

  function flash(action: ActionId, message: string) {
    setFeedback({ action, message });
    window.setTimeout(() => setFeedback(null), FEEDBACK_MS);
  }

  async function renderImage(): Promise<Blob> {
    const stage = stageRef.current;
    if (!stage) throw new Error("Export stage is not mounted");
    await document.fonts.ready;
    return domToBlob(stage, { scale: 2, type: "image/png", backgroundColor: CHART_COLORS.paper });
  }

  async function run(action: ActionId, task: () => Promise<string>) {
    setBusyAction(action);
    try {
      flash(action, await task());
    } catch (error) {
      console.error(error);
      flash(action, "Didn't work, try again");
    } finally {
      setBusyAction(null);
    }
  }

  const download = () =>
    run("download", async () => {
      downloadBlob(await renderImage(), exportFileName(report));
      return "Downloaded";
    });

  // ClipboardItem gets the promise synchronously so Safari keeps the click's permission.
  const copyImage = () =>
    run("copy-image", async () => {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": renderImage() })]);
      return "Image copied";
    });

  const copyLink = () =>
    run("copy-link", async () => {
      await navigator.clipboard.writeText(window.location.href);
      return "Link copied";
    });

  const labelFor = (action: ActionId, idle: string) => {
    if (busyAction === action) return "Rendering…";
    if (feedback?.action === action) return feedback.message;
    return idle;
  };

  return (
    <div className="flex flex-col gap-1.5">
      <span className="caption">Share</span>
      <div className="flex flex-wrap gap-2">
        <ShareButton onClick={download} disabled={busyAction !== null} primary>
          {labelFor("download", "Download image")}
        </ShareButton>
        <ShareButton onClick={copyImage} disabled={busyAction !== null}>
          {labelFor("copy-image", "Copy image")}
        </ShareButton>
        <ShareButton onClick={copyLink} disabled={busyAction !== null}>
          {labelFor("copy-link", "Copy link")}
        </ShareButton>
      </div>
      <p className="sr-only" aria-live="polite">
        {feedback?.message ?? ""}
      </p>

      <div aria-hidden inert className="pointer-events-none fixed top-0 -left-[20000px]">
        <div
          ref={stageRef}
          style={{
            padding: EXPORT_PADDING,
            width: EXPORT_WIDTH + EXPORT_PADDING * 2,
            background: CHART_COLORS.paper,
          }}
        >
          <ManifestCard {...report} variant="export" pageUrl={pageUrl} />
        </div>
      </div>
    </div>
  );
}

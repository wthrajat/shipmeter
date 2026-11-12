"use client";

import { CheckIcon, CopyIcon, DownloadIcon, type Icon, LinkIcon } from "@primer/octicons-react";
import { domToBlob } from "modern-screenshot";
import { useRef, useState, useSyncExternalStore } from "react";

import { Button } from "@/components/button";
import { EXPORT_WIDTH, ReportCard } from "./report-card";
import { downloadBlob, exportFileName } from "./export-file";
import type { ReportData } from "./report-types";

type ActionId = "download" | "copy-image" | "copy-link";
type Feedback = { action: ActionId; message: string } | null;

const SHARE_ACTIONS: { id: ActionId; icon: Icon; label: string }[] = [
  { id: "download", icon: DownloadIcon, label: "Download" },
  { id: "copy-image", icon: CopyIcon, label: "Copy image" },
  { id: "copy-link", icon: LinkIcon, label: "Copy link" },
];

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
    // The image follows the current theme, so read the resolved page color.
    const backgroundColor = getComputedStyle(document.body).backgroundColor;
    return domToBlob(stage, { scale: 2, type: "image/png", backgroundColor });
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

  function handleAction(id: ActionId) {
    if (id === "download") download();
    else if (id === "copy-image") copyImage();
    else copyLink();
  }

  return (
    <div className="w-full sm:w-auto">
      <div className="grid grid-cols-3 gap-2 sm:flex">
        {SHARE_ACTIONS.map(({ id, icon, label }) => {
          const isDone = feedback?.action === id;
          return (
            <Button
              key={id}
              icon={isDone ? CheckIcon : icon}
              onClick={() => handleAction(id)}
              disabled={busyAction !== null}
            >
              {label}
            </Button>
          );
        })}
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
          }}
          className="bg-paper"
        >
          <ReportCard {...report} variant="export" pageUrl={pageUrl} />
        </div>
      </div>
    </div>
  );
}

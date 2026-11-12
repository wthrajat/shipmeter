import { GRANULARITY_ADJECTIVE } from "@/lib/format";

import type { ReportData } from "./report-types";

export function exportFileName({ resolved, series }: ReportData): string {
  const slug = resolved.label.replace(/[^\w.-]+/g, "-");
  return `shipmeter-${slug}-${series.metric}-${series.range}-${GRANULARITY_ADJECTIVE[series.granularity]}-${series.generatedOn}.png`;
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

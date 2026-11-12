import type { ReportData } from "./report-types";

export function exportFileName({ resolved, series }: ReportData): string {
  const slug = resolved.label.replace(/[^\w.-]+/g, "-");
  return `manifest-${slug}-${series.metric}-${series.range}-${series.generatedOn}.png`;
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

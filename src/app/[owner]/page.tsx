import type { Metadata } from "next";

import { ReportPage } from "@/components/report/report-page";

export async function generateMetadata({ params }: PageProps<"/[owner]">): Promise<Metadata> {
  const { owner } = await params;
  return { title: `${decodeURIComponent(owner)} · Shipmeter` };
}

export default function OwnerPage({ params, searchParams }: PageProps<"/[owner]">) {
  return <ReportPage params={params} searchParams={searchParams} />;
}

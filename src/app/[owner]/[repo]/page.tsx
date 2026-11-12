import type { Metadata } from "next";

import { ReportPage } from "@/components/report/report-page";

export async function generateMetadata({
  params,
}: PageProps<"/[owner]/[repo]">): Promise<Metadata> {
  const { owner, repo } = await params;
  return { title: `${decodeURIComponent(owner)}/${decodeURIComponent(repo)} · Shipmeter` };
}

export default function RepoPage({ params, searchParams }: PageProps<"/[owner]/[repo]">) {
  return <ReportPage params={params} searchParams={searchParams} />;
}

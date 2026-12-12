import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteLabel } from "@/lib/format";
import { getScan } from "@/lib/store";
import { SavedReport } from "./SavedReport";

export async function generateMetadata(props: PageProps<"/r/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  const scan = await getScan(id);
  if (!scan) return { title: "Report not found" };
  const t = scan.report.trueCost;
  const title = `${siteLabel(scan.url, scan.demo)}: ${scan.report.grade.label} (${scan.report.score}/100), DarkPattern X-Ray`;
  const description = `${scan.findings.length} manipulative design${scan.findings.length === 1 ? "" : "s"} found across ${scan.steps.length} pages${
    t ? `. Advertised ${t.currency}${t.advertised.toLocaleString("en-IN")}, final total ${t.currency}${t.payable.toLocaleString("en-IN")}` : ""
  }.`;
  return { title, description, openGraph: { title, description }, twitter: { card: "summary_large_image", title, description } };
}

export default async function ReportPage(props: PageProps<"/r/[id]">) {
  const { id } = await props.params;
  const scan = await getScan(id);
  if (!scan) notFound();
  return (
    <main>
      <SavedReport scan={scan} />
    </main>
  );
}

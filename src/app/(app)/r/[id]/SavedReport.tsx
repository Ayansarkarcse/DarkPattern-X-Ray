"use client";

import { useRouter } from "next/navigation";
import { ScanView } from "@/components/scan/ScanView";
import type { ScanRecord } from "@/lib/types";

export function SavedReport({ scan }: { scan: ScanRecord }) {
  const router = useRouter();
  return (
    <ScanView
      phase="done"
      target={scan.url}
      steps={scan.steps}
      findings={scan.findings}
      actions={scan.actions}
      report={scan.report}
      createdAt={scan.createdAt}
      onNewScan={() => router.push("/")}
    />
  );
}

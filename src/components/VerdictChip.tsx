import { gradeColor } from "@/lib/format";
import type { ScanReport } from "@/lib/types";

/** A small version of the verdict stamp, for lists. */
export function VerdictChip({ grade, score }: { grade: ScanReport["grade"]; score: number }) {
  const color = gradeColor(grade.tone);
  return (
    <span className="inline-flex shrink-0 -rotate-3 flex-col items-center rounded border-[3px] border-double px-2 py-0.5 leading-tight" style={{ borderColor: color, color }}>
      <span className="text-sm font-extrabold">{grade.label}</span>
      <span className="text-[11px] font-semibold tabular-nums">{score}/100</span>
    </span>
  );
}

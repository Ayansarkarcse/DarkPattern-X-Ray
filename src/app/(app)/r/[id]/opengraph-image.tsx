import { ImageResponse } from "next/og";
import { siteLabel } from "@/lib/format";
import { getScan } from "@/lib/store";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "DarkPattern X-Ray verdict";

const TONE = { clean: "#1f8a5b", warn: "#b45309", bad: "#e0262b" } as const;

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const scan = await getScan(id);
  const host = scan ? siteLabel(scan.url, scan.demo) : "Unknown site";
  const grade = scan?.report.grade ?? { label: "Not found", tone: "warn" as const };
  const color = TONE[grade.tone];
  const t = scan?.report.trueCost;
  const fmt = (n: number) => `${t?.currency === "₹" ? "Rs " : t?.currency ?? ""}${n.toLocaleString("en-IN")}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#eef2f5", padding: 64, fontFamily: "sans-serif", color: "#14213d" }}>
        <div style={{ fontSize: 30, color: "#e0262b", fontWeight: 700 }}>DarkPattern X-Ray</div>
        <div style={{ fontSize: 76, fontWeight: 800, marginTop: 24, letterSpacing: -2 }}>{host}</div>
        <div style={{ display: "flex", alignItems: "center", marginTop: 40, gap: 56 }}>
          <div style={{ display: "flex", border: `5px solid ${color}`, borderRadius: 12, padding: 5, transform: "rotate(-4deg)" }}>
            <div style={{ display: "flex", flexDirection: "column", border: `3px solid ${color}`, borderRadius: 7, color, padding: "14px 30px" }}>
              <div style={{ fontSize: 72, fontWeight: 800 }}>{grade.label}</div>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{`Manipulation score ${scan?.report.score ?? 0} of 100`}</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 34, lineHeight: 1.35 }}>
            <div>{scan ? `${scan.findings.length} tricks found` : ""}</div>
            {t ? <div>{`Advertised ${fmt(t.advertised)}`}</div> : null}
            {t ? <div style={{ color: "#e0262b", fontWeight: 700 }}>{`You'd pay ${fmt(t.payable)}`}</div> : null}
          </div>
        </div>
      </div>
    ),
    size,
  );
}

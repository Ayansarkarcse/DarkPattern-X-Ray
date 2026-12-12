import type { IndiaIndex } from "@/lib/india";
import { PATTERN_IDS } from "@/lib/patterns";
import { loadDoc, saveDoc } from "@/lib/store";

/** Saving a new index needs XRAY_ADMIN_TOKEN outside development. */
function allowed(request: Request) {
  const token = process.env.XRAY_ADMIN_TOKEN;
  if (token) return request.headers.get("authorization") === `Bearer ${token}`;
  return process.env.NODE_ENV !== "production";
}

export async function GET() {
  return Response.json(await loadDoc<IndiaIndex>("india-index"));
}

export async function POST(request: Request) {
  if (!allowed(request)) return Response.json({ error: "Set XRAY_ADMIN_TOKEN and send it as a Bearer token." }, { status: 403 });
  let body: IndiaIndex;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Expected JSON." }, { status: 400 });
  }
  if (!Array.isArray(body.sites)) return Response.json({ error: "Missing sites." }, { status: 400 });
  const index: IndiaIndex = {
    ranAt: typeof body.ranAt === "string" ? body.ranAt : new Date().toISOString(),
    sites: body.sites.slice(0, 200).map((s) => ({
      url: String(s.url).slice(0, 300),
      host: String(s.host).slice(0, 120),
      sector: String(s.sector || "Other").slice(0, 40),
      scanId: s.scanId ? String(s.scanId).slice(0, 20) : undefined,
      score: typeof s.score === "number" ? s.score : undefined,
      grade: s.grade,
      patterns: (s.patterns || []).filter((p) => PATTERN_IDS.includes(p)),
      findingCount: Number(s.findingCount) || 0,
      trueCost: s.trueCost ?? null,
      skipped: s.skipped ? String(s.skipped).slice(0, 200) : undefined,
      depth: (["checkout", "cart", "browsed", "homepage"] as const).find((d) => d === s.depth),
      pages: typeof s.pages === "number" ? s.pages : undefined,
    })),
  };
  await saveDoc("india-index", index);
  return Response.json({ ok: true, sites: index.sites.length });
}

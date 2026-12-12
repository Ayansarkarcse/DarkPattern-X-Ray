import { scoreFindings } from "@/lib/patterns";
import { listScans } from "@/lib/store";
import type { ProbeResult } from "@/lib/scanner/probe";
import { findingsFromProbe, priceOnPage } from "@/lib/scanner/rules";
import { newTermFindings, termsFromExtension } from "@/lib/scanner/terms";

// Used by the browser extension: it runs the page detector in the tab the
// person is looking at and sends the signals here for the rule checks.

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

const MID_FLOW = /(cart|basket|bag|checkout|payment|billing|order|booking|review|confirm)/i;

export async function POST(request: Request) {
  let body: { probe?: ProbeResult; ticking?: number[]; terms?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Expected JSON." }, { status: 400, headers: CORS });
  }
  const probe = body.probe;
  if (!probe || !Array.isArray(probe.signals) || !Array.isArray(probe.elements)) {
    return Response.json({ error: "Missing page signals." }, { status: 400, headers: CORS });
  }
  probe.prices ??= [];

  // Late fees and price changes only count once you're past the product page.
  let midFlow = false;
  try {
    midFlow = MID_FLOW.test(new URL(probe.url).pathname) || MID_FLOW.test(probe.title ?? "");
  } catch {}

  const findings = findingsFromProbe(probe, {
    stepIndex: midFlow ? 1 : 0,
    feesSeenBefore: new Set(),
    tickingTimerIds: new Set((body.ticking ?? []).filter((n) => typeof n === "number")),
    promises: [],
  }).map((f) => ({ ...f, stepIndex: 0 }));

  // The same banner can match twice; keep one finding per pattern and element.
  const seen = new Set<string>();
  const unique = findings.filter((f) => {
    const key = `${f.pattern}:${f.boxes[0]?.x}:${f.boxes[0]?.y}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Membership terms the page doesn't show plainly (read in the tab, with its linked terms pages).
  const membership = termsFromExtension(body.terms);
  if (membership) unique.push(...newTermFindings(membership, unique));

  const { score, grade, patternsFound } = scoreFindings(unique);
  return Response.json({ findings: unique, score, grade, patternsFound, price: priceOnPage(probe) ?? null, membership, siteScan: await lastSiteScan(probe.url) }, { headers: CORS });
}

/**
 * The newest full agent scan of the same site, if this server has one. This page alone can look clean while
 * the checkout behind it adds fees, so the extension shows what the agent found further along.
 */
async function lastSiteScan(pageUrl: string) {
  let host: string, path: string;
  try {
    const u = new URL(pageUrl);
    host = u.hostname.replace(/^www\./, "");
    path = u.pathname;
  } catch {
    return null;
  }
  const scans = (await listScans().catch(() => [])).filter((s) => !s.demo && s.host.replace(/^www\./, "") === host);
  if (!scans.length) return null;
  const samePage = (s: (typeof scans)[number]) => {
    try {
      return new URL(s.url).pathname === path;
    } catch {
      return false;
    }
  };
  // Prefer a scan of this very page, then the newest scan of the site.
  const pick = scans.filter(samePage).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? [...scans].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  return { id: pick.id, createdAt: pick.createdAt, score: pick.score, grade: pick.grade, findingCount: pick.findingCount, trueCost: pick.trueCost ?? null, samePage: samePage(pick) };
}

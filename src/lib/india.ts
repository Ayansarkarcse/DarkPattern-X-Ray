import type { PatternId } from "./patterns";
import type { TrueCost } from "./types";

// The "India Dark Pattern Index": a dated batch scan of many sites, summarised.

export interface IndexSite {
  url: string;
  host: string;
  sector: string;
  scanId?: string;
  score?: number;
  grade?: { label: string; tone: "clean" | "warn" | "bad" };
  patterns: PatternId[];
  findingCount: number;
  trueCost?: TrueCost | null;
  /** Why the site wasn't scanned (robots.txt, blocked the browser, error). */
  skipped?: string;
  /** How far the agent got: only cart and checkout visits are deep enough to judge a site. */
  depth?: Depth;
  pages?: number;
}

export type Depth = "checkout" | "cart" | "browsed" | "homepage";
export const DEPTH_LABEL: Record<Depth, string> = {
  checkout: "Reached checkout",
  cart: "Reached the cart",
  browsed: "Browsed, nothing in the cart",
  homepage: "Homepage only",
};

/** How far a scan got, from the addresses and titles of the pages it visited. */
export function depthOf(pages: { url: string; title?: string; price?: { headline?: number; total?: number } }[]): Depth {
  // A cart or checkout page only counts if it shows a total: an empty cart (perhaps with suggested products) says nothing.
  const seen = (re: RegExp) => pages.some((p) => (re.test(p.url) || re.test(p.title ?? "")) && Boolean(p.price?.total));
  if (seen(/checkout|payment|\/pay\b|shipping|delivery-?address|review-?order/i)) return "checkout";
  if (seen(/\/(cart|bag|basket|viewcart)\b|shopping[- ]?(cart|bag)/i)) return "cart";
  return pages.length > 1 ? "browsed" : "homepage";
}

/** Deep enough to say something about the purchase path. */
export const judged = (s: IndexSite) => !s.skipped && s.score !== undefined && (s.depth === "cart" || s.depth === "checkout" || s.depth === undefined);

export interface IndiaIndex {
  ranAt: string;
  sites: IndexSite[];
}

const median = (xs: number[]) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

export function summarise(index: IndiaIndex) {
  const visited = index.sites.filter((s) => !s.skipped && s.score !== undefined);
  const scanned = visited.filter(judged);
  const withAny = scanned.filter((s) => s.patterns.length > 0);
  const share = (p: PatternId) => scanned.filter((s) => s.patterns.includes(p)).length;
  const creeps = scanned.filter((s) => s.trueCost).map((s) => ((s.trueCost!.payable - s.trueCost!.advertised) / s.trueCost!.advertised) * 100);
  const sectors = [...new Set(scanned.map((s) => s.sector))].map((sector) => {
    const rows = scanned.filter((s) => s.sector === sector);
    return { sector, sites: rows.length, withAny: rows.filter((s) => s.patterns.length).length, avgScore: Math.round(rows.reduce((t, s) => t + (s.score ?? 0), 0) / rows.length) };
  });
  return {
    total: index.sites.length,
    scanned: scanned.length,
    skipped: index.sites.length - visited.length,
    shallow: visited.length - scanned.length,
    withAny: withAny.length,
    share,
    medianCreepPct: median(creeps),
    creepSites: creeps.length,
    sectors,
  };
}

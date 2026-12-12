import type { StepSnapshot } from "./types";

export function stepName(step: Pick<StepSnapshot, "url" | "index">) {
  try {
    const u = new URL(step.url);
    const parts = u.pathname.split("/").filter(Boolean).map((p) => decodeURIComponent(p).replace(/\.\w+$/, ""));
    // Name the stage of the purchase when the address says it.
    const stage = parts.map((p) => p.toLowerCase().match(/^(cart|bag|basket|viewcart|checkout|payment|shipping|address|review)$/)?.[1]).filter(Boolean).pop();
    if (stage) return stage === "viewcart" ? "cart" : stage;
    // Otherwise the last readable part, skipping product codes such as "p-mp000000029450775" or "B09N3ZNHTY".
    const last = [...parts].reverse().find((p) => !/\d{4,}/.test(p) && !/^[A-Z0-9]{8,}$/.test(p) && p.length > 2 && !/^(dp|buy|otc|gp|product|products)$/i.test(p));
    if (!last) return parts.length ? "product" : "home";
    const name = last.replace(/[-_]+/g, " ").trim();
    return name.length > 24 ? "product" : name;
  } catch {
    return `page ${step.index + 1}`;
  }
}

export function hostOf(url: string) {
  try {
    return new URL(/^https?:/i.test(url) ? url : `https://${url}`).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function money(n: number, cur = "₹") {
  return `${cur}${n.toLocaleString(cur === "₹" ? "en-IN" : "en-US", { maximumFractionDigits: 2 })}`;
}

export function whenAgo(iso: string, now = Date.now()) {
  const s = Math.max(0, (now - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  const d = Math.floor(s / 86400);
  return d === 1 ? "yesterday" : `${d} days ago`;
}

export function gradeColor(tone: "clean" | "warn" | "bad") {
  return tone === "clean" ? "var(--clean)" : tone === "warn" ? "var(--warn)" : "var(--pen)";
}

const DEMO_NAMES: Record<string, string> = { "/demo/shop": "MegaDeal Bazaar", "/demo/fair": "Plainly Store" };

/** Display name for a scanned site: the demo stores get their shop names. */
export function siteLabel(url: string, demo?: boolean) {
  // Text that isn't an address (it has spaces) is shown exactly as typed.
  if (/\s/.test(url.trim())) return url.trim();
  try {
    const u = new URL(/^https?:/i.test(url) ? url : `https://${url}`);
    const key = Object.keys(DEMO_NAMES).find((k) => u.pathname.startsWith(k));
    if (key && (demo ?? true)) return DEMO_NAMES[key];
    return u.host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

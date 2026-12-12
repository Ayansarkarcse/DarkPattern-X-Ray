import { stepName } from "./format";
import { PATTERN_IDS, PATTERNS, type PatternId } from "./patterns";
import type { ScanRecord } from "./types";

// A self-audit draft for a business, laid out by the 13 items of Annexure 1 of
// India's 2023 dark patterns guidelines. It is a pre-audit aid: an automated
// walk of one purchase path, not a certificate of compliance.

const FIX: Record<PatternId, string> = {
  false_urgency: "Show timers and stock counts only when they are real, and let them run out for real.",
  fake_social_proof: "Show activity counts only from real, recent data, and say how they are counted.",
  basket_sneaking: "Leave every paid add-on, donation and insurance unticked until the shopper chooses it.",
  confirm_shaming: "Word the decline option neutrally, for example “No thanks”.",
  forced_action: "Let people see prices and buy without making an account, installing an app or sharing contacts.",
  subscription_trap: "State the renewal price and date in plain, readable text next to the button, and offer one-click cancel.",
  interface_interference: "Give “Accept” and “Reject” (or “Yes” and “No”) the same size, colour and placement.",
  bait_and_switch: "Honour the price shown on the product page through to payment.",
  drip_pricing: "Include every unavoidable fee in the first price shown.",
  disguised_ads: "Label sponsored content clearly, in readable text, before the content.",
  nagging: "Ask once. Remember a “no” and don’t ask again in the same visit.",
  trick_question: "Word each consent box as a plain positive question, unticked by default.",
  saas_billing: "Ask for clear consent before setting up any recurring debit or mandate, and show the amount and frequency.",
  misleading_claims: "Show discounts that match the prices on the page, keep every promise (free delivery, no extra fees) through to payment, and remove claims like “lowest price guaranteed” unless you can back them up.",
  rogue_malware: "Remove fake security warnings and any prompts to install software that the shopper didn’t ask for.",
};

export interface AuditItem {
  item: number;
  name: string;
  patterns: PatternId[];
  seen: { pattern: PatternId; title: string; evidence: string; page: string; pageIndex: number }[];
  fix: string[];
}

export function buildSelfAudit(rec: ScanRecord) {
  const byItem = new Map<number, AuditItem>();
  for (const id of PATTERN_IDS) {
    const c = PATTERNS[id].ccpa;
    const row = byItem.get(c.item) ?? { item: c.item, name: c.name, patterns: [], seen: [], fix: [] };
    row.patterns.push(id);
    row.fix.push(FIX[id]);
    byItem.set(c.item, row);
  }
  for (const f of rec.findings) {
    const row = byItem.get(PATTERNS[f.pattern].ccpa.item)!;
    const step = rec.steps[f.stepIndex];
    row.seen.push({ pattern: f.pattern, title: f.title, evidence: f.evidence.slice(0, 220), page: step ? stepName(step) : `page ${f.stepIndex + 1}`, pageIndex: f.stepIndex });
  }
  // Annexure 1 items in order, then the checks covered by other rules (item 0) at the end.
  const items = [...byItem.values()].sort((a, b) => (a.item || 99) - (b.item || 99));
  return { url: rec.url, scannedAt: rec.createdAt, reportId: rec.id, score: rec.report.score, grade: rec.report.grade.label, itemsSeen: items.filter((i) => i.seen.length).length, items };
}

export type SelfAudit = ReturnType<typeof buildSelfAudit>;

export function selfAuditMarkdown(a: SelfAudit, reportUrl?: string) {
  const day = new Date(a.scannedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const out: string[] = [];
  out.push(`# Dark pattern self-audit draft: ${a.url}`, "");
  out.push(`Automated check on ${day}. Score ${a.score}/100 (${a.grade}). Items with something to fix: ${a.itemsSeen} of ${a.items.length}.`);
  if (reportUrl) out.push("", `Evidence with screenshots: ${reportUrl}`);
  out.push(
    "",
    "> This is a pre-audit aid, not a certificate. It covers one logged-out purchase path on the day it ran. Pages behind a login, the app, cancelling a subscription and the payment step itself were not checked. “Not seen” does not mean compliant. Have a person review every item before any self-declaration.",
    "",
    "Laid out by Annexure 1 of the Guidelines for Prevention and Regulation of Dark Patterns, 2023 (CCPA), followed by misleading advertisement under s.2(28) of the Consumer Protection Act, 2019.",
    "",
    "| Item | Pattern | Result |",
    "| --- | --- | --- |",
  );
  for (const i of a.items) out.push(`| ${i.item || "Also"} | ${i.name} | ${i.seen.length ? `Seen (${i.seen.length})` : "Not seen in this check"} |`);
  for (const i of a.items.filter((x) => x.seen.length)) {
    out.push("", `## ${i.item ? `${i.item}. ` : ""}${i.name}`, "");
    for (const s of i.seen) out.push(`- **${s.title}** (page ${s.pageIndex + 1}, ${s.page}): ${s.evidence.replace(/\n+/g, " ")}`);
    out.push("", `What to change: ${[...new Set(i.seen.map((s) => FIX[s.pattern]))].join(" ")}`);
  }
  out.push("", "## Sign-off", "", "Reviewed by: ____________________   Role: ____________________   Date: __________", "");
  return out.join("\n");
}

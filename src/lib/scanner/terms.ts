// Membership terms: what a shopper is really agreeing to when they buy a membership or start a trial.
// Reads the page itself (including small print and collapsed sections) and the site's linked terms page,
// and notes where each term was shown, so terms kept out of sight before paying can be reported.

import type { BrowserContext, Page } from "playwright";
import type { PatternId } from "../patterns";
import type { Box, Finding, MembershipClause, MembershipTerms } from "../types";

interface ClauseRule {
  kind: MembershipClause["kind"];
  /** Plain words for the report: what you agree to. */
  label: string;
  re: RegExp;
  /** The pattern a hidden clause counts as, or null to list it without a finding. */
  pattern: PatternId | null;
  severity: 1 | 2 | 3;
}

// Kept as source text: the same list runs inside the page and on the fetched terms page.
const CLAUSE_SOURCE: [MembershipClause["kind"], string, string, PatternId | null, 1 | 2 | 3][] = [
  ["trial_converts", "The free or ₹1 trial turns into a paid plan", String.raw`(after (the |your )?(free |₹\s?\d+ |\d+[- ]day )?trial[^.]{0,80}(charg|bill|debit|₹|rs\.?\s?\d)|trial[^.]{0,40}(converts?|turns?|rolls? over|changes?) (in)?to (a )?paid)`, "saas_billing", 3],
  ["auto_debit", "Payments are taken automatically (auto-debit or mandate)", String.raw`(upi auto-?pay|auto-?pay mandate|e-?mandate|standing instruction|mandate (of|for) up to|auto-?debit|authori[sz]e [^.]{0,30}(recurring|automatic|future) (debits?|payments?|charges?))`, "saas_billing", 3],
  ["auto_renew", "It renews automatically until you cancel", String.raw`(auto(matically)?[- ]?renew|renews? automatically|will (automatically )?renew|recurring (charge|payment|billing)|continues? until (you )?cancel|unless (you )?cancel)`, "subscription_trap", 2],
  ["lock_in", "You are locked in for a minimum period", String.raw`(lock[- ]?in( period)?|minimum (term|period|commitment|subscription period|membership period) of|(cannot|can ?not|can'?t) (be )?cancel(led)? (before|during|within|for (the )?(first|initial))|commit(ted|ment)? (to|for) (a )?\d+[- ]months?)`, "subscription_trap", 3],
  ["cancel_fee", "Cancelling costs a fee", String.raw`((cancellation|early (termination|exit)|exit|termination) (fee|charge|penalty))`, "subscription_trap", 3],
  ["notice", "You must cancel well before it renews", String.raw`(cancel[^.,;]{0,50}(at least|no later than|a minimum of)?\s?\d+ (hours?|days?|business days?|working days?) (before|prior)|\d+[- ]days?'? (prior |advance )?(written )?notice)`, "subscription_trap", 2],
  ["cancel_channel", "You can only cancel by phone, email or in writing", String.raw`(cancel[^.]{0,60}\b(only )?(by|via|through) (calling|phone|telephone|e-?mail(ing)?|writing|a written request|post|letter|visiting|contacting (our )?(customer )?(care|support))|(call|write to|e-?mail) [^.]{0,40}to cancel|cancel[^.;]{0,60}\b(must|need to|has to|have to|should) (call|phone|e-?mail|write|visit|contact))`, "subscription_trap", 2],
  ["no_refund", "Fees are not refunded", String.raw`(non[- ]?refundable|not refundable|no refunds?\b|will not be refunded|cannot be refunded|refunds? (are|is|will) not (be )?(given|issued|provided|made))`, "misleading_claims", 2],
  ["price_change", "The price can be changed later", String.raw`((price|fee|charges?|amount)s? (may|can|might|is subject to|are subject to) (be )?(change|revis|increas)|reserves? the right to (change|modify|revise|increase) (the )?(price|fee|membership fee|subscription fee|charges)|at (our|its) (sole )?discretion[^.]{0,40}(price|fee))`, "misleading_claims", 2],
  ["benefits_change", "Benefits can be changed or withdrawn", String.raw`((benefits|perks|features|privileges)[^.]{0,40}(may|can|could) (be )?(change|modif|withdraw|discontinu|revis)|(change|modify|withdraw|discontinue) (any |the )?(benefits|perks|features|privileges))`, null, 1],
];

const RULES: ClauseRule[] = CLAUSE_SOURCE.map(([kind, label, src, pattern, severity]) => ({ kind, label, re: new RegExp(src, "i"), pattern, severity }));

/**
 * Runs in the page: is this a membership or subscription offer, which terms does it show, and how plainly?
 * strict is for pages the shopper didn't say were a membership: it needs a recurring price or a trial.
 */
const PAGE_SCRIPT = String.raw`((rules, strict) => {
  const RULES = rules.map(([kind, src]) => [kind, new RegExp(src, "i")]);
  const clean = (t) => (t || "").replace(/\s+/g, " ").trim();
  const text = clean(document.body.innerText).slice(0, 40000);
  // A recurring price, not an EMI instalment.
  let recurring = false;
  for (const m of text.matchAll(/(₹|rs\.?)\s?[\d,]+(\.\d+)?\s?(\/|per\s|a\s|every\s)(month|mo|year|yr|annum|week|quarter)\b/gi)) {
    const around = text.slice(Math.max(0, m.index - 100), m.index + m[0].length + 60);
    if (!/emi|instal|pay ?later|bnpl|loan|interest|finance|bajaj|credit card/i.test(around)) { recurring = true; break; }
  }
  const buttons = [...document.querySelectorAll("button, a, [role=button], input[type=submit]")].map((b) => clean(b.innerText || b.value)).filter((t) => t && t.length < 50);
  const joins = buttons.some((t) => /^(join|subscribe|start (my |your )?(free )?(trial|membership)|try (it )?(free|for)|get (plus|prime|pro|premium|membership|the (plan|pass))|buy (membership|plan|pass)|upgrade|choose (this )?plan|select (this )?plan|become a member)/i.test(t));
  // Strict (an ordinary shopping page): only a recurring price or a trial counts, not a "Join Plus" banner.
  const membership = recurring || /free trial|start (your |my )?(free )?trial/i.test(text) || (!strict && /(membership|subscription)/i.test(text) && joins);
  if (!membership) return { membership: false, clauses: [], links: [] };

  // Any CSS colour (lab(), oklch(), named) as rgba(), by letting a 1-pixel canvas paint it.
  const toRgb = (() => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1;
    const cx = cv.getContext("2d", { willReadFrequently: true });
    const cache = new Map();
    return (col) => {
      if (!col || /^rgba?\(/.test(col)) return col || "rgb(255, 255, 255)";
      if (cache.has(col)) return cache.get(col);
      cx.clearRect(0, 0, 1, 1);
      cx.fillStyle = "rgba(0, 0, 0, 0)";
      cx.fillStyle = col;
      cx.fillRect(0, 0, 1, 1);
      const d = cx.getImageData(0, 0, 1, 1).data;
      const out = "rgba(" + d[0] + ", " + d[1] + ", " + d[2] + ", " + (d[3] / 255) + ")";
      cache.set(col, out);
      return out;
    };
  })();
  const lum = (col) => {
    const m = toRgb(col).match(/\d+(\.\d+)?/g);
    if (!m) return 1;
    const [r, g, b] = m.slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const bgOf = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const c = toRgb(getComputedStyle(e).backgroundColor);
      const a = c.match(/[\d.]+/g);
      if (a && (a.length < 4 || Number(a[3]) > 0.5)) return c;
    }
    return "rgb(255, 255, 255)";
  };
  const contrast = (el) => {
    const a = lum(getComputedStyle(el).color), b = lum(bgOf(el));
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  };
  const shown = (el) => {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      if (e.tagName === "DETAILS" && !e.open && !(e.firstElementChild && e.firstElementChild.tagName === "SUMMARY" && e.firstElementChild.contains(el))) return false;
      const s = getComputedStyle(e);
      if (s.display === "none" || s.visibility === "hidden" || parseFloat(s.opacity) < 0.05) return false;
    }
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    // Inside a collapsed section: a clipping ancestor that doesn't contain it.
    const cx = r.left + r.width / 2, cy = r.top + Math.min(r.height, 20) / 2;
    for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.overflow === "visible" && s.overflowY === "visible") continue;
      const b = e.getBoundingClientRect();
      if (cx < b.left - 1 || cx > b.right + 1 || cy < b.top - 1 || cy > b.bottom + 1) return false;
    }
    return true;
  };
  const sentenceAt = (t, index) => {
    const stop = t.lastIndexOf(". ", index);
    const start = stop < 0 ? 0 : stop + 2;
    let end = t.indexOf(". ", index);
    if (end < 0) end = t.length; else end += 1;
    return t.slice(start, end).trim().slice(0, 240);
  };

  const clauses = [];
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    let el = n.parentElement;
    if (!el || ["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"].includes(el.tagName)) continue;
    // The block the text belongs to: climb out of inline tags (bold, links) but not into the surrounding section.
    if (!n.nodeValue.trim()) continue;
    while (/^(SPAN|A|B|STRONG|EM|I|U|SMALL|FONT|SUP|SUB|MARK|ABBR|CODE|BDI|TIME)$/.test(el.tagName) && el.parentElement && el.parentElement !== document.body && clean(el.parentElement.textContent).length <= 400) el = el.parentElement;
    // Never read a whole section as one block: fall back to the text's own element.
    if (el.querySelector("p, div, li, section, details, ul, ol, table, h1, h2, h3, h4")) el = n.parentElement;
    if (seen.has(el)) continue;
    seen.add(el);
    // Text nodes joined with spaces, so separate lines don't run together.
    const parts = [];
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let x; (x = tw.nextNode()); ) parts.push(x.nodeValue);
    const t = clean(parts.join(" "));
    if (!t || t.length > 600) continue;
    for (const [kind, re] of RULES) {
      const m = re.exec(t);
      if (!m) continue;
      let where = "plain", box = null;
      if (!shown(el)) where = "hidden";
      else {
        const s = getComputedStyle(el);
        const size = parseFloat(s.fontSize);
        if (size < 12.5 || contrast(el) < 3 || parseFloat(s.opacity) < 0.75) where = "small";
        const r = el.getBoundingClientRect();
        box = { x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) };
      }
      clauses.push({ kind, quote: sentenceAt(t, m.index), where, box, size: where === "small" ? parseFloat(getComputedStyle(el).fontSize) : null });
    }
  }

  // Links to the terms behind the offer, on this site.
  const links = [];
  for (const a of document.querySelectorAll("a[href]")) {
    const t = clean(a.innerText || a.getAttribute("aria-label") || "");
    if (!t || t.length > 60) continue;
    if (!/(terms|t ?& ?c|conditions|fine print|cancellation policy|refund policy|membership (rules|policy)|subscription policy)/i.test(t)) continue;
    let u;
    try { u = new URL(a.href, location.href); } catch { continue; }
    if (u.origin !== location.origin || u.href.split("#")[0] === location.href.split("#")[0]) continue;
    const near = /(member|subscri|plan|trial|refund|cancel|apply)/i.test(t) ? 0 : 1;
    links.push({ url: u.href.split("#")[0], text: t, near });
  }
  links.sort((a, b) => a.near - b.near);
  // Strict: only terms that name the membership or trial, not the site's general terms of use.
  const kept = strict ? links.filter((l) => l.near === 0) : links;
  return { membership: true, clauses, links: [...new Map(kept.map((l) => [l.url, l])).values()].slice(0, 2) };
})`;

interface PageTerms {
  membership: boolean;
  clauses: { kind: MembershipClause["kind"]; quote: string; where: "plain" | "small" | "hidden"; box: Box | null; size: number | null }[];
  links: { url: string; text: string }[];
}

const MEMBER_WORDS = /(member|subscri|plan\b|trial|renew|fee|charge|billing|cancel|refund|auto-?pay|mandate|debit|commit|lock-?in|benefit|perk|\bplus\b|\bprime\b|\bpass\b)/i;

/** Plain text of a terms page, split into sentences. */
function sentencesOf(html: string): string[] {
  const text = html
    .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/(p|li|div|h\d|tr|br|section)>/gi, ". ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#8377;|&#x20b9;/gi, "₹")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ");
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim().replace(/\.{2,}$/, "."))
    .filter((s) => s.length > 15 && s.length < 400);
}

const RANK = { plain: 0, small: 1, hidden: 2, terms: 3 } as const;

/**
 * Reads the membership terms on the current page and the terms pages it links to, and merges them into
 * `into` (one entry per kind of term, keeping the plainest place it was shown). Returns true if the page
 * offers a membership or subscription.
 */
export async function readMembershipTerms(page: Page, context: BrowserContext, stepIndex: number, into: MembershipTerms, strict = false): Promise<boolean> {
  const found = (await page.evaluate(`(${PAGE_SCRIPT})(${JSON.stringify(CLAUSE_SOURCE.map(([k, , src]) => [k, src]))}, ${strict})`).catch(() => null)) as PageTerms | null;
  if (!found?.membership) return false;
  const add = (c: Omit<MembershipClause, "label">) => {
    const rule = RULES.find((r) => r.kind === c.kind)!;
    const cur = into.clauses.find((x) => x.kind === c.kind);
    if (!cur) into.clauses.push({ ...c, label: rule.label });
    else if (RANK[c.where] < RANK[cur.where]) Object.assign(cur, c);
  };
  for (const c of found.clauses) add({ kind: c.kind, quote: c.quote, where: c.where, stepIndex, box: c.box ?? undefined, fontSize: c.size ?? undefined });

  for (const link of found.links) {
    if (into.termsPages.includes(link.url)) continue;
    into.termsPages.push(link.url);
    try {
      const res = await context.request.get(link.url, { timeout: 8000, maxRedirects: 3 });
      if (!res.ok() || !/html|text/i.test(res.headers()["content-type"] ?? "")) continue;
      const body = (await res.text()).slice(0, 400_000);
      for (const sentence of sentencesOf(body)) {
        if (!MEMBER_WORDS.test(sentence)) continue;
        for (const r of RULES) if (r.re.test(sentence)) add({ kind: r.kind, quote: sentence.slice(0, 240), where: "terms", stepIndex, url: link.url });
      }
    } catch {
      // A terms page that won't load is simply not read.
    }
  }
  return true;
}

/**
 * For the browser extension: the same reading, run in the tab the person is looking at. The linked terms
 * pages are fetched from the tab itself, so terms behind the person's own sign-in can be read too.
 * Defines self.__xrayTerms(), an async function returning { membership, clauses, termsPages }.
 */
export const EXTENSION_TERMS_SCRIPT = `self.__xrayTerms = async () => {
  const SOURCE = ${JSON.stringify(CLAUSE_SOURCE.map(([k, , src]) => [k, src]))};
  // The extension runs on every kind of page, so it uses the strict test.
  const found = (${PAGE_SCRIPT})(SOURCE, true);
  if (!found.membership) return { membership: false, clauses: [], termsPages: [] };
  const RULES = SOURCE.map(([kind, src]) => [kind, new RegExp(src, "i")]);
  const MEMBER_WORDS = ${MEMBER_WORDS.toString()};
  const RANK = ${JSON.stringify(RANK)};
  const sentencesOf = ${sentencesOf.toString()};
  const clauses = [];
  const add = (c) => {
    const cur = clauses.find((x) => x.kind === c.kind);
    if (!cur) clauses.push(c);
    else if (RANK[c.where] < RANK[cur.where]) Object.assign(cur, c);
  };
  for (const c of found.clauses) add({ kind: c.kind, quote: c.quote, where: c.where, box: c.box || undefined, fontSize: c.size || undefined });
  const termsPages = [];
  for (const link of found.links) {
    termsPages.push(link.url);
    try {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 8000);
      const res = await fetch(link.url, { credentials: "include", signal: ctl.signal });
      clearTimeout(timer);
      if (!res.ok || !/html|text/i.test(res.headers.get("content-type") || "")) continue;
      const body = (await res.text()).slice(0, 400000);
      for (const sentence of sentencesOf(body)) {
        if (!MEMBER_WORDS.test(sentence)) continue;
        for (const [kind, re] of RULES) if (re.test(sentence)) add({ kind, quote: sentence.slice(0, 240), where: "terms", url: link.url });
      }
    } catch (e) {
      // A terms page that won't load is simply not read.
    }
  }
  return { membership: true, clauses, termsPages };
};
`;

/** Checks what the extension sent and adds the labels. Null if the page offers no membership. */
export function termsFromExtension(raw: unknown): MembershipTerms | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as { membership?: unknown; clauses?: unknown; termsPages?: unknown };
  if (r.membership !== true || !Array.isArray(r.clauses)) return null;
  const clauses: MembershipClause[] = [];
  for (const c of r.clauses.slice(0, 20) as Record<string, unknown>[]) {
    const rule = RULES.find((x) => x.kind === c?.kind);
    if (!rule || typeof c.quote !== "string" || !(typeof c.where === "string" && c.where in RANK) || clauses.some((x) => x.kind === rule.kind)) continue;
    const b = c.box as Box | undefined;
    const box = b && [b.x, b.y, b.w, b.h].every((n) => typeof n === "number") ? { x: b.x, y: b.y, w: b.w, h: b.h } : undefined;
    let url: string | undefined;
    try {
      if (typeof c.url === "string" && /^https?:/.test(new URL(c.url).protocol)) url = c.url;
    } catch {}
    clauses.push({
      kind: rule.kind,
      label: rule.label,
      quote: c.quote.slice(0, 240),
      where: c.where as MembershipClause["where"],
      stepIndex: 0,
      box,
      fontSize: typeof c.fontSize === "number" ? c.fontSize : undefined,
      url,
    });
  }
  const termsPages = Array.isArray(r.termsPages) ? (r.termsPages as unknown[]).filter((u): u is string => typeof u === "string").slice(0, 2) : [];
  return { clauses, termsPages };
}

const WHERE_WORDS = {
  small: (c: MembershipClause) => `only in small print${c.fontSize ? ` (${Math.round(c.fontSize)}px)` : ""}`,
  hidden: () => "only inside a collapsed section or pop-up you have to open",
  terms: () => "only on a separate terms page, not on the page where you sign up",
} as const;

const squash = (t: string) => t.toLowerCase().replace(/[^a-z0-9₹]+/g, "");
const sameSpot = (a?: Box, b?: Box) => !!a && !!b && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * The hidden-term findings that aren't already reported: a small-print or pop-up check may have quoted the
 * same sentence or circled the same spot under another name.
 */
export function newTermFindings(terms: MembershipTerms, existing: Finding[]): Finding[] {
  return hiddenTermFindings(terms).filter((f) => {
    const quote = squash(f.evidence).slice(0, 40);
    return !existing.some((g) => (quote.length >= 20 && squash(g.evidence).includes(quote)) || (g.stepIndex === f.stepIndex && sameSpot(f.boxes[0], g.boxes[0])));
  });
}

/** Findings for terms that matter but weren't shown plainly anywhere before payment. */
export function hiddenTermFindings(terms: MembershipTerms): Finding[] {
  const out: Finding[] = [];
  for (const c of terms.clauses) {
    const rule = RULES.find((r) => r.kind === c.kind);
    if (!rule?.pattern || c.where === "plain") continue;
    out.push({
      id: `m${Date.now().toString(36)}${out.length}`,
      pattern: rule.pattern,
      severity: rule.severity,
      title: `Hidden membership term: ${rule.label.charAt(0).toLowerCase()}${rule.label.slice(1)}`,
      evidence: c.quote,
      explanation: `This is shown ${WHERE_WORDS[c.where](c)}. A term like this changes what the membership costs you or how you can leave, so it should be stated plainly before you pay.${rule.pattern === "misleading_claims" ? " Leaving out important information is a misleading advertisement under s.2(28) of the Consumer Protection Act, 2019." : ""}`,
      stepIndex: c.stepIndex,
      boxes: c.box ? [c.box] : [],
      source: "rules",
      signal: `terms_${c.kind}`,
    });
  }
  return out;
}

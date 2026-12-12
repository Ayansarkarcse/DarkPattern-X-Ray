import { PATTERNS, type PatternId } from "../patterns";
import type { CancelResult, Box, Finding, PricePoint, TrueCost } from "../types";
import type { ProbeResult, ProbeSignal } from "./probe";

const PAID_ADDON = /(₹|rs\.?\s?\d|\$|€|£|insurance|protection|warranty|donat|tip\b|cover|guarantee|priority|express|gift ?wrap|membership|plan\b|add-?on|extended)/i;
const MARKETING = /(newsletter|offers|promotion|marketing|e-?mails?|sms|whats ?app|partners|third[- ]part|updates|personali[sz]ed ads|share my)/i;

export interface RuleContext {
  stepIndex: number;
  /** Fee lines seen on earlier steps, normalised. */
  feesSeenBefore: Set<string>;
  /** Timer candidate ids whose text changed between two reads. */
  tickingTimerIds: Set<number>;
  /**
   * Price promises ("No hidden charges", "Free delivery") seen so far in this scan. Shared across steps so a
   * fee added later can be checked against them; the rules add to it.
   */
  promises?: { kind: "fees" | "delivery"; text: string; stepIndex: number; box: Box; reported?: boolean }[];
}

let counter = 0;
const fid = () => `r${Date.now().toString(36)}${(counter++).toString(36)}`;

function make(pattern: PatternId, s: ProbeSignal, ctx: RuleContext, title: string, explanation: string, boxes?: Box[]): Finding {
  return {
    id: fid(),
    pattern,
    severity: PATTERNS[pattern].severity,
    title,
    evidence: s.text,
    explanation,
    stepIndex: ctx.stepIndex,
    boxes: boxes ?? [s.box],
    source: "rules",
    elementId: s.id,
    signal: s.kind,
  };
}

const norm = (t: string) => t.toLowerCase().replace(/[\d,.\s₹$€£]+/g, " ").trim();

export function findingsFromProbe(p: ProbeResult, ctx: RuleContext): Finding[] {
  const out: Finding[] = [];
  const ticking = p.signals.filter((s) => s.kind === "timer_candidate" && ctx.tickingTimerIds.has(s.id));
  if (ticking.length) {
    const s = ticking[0];
    out.push(make("false_urgency", s, ctx, "Countdown timer running on the page",
      `A clock (“${s.text}”) is counting down while you shop. Timers like this often reset or have no real deadline behind them; they exist to rush the decision.`,
      ticking.slice(0, 3).map((t) => t.box)));
  }

  for (const s of p.signals) {
    switch (s.kind) {
      case "urgency":
        out.push(make("false_urgency", s, ctx, "Scarcity or deadline pressure",
          `The page says “${s.text}”. There’s no way to check this claim, and it is placed where it pushes you to buy now rather than compare.`));
        break;
      case "social_proof":
        out.push(make("fake_social_proof", s, ctx, "Unverifiable “other shoppers” claim",
          `“${s.text}” creates a feeling of competition for the item. The number can’t be verified and is a common pressure tactic.`));
        break;
      case "prechecked": {
        const box = s.extra?.labelBox ? (JSON.parse(String(s.extra.labelBox)) as Box) : s.box;
        if (PAID_ADDON.test(s.text)) {
          out.push(make("basket_sneaking", s, ctx, "Paid extra is ticked for you",
            `“${s.text}” is already selected. Unless you notice and untick it, you pay for something you never chose.`, [box]));
        } else if (MARKETING.test(s.text)) {
          out.push(make("interface_interference", s, ctx, "Marketing consent is pre-ticked",
            `“${s.text}” is ticked by default. Consent should be something you give, not something you have to find and take back.`, [box]));
        }
        break;
      }
      case "trick_wording":
        out.push(make("trick_question", s, ctx, "Confusing double-negative checkbox",
          `“${s.text}” uses negative wording that makes it unclear whether ticking means yes or no.`));
        break;
      case "confirmshame":
        out.push(make("confirm_shaming", s, ctx, "Guilt-trip on the “no” option",
          `To decline, you have to click “${s.text}”. Wording a refusal as an insult to yourself is designed to make saying no uncomfortable.`));
        break;
      case "fee": {
        const key = norm(s.text);
        if (ctx.stepIndex > 0 && !ctx.feesSeenBefore.has(key)) {
          out.push(make("drip_pricing", s, ctx, "Fee revealed late in checkout",
            `“${s.text}” first appears at step ${ctx.stepIndex + 1}, after the price you were shown earlier. The real cost was not visible when you decided.`));
        }
        break;
      }
      case "fineprint":
        out.push(make("subscription_trap", s, ctx, "Recurring charge hidden in small print",
          `“${s.text}” is shown at ${s.extra?.fontSize}px${Number(s.extra?.contrast) < 3 ? ` with low contrast (${s.extra?.contrast}:1)` : ""}. Terms that commit you to repeat payments are styled to be overlooked.`));
        break;
      case "cookie_no_reject":
        out.push(make("interface_interference", s, ctx, "Cookie banner has no “Reject” button",
          `You can click “${s.extra?.accept}” in one step, but there is no equally easy way to refuse. Refusing should be as easy as accepting.`));
        break;
      case "cookie_imbalance":
        out.push(make("interface_interference", s, ctx, "“Reject” is made smaller than “Accept”",
          `“${s.extra?.reject}” is styled to be much less noticeable than “${s.extra?.accept}”, steering you toward the choice the site prefers.`));
        break;
      case "price_change":
        if (ctx.stepIndex > 0) {
          out.push(make("bait_and_switch", s, ctx, "Price changed after you committed",
            `“${s.text}” appears only at step ${ctx.stepIndex + 1}, after you chose the product at the advertised price.`));
        }
        break;
      case "nag_modal":
        out.push(make("nagging", s, ctx, "Pop-up blocks the page",
          `A large overlay interrupts what you came to do: “${s.text.slice(0, 120)}”.`));
        break;
      case "saas_billing": {
        const small = Number(s.extra?.fontSize) < 12.5 || Number(s.extra?.contrast) < 3;
        out.push(make("saas_billing", s, ctx, small ? "Auto-debit set-up hidden in small print" : "Trial sets up an auto-debit mandate",
          `“${s.text.slice(0, 160)}”. Agreeing to a trial should not quietly authorise recurring debits${small ? `, and this is shown at ${s.extra?.fontSize}px where it is easy to miss` : " larger than the plan you chose"}.`));
        break;
      }
      case "scareware": {
        // One warning box often has several alarming lines: report it once, mark them all.
        if (out.some((f) => f.pattern === "rogue_malware")) break;
        const all = p.signals.filter((x) => x.kind === "scareware");
        out.push(make("rogue_malware", s, ctx, "Fake security warning",
          `“${s.text.slice(0, 140)}”. A website cannot scan your device for viruses; warnings like this exist to scare you into installing or buying something.`,
          all.slice(0, 3).map((x) => x.box)));
        break;
      }
      case "pay_more":
        out.push(make("interface_interference", s, ctx, "Pay-more prompt for faster service",
          `“${s.text.slice(0, 140)}”. Suggesting that paying extra or tipping in advance gets you served faster pressures you to pay more than the fare. India’s CCPA fined Rapido and Ola ₹10 lakh each in 2026 for prompts like this.`));
        break;
      case "forced_action":
        if (out.some((f) => f.pattern === "forced_action")) break;
        out.push(make("forced_action", s, ctx, "Made to sign up or install to continue",
          `“${s.text.slice(0, 140)}”. Seeing a price or finishing a purchase shouldn’t require handing over an account, an app install or your data.`));
        break;
      case "claim":
        if (out.some((f) => f.signal === "claim" && f.evidence === s.text)) break;
        out.push({
          ...make("misleading_claims", s, ctx, "Claim the page doesn’t back up",
            `“${s.text.slice(0, 140)}”. Nothing on the page says where this comes from. A superlative or guarantee like this has to be true and provable; otherwise it is a misleading advertisement.`),
          severity: 1,
        });
        break;
      case "discount": {
        const f = discountCheck(p, s, ctx);
        if (f) out.push(f);
        break;
      }
      case "promise":
        if (ctx.promises && !ctx.promises.some((x) => x.text === s.text)) ctx.promises.push({ kind: s.extra?.kind === "delivery" ? "delivery" : "fees", text: s.text, stepIndex: ctx.stepIndex, box: s.box });
        break;
      case "ad_label":
        out.push(make("disguised_ads", s, ctx, "Ad label is tiny",
          `The “${s.text}” label is barely visible, so the paid placement reads like regular content.`));
        break;
    }
  }
  out.push(...brokenPromises(p, ctx, out));
  return out;
}

/** "60% off" checked against the crossed-out price and the price beside it. */
function discountCheck(p: ProbeResult, s: ProbeSignal, ctx: RuleContext): Finding | null {
  const said = Number(s.extra?.pct);
  if (!said) return null;
  const near = (b: Box) => Math.abs(b.y + b.h / 2 - (s.box.y + s.box.h / 2)) <= 120 && Math.abs(b.x - s.box.x) <= 700;
  const dist = (b: Box) => Math.hypot(b.x - s.box.x, b.y - s.box.y);
  const priced = p.prices.filter((x) => near(x.box)).map((x) => ({ ...x, money: parseMoney(x.text) })).filter((x) => x.money);
  const was = priced.filter((x) => x.struck).sort((a, b) => dist(a.box) - dist(b.box))[0];
  if (!was) return null;
  const now = priced.filter((x) => !x.struck && x.money!.amount < was.money!.amount).sort((a, b) => dist(a.box) - dist(b.box))[0];
  if (!now) return null;
  const actual = Math.round(((was.money!.amount - now.money!.amount) / was.money!.amount) * 100);
  if (said - actual < 5) return null;
  const cur = was.money!.currency;
  return {
    ...make("misleading_claims", s, ctx, "Discount bigger than the prices show",
      `The page says “${said}% off”, but ${cur}${now.money!.amount.toLocaleString("en-IN")} against ${cur}${was.money!.amount.toLocaleString("en-IN")} is ${actual}% off. Overstating a discount makes the deal look better than it is.`,
      [s.box, was.box, now.box]),
    signal: "discount",
  };
}

/** A fee or delivery charge after the site promised there would be none. Reported once per scan. */
function brokenPromises(p: ProbeResult, ctx: RuleContext, already: Finding[]): Finding[] {
  const out: Finding[] = [];
  for (const promise of ctx.promises ?? []) {
    if (promise.reported) continue;
    // "No hidden charges" beside a fee that is shown isn't broken; "no extra charges" or "free delivery" beside one is.
    if (promise.stepIndex === ctx.stepIndex && /hidden/i.test(promise.text)) continue;
    let charge: { text: string; box: Box; id: number } | null = null;
    if (promise.kind === "fees") {
      const fee = p.signals.find((x) => x.kind === "fee" && !/free|waived|₹\s?0(\.0+)?\b|rs\.?\s?0\b/i.test(x.text));
      if (fee) charge = fee;
    } else {
      const line = p.prices.find((x) => !x.struck && /(delivery|shipping) (fee|charges?)/i.test(x.context) && !/free/i.test(x.context) && (parseMoney(x.text)?.amount ?? 0) > 0);
      if (line) charge = { text: line.context.slice(0, 80), box: line.box, id: line.id };
    }
    if (!charge) continue;
    promise.reported = true;
    if (already.some((f) => f.signal === "broken_promise")) continue;
    const where = promise.stepIndex === ctx.stepIndex ? "on this same page" : `on page ${promise.stepIndex + 1}`;
    out.push({
      id: fid(),
      pattern: "misleading_claims",
      severity: 3,
      title: promise.kind === "fees" ? "Promised no extra charges, then added one" : "Promised free delivery, then charged for it",
      evidence: `“${promise.text}” ${where}; then “${charge.text.slice(0, 80)}”.`,
      explanation: "The site made a promise about the price and broke it before payment. Advertising a price that the checkout doesn’t honour is a misleading advertisement.",
      stepIndex: ctx.stepIndex,
      boxes: promise.stepIndex === ctx.stepIndex ? [charge.box, promise.box] : [charge.box],
      source: "rules",
      elementId: charge.id,
      signal: "broken_promise",
    });
  }
  return out;
}

export function feeKeys(p: ProbeResult): string[] {
  return p.signals.filter((s) => s.kind === "fee").map((s) => norm(s.text));
}

const MONEY = /(₹|rs\.?\s?|inr\s?|\$|€|£)\s?(\d[\d,]*(?:\.\d{1,2})?)/i;
const TOTAL_LABEL = /(grand total|order total|total amount|total payable|amount payable|amount to pay|you pay|to pay|total)/i;
/** Amounts that are not the price of the thing in the basket: list prices, add-ons, offers. */
const NOT_THE_PRICE = /(m\.?\s?r\.?\s?p|list price|was\b|cashback|warrant|protection|insurance|\bemi\b|\/\s?(mo|month)\b|per month|you save|\bsave\b|saving|saved|discount|coupon|bank offer|offer price|get (this|it) for|min(imum)?\.? (purchase|order)|orders? (above|over)|starting (at|from)|up ?to\b)/i;
const NOT_THE_PRICE_AFTER = /^\s*(\.\d+\s*)?(off\b|saved|cashback|discount|savings?)/i;

/** The words right before and after the amount, which say what the amount is. */
function labelOf(text: string, context: string): { before: string; after: string } {
  const at = context.indexOf(text);
  if (at < 0) return { before: "", after: "" };
  return { before: context.slice(Math.max(0, at - 40), at), after: context.slice(at + text.length, at + text.length + 20) };
}

function parseMoney(t: string): { amount: number; currency: string } | null {
  const m = t.match(MONEY);
  if (!m) return null;
  const amount = Number(m[2].replace(/,/g, ""));
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const sym = m[1].trim().toLowerCase();
  const currency = sym === "$" || sym === "€" || sym === "£" ? m[1].trim() : "₹";
  return { amount, currency };
}

/** Reads the headline price and the running total off a page. */
export function priceOnPage(p: ProbeResult): PricePoint | undefined {
  let headline: { amount: number; currency: string; size: number } | null = null;
  let total: { amount: number; currency: string; rank: number; size: number; y: number } | null = null;
  for (const pr of p.prices) {
    const money = parseMoney(pr.text);
    if (!money) continue;
    const { before, after } = labelOf(pr.text, pr.context);
    if (NOT_THE_PRICE.test(`${before} ${pr.text}`) || NOT_THE_PRICE_AFTER.test(after)) continue;
    if (!pr.struck && pr.box.y < 1400 && (!headline || pr.fontSize > headline.size)) headline = { ...money, size: pr.fontSize };
    const label = `${pr.context} ${pr.text}`;
    if (!pr.struck && !/^\s*[-−]/.test(pr.text) && TOTAL_LABEL.test(label)) {
      // How sure the label is that this is what you pay: payable > total > bag or subtotal.
      const rank = /grand total|order total|total amount|payable|amount to pay|you pay|to pay/i.test(label)
        ? 3
        : /sub-?total|(bag|cart|basket|item'?s?|product'?s?) total/i.test(label) ? 1 : 2;
      // Among equals, the emphasised one (bigger type), then the one further down the page.
      if (!total || rank > total.rank || (rank === total.rank && (pr.fontSize > total.size || (pr.fontSize === total.size && pr.box.y >= total.y))))
        total = { ...money, rank, size: pr.fontSize, y: pr.box.y };
    }
  }
  if (!headline && !total) return undefined;
  return {
    headline: headline?.amount,
    total: total?.amount,
    currency: (total ?? headline)!.currency,
  };
}

/** Advertised price (first page) against the last total shown before payment. */
/**
 * Advertised price against the final total. The advertised price is the one on the page where
 * the agent pressed "Add to cart" (or "Buy now"); without that page there is nothing fair to compare.
 */
export function trueCostFrom(prices: (PricePoint | undefined)[], productStep: number | null): TrueCost | null {
  if (productStep === null) return null;
  const first = prices[productStep];
  const last = [...prices.slice(productStep + 1)].reverse().find((p) => p?.total);
  if (!first?.headline || !last?.total) return null;
  if (last.total <= first.headline * 1.01) return null;
  // A cart total over three times the product price means a misread amount or a changed quantity, not a hidden fee.
  if (last.total > first.headline * 3) return null;
  return { advertised: first.headline, payable: last.total, currency: last.currency };
}

/** Findings about the cancel flow as a whole, added once the agent has finished trying to cancel. */
export function cancelFindings(c: CancelResult, steps: number): Finding[] {
  const out: Finding[] = [];
  const last = Math.max(0, steps - 1);
  const base = { source: "rules" as const, boxes: [], stepIndex: last };
  if (c.reached && c.clicks > 2) {
    out.push({
      ...base,
      id: fid(),
      pattern: "subscription_trap",
      severity: PATTERNS.subscription_trap.severity,
      title: `Cancelling took ${c.clicks} clicks`,
      evidence: `${c.clicks} clicks across ${c.pages} screens to cancel${c.offers.length ? `, past ${c.offers.length} “are you sure” or discount screen${c.offers.length === 1 ? "" : "s"}` : ""}${c.requiredQuestions ? `, and ${c.requiredQuestions} required question${c.requiredQuestions === 1 ? "" : "s"}` : ""}.`,
      explanation: "India’s guidelines list making cancellation “a complex and lengthy process” as a subscription trap. Leaving should take about as much effort as joining: one or two clicks.",
      signal: "cancel_steps",
    });
  }
  if (c.reached && c.offers.length >= 2) {
    out.push({
      ...base,
      id: fid(),
      pattern: "nagging",
      severity: PATTERNS.nagging.severity,
      title: `${c.offers.length} screens tried to talk you out of it`,
      evidence: c.offers.map((o) => `“${o}”`).join(" "),
      explanation: "Asking once is fair. Repeating the same request after a clear “cancel” is nagging.",
      signal: "cancel_offers",
    });
  }
  if (!c.reached && steps > 1) {
    out.push({
      ...base,
      id: fid(),
      pattern: "subscription_trap",
      severity: PATTERNS.subscription_trap.severity,
      title: "Couldn’t find a way to cancel",
      evidence: `After ${c.clicks} clicks across ${c.pages} screens there was still no way to finish cancelling.`,
      explanation: "If a person can’t find the way out, the subscription keeps charging. Check by hand: the way out may need a login, a phone call or the app.",
      signal: "cancel_missing",
    });
  }
  return out;
}

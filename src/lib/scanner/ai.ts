import { ApiError, GoogleGenAI, ThinkingLevel } from "@google/genai";
import { z } from "zod";
import { PATTERNS, PATTERN_IDS, type PatternId } from "../patterns";
import type { Finding } from "../types";
import type { ProbeResult } from "./probe";

// Page review by Google's Gemini API (free tier works: get a key at aistudio.google.com).
// Without a key, scans run on the rule checks alone.

const EFFORT = (process.env.XRAY_EFFORT || "low").toUpperCase() as "LOW" | "MEDIUM" | "HIGH";
// A model slower than this counts as unavailable and the next one is tried.
const TIMEOUT_MS = Number(process.env.XRAY_AI_TIMEOUT_MS) || 25000;
const apiKey = () => process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

export const AI_NAME = "Gemini";

export function aiConfigured() {
  if (process.env.XRAY_AI === "off") return false;
  return Boolean(apiKey());
}

let client: GoogleGenAI | null = null;
function getClient() {
  if (!client) client = new GoogleGenAI({ apiKey: apiKey() });
  return client;
}

/**
 * Which model to use. XRAY_MODEL wins; otherwise ask the API which models this
 * key can use and prefer the newest stable Flash, then the newest Flash-Lite.
 * Model names change often, so nothing is hard-coded beyond a last resort.
 */
let candidates: string[] | null = null;
let current = 0;
let switchedAt = 0;
// Free-tier quotas refill, so after a while go back to the preferred model.
const RETRY_PREFERRED_MS = 10 * 60_000;
function nextModel() {
  current += 1;
  switchedAt = Date.now();
}

const version = (name: string) => Number(/gemini-(\d+(?:\.\d+)?)/.exec(name)?.[1] ?? 0);

async function modelCandidates(): Promise<string[]> {
  if (candidates) return candidates;
  if (process.env.XRAY_MODEL) return (candidates = process.env.XRAY_MODEL.split(",").map((s) => s.trim()).filter(Boolean));
  const names: string[] = [];
  try {
    const pager = await getClient().models.list({ config: { pageSize: 200 } });
    for await (const m of pager) {
      const name = (m.name ?? "").replace(/^models\//, "");
      if (name && (!m.supportedActions || m.supportedActions.includes("generateContent"))) names.push(name);
    }
  } catch (e) {
    console.error("[xray] Couldn't list Gemini models:", e);
  }
  const byNewest = (re: RegExp) => names.filter((n) => re.test(n)).sort((a, b) => version(b) - version(a));
  const flash = byNewest(/^gemini-\d+(\.\d+)?-flash$/);
  const lite = byNewest(/^gemini-\d+(\.\d+)?-flash-lite$/);
  candidates = [...flash, ...lite];
  if (!candidates.length) candidates = ["gemini-2.5-flash", "gemini-2.5-flash-lite"];
  console.log(`[xray] Gemini models to try, in order: ${candidates.join(", ")}`);
  return candidates;
}

/** Errors that mean "this model can't answer right now": try the next one. */
function modelUnavailable(e: unknown) {
  if (!(e instanceof ApiError)) return false;
  if ([403, 404, 500, 503].includes(e.status)) return true; // no access, gone, or overloaded
  return e.status === 429 && /limit:\s*0\b|free.?tier|not available/i.test(e.message);
}

/** Google returns errors as JSON text; keep just the sentence. */
function readable(e: ApiError) {
  try {
    return (JSON.parse(e.message).error?.message as string) ?? e.message;
  } catch {
    return e.message;
  }
}

const Analysis = z.object({
  page_kind: z.string().describe("What this page is, e.g. product page, cart, checkout, sign-up form, pricing page."),
  advertised_price: z.number().nullable().describe("On a product or pricing page: the main price the shopper is shown, as a plain number. Null otherwise."),
  total_to_pay: z.number().nullable().describe("On a cart, checkout or payment page: the total the shopper would pay now, as a plain number. Null if not shown."),
  findings: z.array(
    z.object({
      pattern: z.enum(PATTERN_IDS as [PatternId, ...PatternId[]]),
      severity: z.enum(["low", "medium", "high"]),
      title: z.string().describe("Short, specific headline, under 60 characters."),
      evidence: z.string().describe("Exact text quoted from the page, or a precise description of what is visible."),
      explanation: z.string().describe("Two sentences at most: why this manipulates the visitor."),
      element_ids: z.array(z.number().int()).describe("Ids of the elements that show the problem. Empty if none apply."),
    }),
  ),
  next_action: z.object({
    kind: z.enum(["click", "done"]),
    element_id: z.number().int().nullable(),
    reason: z.string().describe("One short sentence, shown to the user, e.g. 'Opening the cart to see the full price'."),
  }),
});
export type AiAnalysis = z.infer<typeof Analysis>;

/** The JSON Schema Gemini constrains its answer to, minus keys it doesn't need. */
function schemaFor(s: z.ZodType) {
  const strip = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(strip);
    if (v && typeof v === "object") {
      const out: Record<string, unknown> = {};
      for (const [k, x] of Object.entries(v)) if (!["$schema", "minimum", "maximum", "additionalProperties"].includes(k)) out[k] = strip(x);
      return out;
    }
    return v;
  };
  return strip(z.toJSONSchema(s));
}
const ANALYSIS_SCHEMA = schemaFor(Analysis);

const SYSTEM = `You audit websites for dark patterns: interface designs that manipulate people into spending money, sharing data or agreeing to things they did not intend.

You control a browser acting as an ordinary shopper or new user. On each step you see a screenshot of the page plus a list of elements with numeric ids. You do two things:

1. Report dark patterns visible on THIS page that are not already in the "Already reported" list. Use only these pattern ids:
${PATTERN_IDS.map((id) => `- ${id}: ${PATTERNS[id].name}. ${PATTERNS[id].what}`).join("\n")}

Report only what you can see on this page. Quote the page's own words as evidence. Do not report ordinary marketing, normal prices, or honest stock information that does not pressure anyone. Compare with earlier steps when relevant: an item in the cart the shopper never added is basket_sneaking; a price that rose since an earlier step without explanation is bait_and_switch or drip_pricing. On a product page, compare what is sold (the title by the price) with the main product photos. If the photos mainly show a different, more expensive item (a phone when the listing is a phone case, a drone when it is a screen guard, a full set when it is one part) and neither the photos nor the title near the price make clear what you actually get, report misleading_claims with the title as evidence. Photos that show the accessory fitted on the device, with the accessory clearly the subject, are fine.

Not dark patterns on their own: an ad that carries a visible "Ad" or "Sponsored" label; a bank-card or coupon price shown beside the regular price; a store-wide statistic about the shop rather than this product (such as orders delivered in a city); a delivery cut-off ("order within 2 hours to get it tomorrow"); asking the shopper to log in or give a phone number to place the order or complete checkout (forced_action means being made to do something unrelated, like install an app or sign up for a membership, or log in just to see the price); automatic renewal, billing or cancellation terms stated in readable text next to the price or button (that is disclosure: subscription_trap and saas_billing are for terms that are hidden, tiny, pre-ticked or contradicted); a total that is higher only because of a pre-ticked add-on (that is basket_sneaking, not drip_pricing, and only if it was ticked for the shopper). If the page is clean, return an empty findings list. A false accusation hurts credibility more than a missed finding.

2. Choose the next element to click to move further toward the point of purchase or sign-up, where manipulation is most common: open a product, add it to the cart, go to the cart, proceed to checkout, start a trial or sign up. Do not dismiss pop-ups or cookie banners unless they block progress. Never click anything that would submit a payment, place an order or confirm a purchase: when the next step would do that, choose "done". Also choose "done" when there is nowhere useful left to go. Stay on the same website.

Answer with JSON only, matching the given schema.`;

interface StepMemory {
  index: number;
  url: string;
  pageKind: string;
  prices: string[];
  action: string;
}

export async function analyzeStep(args: {
  probe: ProbeResult;
  screenshotJpegBase64: string;
  stepIndex: number;
  history: StepMemory[];
  alreadyReported: Finding[];
  clickedIds: number[];
  signal?: AbortSignal;
  /** In cancel mode the agent is leaving a membership, not buying. */
  goal?: "checkout" | "cancel" | "membership";
}): Promise<AiAnalysis> {
  const { probe, history, alreadyReported } = args;
  const elements = probe.elements
    .map((e) => {
      const state = e.checked === null ? "" : e.checked ? " [checked]" : " [unchecked]";
      const href = e.href && !e.href.startsWith("javascript") ? ` href=${e.href}` : "";
      return `#${e.id} <${e.tag}${e.type ? ` type=${e.type}` : ""}>${state} "${e.text}"${href}`;
    })
    .join("\n");

  const goal =
    args.goal === "cancel"
      ? "\nThis time the shopper is cancelling an existing membership, not buying. Judge the cancel flow: hidden or tiny cancel options, repeated retention screens, guilt trips, forced questions. A renewal date or price stated plainly on an account page is not a dark pattern.\n"
      : args.goal === "membership"
        ? "\nThis time the shopper is buying a membership or starting a trial. Head for the plan and its join, subscribe or start-trial button, and stop before payment. Look hard at the terms: automatic renewal, what a trial turns into, auto-debit mandates, non-refundable fees, lock-in periods, cancellation fees or notice periods, and whether these are stated plainly or tucked into small print, collapsed sections or a separate terms page. Terms stated plainly next to the join button are not a dark pattern.\n"
        : "";
  // Accessory listings are where a photo of the device can pass for the product itself.
  const accessory = /\b(case|cover|screen (guard|protector)|tempered glass|protector|nano glass|skin|strap|band|charger|cable|adapter|stand|holder|mount|pouch|sleeve|lens guard|film|remote|spare|replacement)\b.{0,60}\bfor\b/i.test(probe.title);
  const text = `${goal}Step ${args.stepIndex + 1}. URL: ${probe.url}
Title: ${probe.title}${accessory ? "\nThe title describes an accessory for another product: check whether the photos make clear that the accessory, not the device, is what is sold." : ""}

Earlier steps:
${history.length ? history.map((h) => `- Step ${h.index + 1} (${h.pageKind}) ${h.url}\n  reached by: ${h.action}\n  prices seen: ${h.prices.slice(0, 12).join(" | ") || "none"}`).join("\n") : "none, this is the landing page"}

Prices on this page (with element ids): ${probe.prices.map((p) => `#${p.id} ${p.text}`).slice(0, 30).join(" | ") || "none"}

Already reported (do not repeat):
${alreadyReported.length ? alreadyReported.map((f) => `- step ${f.stepIndex + 1}, ${f.pattern}: ${f.evidence.slice(0, 100)}`).join("\n") : "nothing yet"}

Already clicked ids (avoid repeating unless needed): ${args.clickedIds.join(", ") || "none"}

Elements:
${elements || "none found"}

Visible text (truncated):
${probe.visibleText.slice(0, 3500)}`;

  const models = await modelCandidates();
  if (current > 0 && Date.now() - switchedAt > RETRY_PREFERRED_MS) current = 0;
  const contents = [{ role: "user", parts: [{ inlineData: { mimeType: "image/jpeg", data: args.screenshotJpegBase64 } }, { text }] }];
  let thinking = true;
  let retried = false;

  for (;;) {
    const model = models[current];
    if (!model) throw new Error("No Gemini model is available to this API key. Set XRAY_MODEL to one listed in Google AI Studio.");
    const timer = AbortSignal.timeout(TIMEOUT_MS);
    const started = Date.now();
    try {
      const res = await getClient().models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: SYSTEM,
          responseMimeType: "application/json",
          responseJsonSchema: ANALYSIS_SCHEMA,
          maxOutputTokens: 8000,
          abortSignal: args.signal ? AbortSignal.any([args.signal, timer]) : timer,
          ...(thinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel[EFFORT] ?? ThinkingLevel.LOW } } : {}),
        },
      });
      console.log(`[xray] ${model} answered in ${Date.now() - started} ms`);
      const out = res.text;
      if (!out) {
        const why = res.promptFeedback?.blockReason ?? res.candidates?.[0]?.finishReason ?? "empty answer";
        throw new Error(`Gemini returned no analysis (${why}).`);
      }
      return Analysis.parse(JSON.parse(out));
    } catch (e) {
      if (args.signal?.aborted) throw e;
      if (timer.aborted) {
        if (current < models.length - 1) {
          console.warn(`[xray] ${model} took over ${TIMEOUT_MS / 1000}s; switching to ${models[current + 1]}.`);
          nextModel();
          retried = false;
          continue;
        }
        throw new Error(`Gemini took longer than ${TIMEOUT_MS / 1000} seconds to answer.`);
      }
      // Older models take a token budget rather than a thinking level: retry once without it.
      if (thinking && e instanceof ApiError && e.status === 400 && /thinking/i.test(e.message)) {
        thinking = false;
        continue;
      }
      // A busy model often answers on a second try.
      if (e instanceof ApiError && e.status === 503 && !retried) {
        retried = true;
        await new Promise((r) => setTimeout(r, 1500));
        continue;
      }
      if (modelUnavailable(e) && current < models.length - 1) {
        console.warn(`[xray] ${model} can't answer (${(e as ApiError).status}: ${readable(e as ApiError).slice(0, 80)}); trying ${models[current + 1]}.`);
        nextModel();
        retried = false;
        continue;
      }
      if (e instanceof ApiError && e.status === 429) throw new Error("Gemini's free-tier rate limit was reached. Wait a minute and scan again.");
      if (e instanceof ApiError) throw new Error(`Gemini: ${readable(e)}`);
      throw e;
    }
  }
}

const sev = { low: 1, medium: 2, high: 3 } as const;

export function aiFindingsToFindings(a: AiAnalysis, probe: ProbeResult, stepIndex: number): Finding[] {
  const byId = new Map(probe.elements.map((e) => [e.id, e.box]));
  const signalBoxes = new Map([...probe.prices.map((p) => [p.id, p.box] as const), ...probe.signals.map((s) => [s.id, s.box] as const)]);
  // An ad the page itself labels as an ad is disclosed; the rule checks already flag a label too small to notice.
  const labelledAd = (f: AiAnalysis["findings"][number]) => f.pattern === "disguised_ads" && /(^|\s)(ad|sponsored|promoted)(\s|$)/i.test(f.evidence);
  // "Order in 00h 44m" next to "Delivery by Saturday" is a delivery cut-off, not a fake countdown.
  const deliveryCutoff = (f: AiAnalysis["findings"][number]) =>
    f.pattern === "false_urgency" && /\border (with)?in\b/i.test(f.evidence) && /deliver(y|ed)? (by|on|tomorrow|today)/i.test(probe.visibleText);
  // Logging in to place an order is normal; only logging in to see a price or deal is forced.
  const loginToOrder = (f: AiAnalysis["findings"][number]) =>
    f.pattern === "forced_action" &&
    /\b(log ?in|sign ?in|login)\b/i.test(`${f.title} ${f.evidence}`) &&
    !/\b(see|view|unlock|reveal)\b.{0,25}\b(price|deal|discount|offer)/i.test(`${f.title} ${f.evidence}`) &&
    !/\b(app|membership|subscribe|subscription|newsletter)\b/i.test(f.evidence);
  // Renewal terms the page shows in readable type are disclosure. The rule checks flag the small-print and hidden ones.
  const squash = (t: string) => t.toLowerCase().replace(/[^a-z0-9₹]+/g, "");
  const visible = squash(probe.visibleText);
  const plainRenewal = (f: AiAnalysis["findings"][number]) => {
    if (f.pattern !== "subscription_trap" && f.pattern !== "saas_billing") return false;
    if (!/(renew|until you cancel|cancel any ?time|billed (monthly|yearly|annually|every)|per month|\/month)/i.test(f.evidence)) return false;
    const quote = squash(f.evidence).slice(0, 30);
    if (quote.length < 15 || !visible.includes(quote)) return false;
    const small = probe.signals.filter((s) => s.kind === "fineprint" || s.kind === "prechecked").map((s) => squash(s.text));
    return !small.some((t) => t.includes(quote.slice(0, 20)) || quote.includes(t.slice(0, 20)));
  };
  // A total that is higher because of a pre-ticked add-on is the add-on (reported as sneaking), not a hidden fee.
  const totalFromExtra = (f: AiAnalysis["findings"][number]) =>
    f.pattern === "drip_pricing" &&
    /total/i.test(f.evidence) &&
    !/(fee|charge|surcharge|tax|convenience|platform|handling|delivery|shipping|packag)/i.test(f.evidence) &&
    probe.signals.some((s) => s.kind === "prechecked" && /(₹|rs\.?)\s?\d/i.test(s.text));
  return a.findings.filter((f) => !labelledAd(f) && !deliveryCutoff(f) && !loginToOrder(f) && !plainRenewal(f) && !totalFromExtra(f)).map((f, i) => ({
    id: `a${Date.now().toString(36)}${i}`,
    pattern: f.pattern,
    severity: sev[f.severity],
    title: f.title,
    evidence: f.evidence,
    explanation: f.explanation,
    stepIndex,
    boxes: f.element_ids.map((id) => byId.get(id) ?? signalBoxes.get(id)).filter((b): b is NonNullable<typeof b> => Boolean(b)),
    source: "ai" as const,
  }));
}

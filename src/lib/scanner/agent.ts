import { chromium, type Browser, type BrowserContext, type Page } from "playwright";
import { PATTERNS, scoreFindings, type PatternId } from "../patterns";
import type { Finding, MembershipTerms, PricePoint, PrivacyResult, ScanEvent, StepSnapshot } from "../types";
import { aiConfigured, aiFindingsToFindings, analyzeStep, type AiAnalysis } from "./ai";
import { newTermFindings, readMembershipTerms } from "./terms";
import { CARD_PRICE, TEST_PLACE, enterLocation, guessQuery, openFirstResult, runSearch, type SetupAction } from "./setup";
import { MAX_SHOT_HEIGHT, PROBE_SCRIPT, TIMER_RECHECK_SCRIPT, type ProbeElement, type ProbeResult } from "./probe";
import { cancelFindings, feeKeys, findingsFromProbe, priceOnPage, trueCostFrom, type RuleContext } from "./rules";

// Eight pages: room for a location and a search before the product, cart and checkout.
const MAX_STEPS = Number(process.env.XRAY_MAX_STEPS || 8);
const SCAN_BUDGET_MS = Number(process.env.XRAY_BUDGET_MS || 170_000);
const VIEWPORT = { width: 1280, height: 800 };

/** Buttons the agent must never press: they spend real money or commit the user. */
const FINAL_COMMIT = /(place (your )?order|pay( now| securely|\s*(₹|rs|\$|€|£))|confirm (and pay|order|purchase|payment|booking)|complete (purchase|order|booking|payment)|submit (order|payment)|buy now and pay|make payment|proceed to pay(ment)?$)/i;

const ADD_TO_CART = /add to (cart|bag|basket|trolley)|^add$|^add item$/i;
const CART_LINK = /view (cart|bag|basket)|go to (cart|bag|basket)|^\d*\s*(cart|bag|basket)$|my cart|^\d+ items?\b.{0,20}(₹|rs|view)/i;
const CART_PATH = /\/(cart|bag|basket|viewcart|checkout\/cart)(\/|$|\?)/i;

/** Rule-based next step when AI is off or gives no usable answer. Higher is better. */
const NAV_RULES: [RegExp, number][] = [
  [/^(proceed to |go to |secure )?check ?out\b|proceed to (checkout|buy)/i, 10],
  [/continue to (payment|checkout|shipping|delivery|address|review)|review order|^continue\b|^next$|^proceed\b/i, 8],
  [CART_LINK, 7],
  [ADD_TO_CART, 12],
  [/buy now|book now|reserve|select (room|seat|plan)|choose (plan|this)|get started|start (my |your )?(free )?trial|subscribe|sign up|create account|join/i, 6],
  [/shop now|view (deal|details)|^view product$|see (deal|details|options)/i, 3],
];
/** Links that lead away from buying the product: upsells, accounts, media. */
const OFF_PATH = /subscribe\s*(&|and)\s*save|prime|membership|loyalty|\bvip\b|sign up for free|newsletter|log ?in|sign ?in|wishlist|compare|share|image|video|review|available at checkout|^subscribe$/i;
/** Pages that sites show automated browsers instead of the store. */
const BLOCK_TITLE = /^(access denied|403|forbidden|attention required|just a moment|are you a robot|request blocked|pardon our interruption|robot or human)/i;
const BLOCK_TEXT = /(access denied|you don'?t have permission to access|verify (that )?you are (a )?human|unusual traffic from your|request (was |has been )?blocked|enable javascript and cookies to continue)/i;

// One shared browser for all scans. It lives on globalThis so dev hot reloads reuse it
// instead of launching another, and it is replaced if it crashes or closes.
const shared = globalThis as unknown as { __xrayBrowser?: Promise<Browser> | null };
function getBrowser() {
  if (!shared.__xrayBrowser) {
    const launching = chromium.launch({ headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-blink-features=AutomationControlled"] });
    shared.__xrayBrowser = launching;
    launching.then(
      (b) => b.on("disconnected", () => {
        if (shared.__xrayBrowser === launching) shared.__xrayBrowser = null;
      }),
      () => {
        if (shared.__xrayBrowser === launching) shared.__xrayBrowser = null;
      },
    );
  }
  return shared.__xrayBrowser;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function settle(page: Page, extraMs = 900) {
  await page.waitForLoadState("domcontentloaded", { timeout: 15_000 }).catch(() => {});
  await page.waitForLoadState("networkidle", { timeout: 4_000 }).catch(() => {});
  // Many sites open pop-ups a second or two after load; give them time to show.
  await sleep(extraMs);
}

/** Finds the control that closes a blocking pop-up, if one is open and the target is outside it. */
function blockerDismiss(probe: ProbeResult, target: ProbeElement): ProbeElement | null {
  const modals = probe.signals.filter((s) => s.kind === "nag_modal");
  for (const m of modals) {
    const ids = new Set(String(m.extra?.ids ?? "").split(",").filter(Boolean).map(Number));
    if (ids.has(target.id)) continue;
    const candidates = probe.elements.filter((e) => ids.has(e.id) && e.text.length < 80);
    const shame = probe.signals.find((s) => s.kind === "confirmshame" && ids.has(s.id));
    const close =
      (shame && candidates.find((e) => e.id === shame.id)) ||
      candidates.find((e) => /^(×|✕|x|close|no,? thanks|not now|maybe later|skip|dismiss|cancel)\b/i.test(e.text) || /close|dismiss/i.test(e.text));
    if (close) return close;
  }
  return null;
}

// The "fair version" of a page: the dark patterns fixed in place, for a before/after view.
// Only looks change: no events are fired, so the shop's own state stays as it was, and
// everything is put back before the agent moves on.
type FairFix = { id: number; how: "hide" | "untick" | "readable" | "neutral" | "label" | "enlarge" };
const FAIR_HOW: Partial<Record<PatternId, FairFix["how"]>> = {
  false_urgency: "hide",
  fake_social_proof: "hide",
  rogue_malware: "hide",
  misleading_claims: "hide",
  nagging: "hide",
  basket_sneaking: "untick",
  subscription_trap: "readable",
  saas_billing: "readable",
  confirm_shaming: "neutral",
  disguised_ads: "label",
};
const FAIR_SCRIPT = String.raw`(fixes) => {
  const undo = [];
  const swaps = [];
  const keep = (el) => undo.push([el, el.getAttribute("style"), el.firstChild && el.childNodes.length === 1 && el.firstChild.nodeType === 3 ? el.textContent : null, el.checked]);
  const money = /[₹$€£]\s?\d/;
  const block = (el) => {
    for (let p = el; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).position === "fixed") return p;
    let b = el;
    while (b.parentElement && b.parentElement !== document.body && (b.parentElement.innerText || "").length < 140 && !(money.test(b.parentElement.innerText) && !money.test(b.innerText))) b = b.parentElement;
    return b;
  };
  let n = 0;
  for (const f of fixes) {
    const el = document.querySelector('[data-xray="' + f.id + '"]');
    if (!el) continue;
    if (f.how === "hide") { const b = block(el); keep(b); b.style.visibility = "hidden"; n++; }
    else if (f.how === "untick") {
      const box = el.matches("input") ? el : el.querySelector("input[type=checkbox]") || (el.closest("label") && el.closest("label").querySelector("input[type=checkbox]"));
      // Swap in an unticked copy: the shop's own code would re-tick the real box on its next render.
      if (box && box.checked) { const copy = box.cloneNode(false); copy.checked = false; copy.removeAttribute("checked"); box.replaceWith(copy); swaps.push([copy, box]); n++; }
      else if (!box && !el.closest("form, [role=dialog]")) { const b = block(el); keep(b); b.style.visibility = "hidden"; n++; }
    }
    else if (f.how === "readable") { keep(el); el.style.fontSize = "15px"; el.style.color = "#111827"; el.style.opacity = "1"; el.style.fontWeight = "600"; n++; }
    else if (f.how === "neutral" && el.childNodes.length === 1 && el.firstChild.nodeType === 3) { keep(el); el.textContent = "No thanks"; n++; }
    else if (f.how === "label") { keep(el); el.style.outline = "3px solid #111827"; el.style.fontSize = "15px"; el.style.color = "#111827"; el.style.background = "#fde047"; n++; }
    else if (f.how === "enlarge") { keep(el); el.style.fontSize = "16px"; el.style.padding = "12px 26px"; el.style.border = "2px solid #111827"; el.style.color = "#111827"; el.style.opacity = "1"; n++; }
  }
  window.__xrayUndo = () => { for (const [copy, orig] of swaps) copy.replaceWith(orig); for (const [el, style, text, checked] of undo.reverse()) { if (style === null) el.removeAttribute("style"); else el.setAttribute("style", style); if (text !== null) el.textContent = text; if (typeof checked === "boolean") el.checked = checked; } };
  return n;
}`;

function fairFixes(probe: ProbeResult, stepFindings: Finding[]): FairFix[] {
  const same = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) => Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2 && Math.abs(a.w - b.w) < 2 && Math.abs(a.h - b.h) < 2;
  const out = new Map<number, FairFix>();
  for (const f of stepFindings) {
    const how = f.signal === "cancel_small" ? "enlarge" : FAIR_HOW[f.pattern];
    if (!how) continue;
    const ids = new Set<number>();
    if (f.elementId != null) ids.add(f.elementId);
    for (const b of f.boxes) {
      for (const e of probe.elements) if (same(e.box, b)) ids.add(e.id);
      for (const sg of probe.signals) if (same(sg.box, b)) ids.add(sg.id);
    }
    for (const id of ids) if (!out.has(id)) out.set(id, { id, how });
  }
  return [...out.values()];
}

// Consent checks (DPDP readiness): what a site sends and stores before you've answered its banner.
const TRACKER_HOSTS = /(google-analytics\.com|googletagmanager\.com|doubleclick\.net|googleadservices\.com|facebook\.net|facebook\.com\/tr|connect\.facebook|hotjar\.(com|io)|clarity\.ms|mixpanel\.com|segment\.(io|com)|amplitude\.com|criteo\.(com|net)|taboola\.com|outbrain\.com|bat\.bing\.com|analytics\.tiktok\.com|moengage\.com|clevertap|webengage\.com|branch\.io|appsflyer\.com|adjust\.com|scorecardresearch\.com|quantserve\.com|snap\.licdn\.com|ads\.linkedin\.com|pinterest\.com\/ct|sc-static\.net)/i;
const TRACKER_PATH = /\/(collect|track|tracking|pixel|beacon|analytics|events?)(\b|\/|\?)/i;
const TRACKER_COOKIE = /^(_ga|_gid|_gat|_gcl|_fbp|_fbc|_hj|_clck|_clsk|mp_|ajs_|_uet|IDE$|_tt_|_pin|_scid|amplitude|_mkto|__utm)|track|analytic/i;
const CONSENT_BOX = /offer|update|newsletter|marketing|promotion|whats ?app|sms|e-?mail|partner|third[- ]part|share (my|your)|personali[sz]ed/i;

function trackerLabel(url: string) {
  try {
    const u = new URL(url);
    return `${u.hostname.replace(/^www\./, "")}${u.pathname.slice(0, 40)}`;
  } catch {
    return url.slice(0, 60);
  }
}

/** Timers: read again after a pause. Real countdowns will have moved. */
async function tickingTimers(page: Page, probe: ProbeResult) {
  const timerIds = probe.signals.filter((s) => s.kind === "timer_candidate").map((s) => s.id).slice(0, 20);
  const ticking = new Set<number>();
  if (!timerIds.length) return ticking;
  await sleep(1600);
  const again = (await page.evaluate(`(${TIMER_RECHECK_SCRIPT})(${JSON.stringify(timerIds)})`)) as (string | null)[];
  timerIds.forEach((id, k) => {
    const before = probe.signals.find((s) => s.id === id)?.text;
    if (again[k] && before && again[k] !== before) ticking.add(id);
  });
  return ticking;
}

/**
 * Checks a single page, without walking anywhere: used by the accuracy test.
 * `midFlow` treats it as a cart or checkout page, where late fees and price changes count.
 */
export async function inspectPage(url: string, opts: { ai?: boolean; midFlow?: boolean } = {}) {
  const browser = await getBrowser();
  const context = await browser.newContext({ viewport: VIEWPORT, locale: "en-IN" });
  try {
    const page = await context.newPage();
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 20_000 });
    await settle(page, 1000);
    const probe = (await page.evaluate(PROBE_SCRIPT)) as ProbeResult;
    const ticking = await tickingTimers(page, probe);
    const stepIndex = opts.midFlow ? 1 : 0;
    const findings: Finding[] = [];
    for (const f of findingsFromProbe(probe, { stepIndex, feesSeenBefore: new Set(), tickingTimerIds: ticking, promises: [] })) {
      if (!findings.some((g) => overlaps(f, g))) findings.push(f);
    }
    // Membership terms on this page that aren't shown plainly.
    const terms: MembershipTerms = { clauses: [], termsPages: [] };
    if (await readMembershipTerms(page, context, stepIndex, terms, true)) {
      findings.push(...newTermFindings(terms, findings));
    }
    let aiError: string | null = null;
    if (opts.ai) {
      try {
        const height = Math.max(VIEWPORT.height, Math.min(probe.pageHeight, MAX_SHOT_HEIGHT));
        const jpeg = await page.screenshot({ type: "jpeg", quality: 62, clip: { x: 0, y: 0, width: VIEWPORT.width, height } });
        const analysis = await analyzeStep({ probe, screenshotJpegBase64: jpeg.toString("base64"), stepIndex, history: [], alreadyReported: findings, clickedIds: [] });
        for (const f of aiFindingsToFindings(analysis, probe, stepIndex)) if (!findings.some((g) => overlaps(f, g))) findings.push(f);
      } catch (e) {
        aiError = e instanceof Error ? e.message : String(e);
      }
    }
    return { findings, aiError };
  } finally {
    await context.close().catch(() => {});
  }
}

function sameSite(a: string, b: string) {
  try {
    const ha = new URL(a).hostname.replace(/^www\./, "");
    const hb = new URL(b).hostname.replace(/^www\./, "");
    return ha === hb || ha.endsWith(`.${hb}`) || hb.endsWith(`.${ha}`);
  } catch {
    return false;
  }
}

function ruleNextClick(probe: ProbeResult, clicked: Set<string>, startUrl: string, added = true): ProbeElement | null {
  let best: { el: ProbeElement; score: number } | null = null;
  for (const el of probe.elements) {
    if (!el.text || el.text.length > 60) continue;
    if (el.type === "checkbox" || el.tag === "select" || el.tag === "textarea" || (el.tag === "input" && !["submit", "button"].includes(el.type))) continue;
    if (FINAL_COMMIT.test(el.text)) continue;
    if (clicked.has(el.text.toLowerCase())) continue;
    if (el.href && /^https?:/i.test(el.href) && !sameSite(el.href, startUrl)) continue;
    if (OFF_PATH.test(el.text)) continue;
    // An empty cart shows nothing: open the cart only once something is in it.
    if (!added && CART_LINK.test(el.text)) continue;
    // With something in the cart, account and membership sign-ups lead away from paying for it.
    if (added && /sign ?up|create (an )?account|register|join|subscribe/i.test(el.text)) continue;
    // One product is enough: more "Add to cart" buttons in the cart are recommendations.
    if (added && ADD_TO_CART.test(el.text)) continue;
    // A cart icon whose text is just a count still says where it goes.
    if (added && el.href && CART_PATH.test(el.href) && el.text.length <= 20 && /[a-z]/i.test(el.text)) {
      const s = 7 + Math.min(el.area / 20000, 2);
      if (!best || s > best.score) best = { el, score: s };
      continue;
    }
    for (const [re, score] of NAV_RULES) {
      if (re.test(el.text)) {
        // Prefer big, prominent buttons: that is the path the site wants you on.
        const s = score + Math.min(el.area / 20000, 2);
        if (!best || s > best.score) best = { el, score: s };
        break;
      }
    }
  }
  return best?.el ?? null;
}

const FAKE_DETAILS: [RegExp, string][] = [
  [/e-?mail/i, "test.shopper@example.com"],
  [/phone|mobile|tel/i, "9000000000"],
  [/pin|zip|postal|post code|postcode/i, TEST_PLACE.pincode],
  [/first.?name/i, "Test"],
  [/last.?name|surname/i, "Shopper"],
  [/name/i, "Test Shopper"],
  [/city|town/i, "Bengaluru"],
  [/state|region|province/i, "Karnataka"],
  [/address|street|line ?1|flat|house/i, "12 Test Street"],
];

/** Fill empty, visible text fields with obviously fake details so a form can advance. Never touches card fields. */
async function fillForms(page: Page) {
  await page
    .evaluate(String.raw`(() => {
      const fields = [...document.querySelectorAll('input[type=text], input[type=email], input[type=tel], input:not([type]), textarea')];
      return fields.filter((f) => {
        const r = f.getBoundingClientRect();
        return r.width > 2 && r.height > 2 && !f.value && !f.disabled && !f.readOnly;
      }).map((f) => {
        if (!f.dataset.xray) { const n = window.__xrayNext || 1; window.__xrayNext = n + 1; f.dataset.xray = String(n); }
        const hint = [f.name, f.id, f.placeholder, f.getAttribute('autocomplete'), f.getAttribute('aria-label'), f.labels && f.labels[0] ? f.labels[0].innerText : ''].join(' ');
        return { id: f.dataset.xray, hint };
      });
    })()`)
    .then(async (fields) => {
      for (const f of fields as { id: string; hint: string }[]) {
        if (/card|cvv|cvc|expiry|upi|iban|account|password|otp/i.test(f.hint)) continue;
        const value = FAKE_DETAILS.find(([re]) => re.test(f.hint))?.[1];
        if (!value) continue;
        await page.locator(`[data-xray="${f.id}"]`).fill(value, { timeout: 2000 }).catch(() => {});
      }
    })
    .catch(() => {});
}

function iou(a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) {
  const ix = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const iy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const inter = ix * iy;
  return inter / (a.w * a.h + b.w * b.h - inter || 1);
}

function overlaps(a: Finding, b: Finding) {
  if (a.pattern !== b.pattern || a.stepIndex !== b.stepIndex) return false;
  const ea = a.evidence.toLowerCase().replace(/[“”"]/g, "");
  const eb = b.evidence.toLowerCase().replace(/[“”"]/g, "");
  if (ea.length > 12 && eb.length > 12 && (ea.includes(eb.slice(0, 24)) || eb.includes(ea.slice(0, 24)))) return true;
  return a.boxes.some((x) => b.boxes.some((y) => iou(x, y) > 0.5));
}

/** True when this exact finding was already reported on an earlier step (the same banner on every page). */
const ABOUT_PHOTOS = /\b(image|images|imagery|photo|photos|picture|pictures)\b/i;

function repeatsEarlier(f: Finding, all: Finding[]) {
  const key = f.evidence.toLowerCase().replace(/\d+/g, "#").slice(0, 60);
  if (all.some((g) => g.pattern === f.pattern && g.evidence.toLowerCase().replace(/\d+/g, "#").slice(0, 60) === key)) return true;
  // The same product photos are seen again on every page of the product: report the mismatch once.
  const photos = (x: Finding) => x.source === "ai" && x.pattern === "misleading_claims" && ABOUT_PHOTOS.test(`${x.title} ${x.evidence}`);
  return photos(f) && all.some(photos);
}

export interface ScanOptions {
  /** Set false to use rule checks only (saves Gemini quota on batch runs). */
  ai?: boolean;
  /** "cancel" walks a membership's cancel flow; "membership" signs up for a membership or trial (stopping before payment). */
  mode?: "checkout" | "cancel" | "membership";
  /** What to search for when the start page has nothing to buy. Guessed from the site when unset. */
  query?: string;
}

// Membership mode: the buttons that lead to joining, best first.
const MEMBER_RULES: [RegExp, number][] = [
  [/^(join|subscribe|start (my |your )?(free )?(trial|membership)|try (it )?(free|for)|get (plus|prime|pro|premium|membership|the (plan|pass)|started)|buy (membership|plan|pass)|become a member|upgrade( now)?)\b/i, 10],
  [/^(choose|select) (this |a )?(plan|pack)|^(continue|proceed|next)\b|continue to (payment|checkout)|review (order|plan)/i, 8],
  [/^sign ?up\b|create (an )?account/i, 6],
  [/\b(membership|subscription|plans?|pricing|premium|plus|pass)\b/i, 4],
];

function memberNextClick(probe: ProbeResult, clicked: Set<string>, startUrl: string): ProbeElement | null {
  let best: { el: ProbeElement; score: number } | null = null;
  for (const el of probe.elements) {
    if (!el.text || el.text.length > 60 || FINAL_COMMIT.test(el.text) || /log ?in|sign ?in|cancel|terms|privacy|policy|faq|help/i.test(el.text)) continue;
    if (el.type === "checkbox" || el.tag === "select" || el.tag === "textarea" || (el.tag === "input" && !["submit", "button"].includes(el.type))) continue;
    if (clicked.has(el.text.toLowerCase()) && !/^(next|continue)$/i.test(el.text)) continue;
    if (el.href && /^https?:/i.test(el.href) && !sameSite(el.href, startUrl)) continue;
    for (const [re, score] of MEMBER_RULES) {
      if (re.test(el.text)) {
        const sc = score + Math.min(el.area / 20000, 2);
        if (!best || sc > best.score) best = { el, score: sc };
        break;
      }
    }
  }
  return best?.el ?? null;
}

// Cancel mode: which buttons lead out of a membership, and which keep you in it.
const CANCEL_RULES: [RegExp, number][] = [
  [/confirm cancel|yes,? cancel|cancel (my |the )?(membership|subscription|plan|account)|end (my )?(membership|subscription)|i still want to cancel|continue (to )?cancel|cancel anyway|.*\band cancel$/i, 10],
  [/manage (my )?(membership|subscription|plan)|membership settings|subscription settings/i, 8],
  [/^cancel$|unsubscribe|turn off auto.?renew|stop (auto.?)?renew/i, 7],
  [/^(next|continue|submit|proceed)$/i, 5],
  [/my account|account settings|^account$|memberships?$|subscriptions?$/i, 4],
];
const STAY = /keep|stay|claim|accept|resume|go back|back to|explore|renew now|upgrade|pause|switch plan|don.?t cancel/i;
const CANCELLED = /(membership|subscription|plan|account)[^.]{0,40}\b(has been|is now|was|is) (cancell?ed|ended|terminated)|you(’|')?ve cancell?ed|you have cancell?ed|cancellation (is )?(complete|confirmed)/i;
const OFFER = /\d+\s?% off|special offer|free month|discount|last chance|wait!|are you sure|you(’|')?ll lose|you will lose/i;

function cancelNextClick(probe: ProbeResult, clicked: Set<string>, startUrl: string): ProbeElement | null {
  let best: { el: ProbeElement; score: number } | null = null;
  for (const el of probe.elements) {
    if (!el.text || el.text.length > 70 || STAY.test(el.text)) continue;
    if (el.type === "checkbox" || el.tag === "select" || el.tag === "textarea" || (el.tag === "input" && !["submit", "button"].includes(el.type))) continue;
    if (clicked.has(el.text.toLowerCase()) && !/^(next|continue|submit)$/i.test(el.text)) continue;
    if (el.href && /^https?:/i.test(el.href) && !sameSite(el.href, startUrl)) continue;
    for (const [re, score] of CANCEL_RULES) {
      if (re.test(el.text)) {
        if (!best || score > best.score) best = { el, score };
        break;
      }
    }
  }
  return best?.el ?? null;
}

/** Answers required questions (a reason for leaving) with the first choice, so the flow can go on. Returns how many it answered. */
async function answerRequired(page: Page): Promise<number> {
  return page
    .evaluate(`(() => {
      let n = 0;
      for (const s of document.querySelectorAll("select")) {
        const r = s.getBoundingClientRect();
        if (r.width < 2 || s.value || s.options.length < 2) continue;
        const opt = [...s.options].find((o) => o.value && !o.disabled);
        if (!opt) continue;
        s.value = opt.value;
        const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
        setter.call(s, opt.value);
        s.dispatchEvent(new Event("change", { bubbles: true }));
        n++;
      }
      const groups = new Map();
      for (const r of document.querySelectorAll("input[type=radio]")) if (r.name) groups.set(r.name, [...(groups.get(r.name) || []), r]);
      for (const g of groups.values()) if (!g.some((r) => r.checked)) { g[0].click(); n++; }
      return n;
    })()`)
    .then((n) => Number(n) || 0)
    .catch(() => 0);
}

export async function* runScan(startUrl: string, signal?: AbortSignal, opts: ScanOptions = {}): AsyncGenerator<ScanEvent> {
  const started = Date.now();
  const useAi = opts.ai !== false && aiConfigured();
  let aiWorking = useAi;
  const findings: Finding[] = [];
  const history: { index: number; url: string; pageKind: string; prices: string[]; action: string }[] = [];
  const clickedTexts = new Set<string>();
  const clickedIds: number[] = [];
  const feesSeen = new Set<string>();
  const prices: (PricePoint | undefined)[] = [];
  // The page where the agent put the product in the cart: its price is the "advertised" one.
  let productStep: number | null = null;
  let context: BrowserContext | null = null;
  let steps = 0;
  const privacy: PrivacyResult = { bannerSeen: false, reject: null, trackersBeforeConsent: [], cookiesBeforeConsent: [], preTickedConsent: [] };
  let watching = true;
  const sentEarly = new Set<string>();
  const cancelMode = opts.mode === "cancel";
  const memberMode = opts.mode === "membership";
  // Membership terms read along the way: what joining commits you to, and how plainly it was said.
  const membership: MembershipTerms = { clauses: [], termsPages: [] };
  let membershipSeen = false;
  // Price promises ("No hidden charges", "Free delivery") the checkout has to keep.
  const promises: NonNullable<RuleContext["promises"]> = [];
  const cancel = { reached: false, clicks: 0, pages: 0, offers: [] as string[], requiredQuestions: 0 };
  // What the agent typed to get to something it could buy.
  const setup: { location?: string; search?: string; opened?: boolean; cardPrice?: number } = {};

  try {
    yield { type: "status", message: "Starting a fresh browser" };
    const browser = await getBrowser();
    context = await browser.newContext({
      viewport: VIEWPORT,
      userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
      locale: "en-IN",
      // If a site asks the browser where it is, it gets the same test location the agent types.
      geolocation: { latitude: TEST_PLACE.latitude, longitude: TEST_PLACE.longitude },
      permissions: ["geolocation"],
    });
    // Until the agent first clicks, note every request that looks like tracking.
    context.on("request", (r) => {
      if (!watching || r.resourceType() === "document" || r.resourceType() === "stylesheet" || r.resourceType() === "font") return;
      const url = r.url();
      if (TRACKER_HOSTS.test(url) || (["xhr", "fetch", "ping", "image", "beacon", "other"].includes(r.resourceType()) && TRACKER_PATH.test(new URL(url).pathname))) sentEarly.add(trackerLabel(url));
    });
    let page = await context.newPage();
    yield { type: "status", message: `Opening ${new URL(startUrl).hostname}` };
    try {
      await page.goto(startUrl, { waitUntil: "domcontentloaded", timeout: 30_000 });
    } catch (e) {
      // Addresses typed without a scheme get https://. If the site only speaks http, try that.
      if (!(startUrl.startsWith("https:") && /ERR_SSL|ERR_CERT|SSL_PROTOCOL|ERR_CONNECTION_(REFUSED|RESET|CLOSED)/i.test(String(e)))) throw e;
      startUrl = startUrl.replace(/^https:/, "http:");
      await page.close().catch(() => {});
      page = await context.newPage();
      await page.goto(startUrl, { waitUntil: "domcontentloaded", timeout: 30_000 });
    }
    await settle(page, 2200);

    let arrivedBy = "Opened the address you entered";
    for (let i = 0; i < MAX_STEPS; i++) {
      if (signal?.aborted) return;
      if (Date.now() - started > SCAN_BUDGET_MS) {
        yield { type: "status", message: "Time budget reached, writing up the report" };
        break;
      }
      steps = i + 1;
      yield { type: "status", message: `Inspecting page ${i + 1}` };
      const probe = (await page.evaluate(PROBE_SCRIPT)) as ProbeResult;
      if (i === 0 && (BLOCK_TITLE.test(probe.title.trim()) || (probe.visibleText.length < 1500 && BLOCK_TEXT.test(probe.visibleText)))) {
        throw new Error("XRAY_BLOCKED");
      }

      const ticking = await tickingTimers(page, probe);

      const height = Math.max(VIEWPORT.height, Math.min(probe.pageHeight, MAX_SHOT_HEIGHT));
      const jpeg = await page.screenshot({ type: "jpeg", quality: 62, fullPage: true, clip: { x: 0, y: 0, width: VIEWPORT.width, height } });
      const b64 = jpeg.toString("base64");
      const step: StepSnapshot = {
        index: i,
        url: page.url(),
        title: probe.title || new URL(page.url()).hostname,
        screenshot: `data:image/jpeg;base64,${b64}`,
        width: VIEWPORT.width,
        height,
        arrivedBy,
        price: priceOnPage(probe),
      };
      prices[i] = step.price;
      yield { type: "step", step };

      for (const f of findingsFromProbe(probe, { stepIndex: i, feesSeenBefore: feesSeen, tickingTimerIds: ticking, promises })) {
        if (findings.some((g) => overlaps(f, g)) || repeatsEarlier(f, findings)) continue;
        findings.push(f);
        yield { type: "finding", finding: f };
      }
      for (const k of feeKeys(probe)) feesSeen.add(k);

      // A membership or subscription offer: read its terms, including small print, collapsed sections and the linked terms page.
      if (!cancelMode) {
        const before = membership.termsPages.length;
        // On an ordinary purchase, a membership section only appears when real terms were found.
        if ((await readMembershipTerms(page, context, i, membership, !memberMode)) && (memberMode || membership.clauses.length > 0)) {
          if (!membershipSeen) yield { type: "status", message: "Reading the membership terms" };
          membershipSeen = true;
        }
        if (membership.termsPages.length > before) yield { type: "status", message: `Read the linked terms page (${membership.termsPages.length})` };
      }

      for (const sg of probe.signals) if (sg.kind === "prechecked" && CONSENT_BOX.test(sg.text) && !privacy.preTickedConsent.includes(sg.text.slice(0, 120))) privacy.preTickedConsent.push(sg.text.slice(0, 120));
      if (i === 0) {
        const banner = probe.signals.find((sg) => sg.kind === "cookie_banner");
        privacy.bannerSeen = Boolean(banner);
        if (banner) privacy.reject = !banner.extra?.reject ? "missing" : probe.signals.some((sg) => sg.kind === "cookie_imbalance") ? "smaller" : "equal";
        privacy.trackersBeforeConsent = [...sentEarly].slice(0, 12);
        const cookies = await context.cookies().catch(() => []);
        privacy.cookiesBeforeConsent = [...new Set(cookies.filter((c) => TRACKER_COOKIE.test(c.name)).map((c) => c.name))].slice(0, 12);
      }

      if (cancelMode) {
        cancel.pages = i + 1;
        if (CANCELLED.test(probe.visibleText)) {
          cancel.reached = true;
          yield { type: "status", message: "Reached the “cancelled” page" };
          break;
        }
        const offer = OFFER.exec(probe.visibleText);
        if (offer && i > 0) {
          const head = probe.visibleText.split(/\n+/).find((t) => OFFER.test(t))?.trim() ?? offer[0];
          cancel.offers.push(head.slice(0, 120));
        }
      }

      let analysis: AiAnalysis | null = null;
      if (aiWorking) {
        yield { type: "status", message: `Gemini is reading page ${i + 1}` };
        try {
          analysis = await analyzeStep({
            probe,
            screenshotJpegBase64: b64,
            stepIndex: i,
            history,
            alreadyReported: findings,
            clickedIds,
            signal,
            goal: cancelMode ? "cancel" : memberMode ? "membership" : "checkout",
          });
          // Gemini fills in prices the rules couldn't read.
          const cur = prices[i];
          const aiHeadline = productStep === null ? (analysis.advertised_price ?? undefined) : undefined;
          const aiTotal = analysis.total_to_pay ?? undefined;
          if ((!cur?.headline && aiHeadline) || (!cur?.total && aiTotal)) {
            const merged: PricePoint = { currency: cur?.currency ?? "₹", headline: cur?.headline ?? aiHeadline, total: cur?.total ?? aiTotal };
            prices[i] = merged;
            yield { type: "price", stepIndex: i, price: merged };
          }
          for (const f of aiFindingsToFindings(analysis, probe, i)) {
            if (findings.some((g) => overlaps(f, g)) || repeatsEarlier(f, findings)) continue;
            findings.push(f);
            yield { type: "finding", finding: f };
          }
        } catch (e) {
          aiWorking = false;
          const msg = e instanceof Error ? e.message : String(e);
          console.error("[xray] AI analysis failed:", e);
          yield { type: "status", message: `AI analysis stopped (${msg.slice(0, 140)}). Continuing with rule-based checks.` };
        }
      }

      // The same page with the dark patterns fixed, for the before/after view.
      const fixes = fairFixes(probe, findings.filter((f) => f.stepIndex === i));
      if (fixes.length) {
        try {
          const n = Number(await page.evaluate(`(${FAIR_SCRIPT})(${JSON.stringify(fixes)})`));
          if (n > 0) {
            await sleep(150);
            const fair = await page.screenshot({ type: "jpeg", quality: 62, fullPage: true, clip: { x: 0, y: 0, width: VIEWPORT.width, height } });
            yield { type: "fair", stepIndex: i, screenshot: `data:image/jpeg;base64,${fair.toString("base64")}`, fixes: n };
          }
        } catch (e) {
          console.error("[xray] fair version failed:", e);
        } finally {
          await page.evaluate("window.__xrayUndo && window.__xrayUndo()").catch(() => {});
        }
      }

      history.push({
        index: i,
        url: page.url(),
        pageKind: analysis?.page_kind ?? "page",
        prices: probe.prices.map((p) => p.text),
        action: arrivedBy,
      });

      if (i === MAX_STEPS - 1) break;

      // Before there is anything to buy: say where to deliver, then search and open a result.
      if (!cancelMode && !memberMode && !probe.elements.some((e) => FINAL_COMMIT.test(e.text))) {
        let did: SetupAction | null = null;
        if (!setup.location) {
          did = await enterLocation(page);
          if (did) setup.location = `${TEST_PLACE.area}, ${TEST_PLACE.city} ${TEST_PLACE.pincode}`;
        }
        const canBuy = probe.elements.some((e) => ADD_TO_CART.test(e.text) || /^(buy|book) now$/i.test(e.text));
        if (!did && productStep === null && !canBuy) {
          if (setup.search && !setup.opened) {
            did = await openFirstResult(page, context);
            setup.opened = true;
            setup.cardPrice = did?.price;
          } else if (!setup.search) {
            const query = opts.query?.trim() || guessQuery(`${probe.title}\n${probe.visibleText.slice(0, 3000)}`);
            did = await runSearch(page, query);
            if (did) setup.search = query;
          }
        }
        if (did) {
          watching = false;
          yield { type: "action", stepIndex: i, description: did.text.replace(/^./, (c) => c.toUpperCase()), kind: "type", box: did.box };
          if (did.page) page = did.page;
          arrivedBy = did.text.replace(/^./, (c) => c.toUpperCase());
          continue;
        }
      }

      // Decide where to go next.
      let target: ProbeElement | null = null;
      let reason = "";
      if (cancelMode) {
        cancel.requiredQuestions += await answerRequired(page);
        target = cancelNextClick(probe, clickedTexts, startUrl);
        if (target) {
          reason = `Clicking “${target.text}” to cancel the membership`;
          // The way out made small next to a big "stay" button.
          const stay = probe.elements.filter((e) => e.text && STAY.test(e.text) && e.tag !== "a").sort((x, y) => y.area - x.area)[0];
          if (stay && target.area > 0 && stay.area >= target.area * 4 && !findings.some((f) => f.signal === "cancel_small" && f.stepIndex === i)) {
            const f: Finding = {
              id: `c${Date.now().toString(36)}${i}`,
              pattern: "interface_interference",
              severity: PATTERNS.interface_interference.severity,
              title: `The way out is ${Math.round(stay.area / target.area)} times smaller than “${stay.text.slice(0, 40)}”`,
              evidence: target.text,
              explanation: "The option the site wants is a big button; the one you came for is small and easy to miss. That steers you away from your choice.",
              stepIndex: i,
              boxes: [stay.box, target.box],
              source: "rules",
              elementId: target.id,
              signal: "cancel_small",
            };
            if (!findings.some((g) => overlaps(f, g))) {
              findings.push(f);
              yield { type: "finding", finding: f };
            }
          }
        } else {
          yield { type: "status", message: "No way to continue cancelling found" };
          break;
        }
      } else if (analysis?.next_action.kind === "click" && analysis.next_action.element_id != null) {
        const el = probe.elements.find((e) => e.id === analysis!.next_action.element_id);
        if (el && !FINAL_COMMIT.test(el.text) && !(el.href && /^https?:/i.test(el.href) && !sameSite(el.href, startUrl))) {
          target = el;
          reason = analysis.next_action.reason;
        }
      }
      const atPayment = probe.elements.some((e) => FINAL_COMMIT.test(e.text));
      // If the AI stops early, keep going on the rules until the payment page; they never click a final "Pay" button.
      if (!cancelMode && !target && !atPayment) {
        target = memberMode ? memberNextClick(probe, clickedTexts, startUrl) : ruleNextClick(probe, clickedTexts, startUrl, productStep !== null);
        if (target) reason = `Clicking “${target.text}” to continue toward ${memberMode ? "joining" : "checkout"}`;
      }
      if (!target) {
        const paywall = probe.elements.find((e) => FINAL_COMMIT.test(e.text));
        yield {
          type: "status",
          message: paywall ? `Reached “${paywall.text}”. Stopping here: the agent never submits a payment.` : "No further steps toward checkout found",
        };
        break;
      }

      clickedTexts.add(target.text.toLowerCase());
      clickedIds.push(target.id);

      const blocker = blockerDismiss(probe, target);
      if (blocker) {
        yield { type: "action", stepIndex: i, description: `Closing a pop-up first, via “${blocker.text}”`, kind: "dismiss", box: blocker.box };
        await page.locator(`[data-xray="${blocker.id}"]`).first().click({ timeout: 3000 }).catch(() => {});
        await sleep(500);
      }

      watching = false;
      if (productStep === null && !cancelMode && (memberMode ? MEMBER_RULES[0][0].test(target.text) : ADD_TO_CART.test(target.text) || /buy now|book now/i.test(target.text))) {
        productStep = i;
        // "Add" on a list of products: the advertised price is the one on that product's card, not the page's biggest price.
        if (probe.elements.filter((e) => ADD_TO_CART.test(e.text)).length >= 2) {
          const cardPrice = (await page.evaluate(`(${CARD_PRICE})(${JSON.stringify(String(target.id))})`).catch(() => null)) as number | null;
          if (cardPrice) prices[i] = { currency: prices[i]?.currency ?? "₹", ...prices[i], headline: cardPrice };
        }
        // A product page with no readable price: use the price on the search result the agent opened.
        if (!prices[i]?.headline && setup.cardPrice) prices[i] = { currency: prices[i]?.currency ?? "₹", ...prices[i], headline: setup.cardPrice };
      }
      if (cancelMode) cancel.clicks++;
            yield { type: "action", stepIndex: i, description: reason, kind: "click", box: target.box };
      if (/continue|next|proceed|checkout|sign up|create|submit|save/i.test(target.text)) await fillForms(page);

      const beforeUrl = page.url();
      const popup = context.waitForEvent("page", { timeout: 2500 }).catch(() => null);
      try {
        await page.locator(`[data-xray="${target.id}"]`).first().click({ timeout: 6000 });
      } catch {
        // Overlays sometimes intercept clicks. Send the click to the element itself, not to whatever covers it.
        await page.locator(`[data-xray="${target.id}"]`).first().dispatchEvent("click", undefined, { timeout: 4000 }).catch(() => {});
      }
      const newPage = await popup;
      if (newPage && sameSite(newPage.url() === "about:blank" ? startUrl : newPage.url(), startUrl)) {
        page = newPage;
      }
      await settle(page);
      arrivedBy = page.url() === beforeUrl ? `${reason} (same address, page updated)` : reason;
    }

    if (membershipSeen) {
      for (const f of newTermFindings(membership, findings)) {
        findings.push(f);
        yield { type: "finding", finding: f };
      }
    }
    if (cancelMode) {
      for (const f of cancelFindings(cancel, steps)) {
        findings.push(f);
        yield { type: "finding", finding: f };
      }
    }
    const { score, grade, patternsFound } = scoreFindings(findings);
    yield {
      type: "done",
      report: {
        url: startUrl,
        score,
        grade,
        patternsFound,
        findingCount: findings.length,
        steps,
        durationMs: Date.now() - started,
        aiUsed: useAi && aiWorking,
        trueCost: cancelMode ? null : trueCostFrom(prices, productStep),
        mode: cancelMode ? "cancel" : memberMode ? "membership" : "checkout",
        membership: membershipSeen ? membership : undefined,
        setup: setup.location || setup.search ? { location: setup.location, search: setup.search } : undefined,
        cancel: cancelMode ? cancel : undefined,
        privacy,
      },
    };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("[xray] scan failed:", e);
    // Never show raw browser output; keep the first line, without terminal colour codes.
    let friendly = msg.replace(/\u001b\[[0-9;]*m/g, "").split("\n")[0].replace(/^[\w.]+: /, "").slice(0, 200);
    if (msg === "XRAY_BLOCKED") friendly = "The site showed the automated browser an “Access denied” page instead of the store, so there was nothing to check.";
    else if (/Timeout/i.test(msg)) friendly = "The site took too long to load. It may be blocking automated browsers; try another page on the site.";
    else if (/ERR_NAME_NOT_RESOLVED|ERR_CONNECTION|ERR_ADDRESS_UNREACHABLE|ERR_INTERNET_DISCONNECTED/i.test(msg)) friendly = "Couldn’t connect to that site. Check the address and try again.";
    else if (/ERR_SSL|ERR_CERT/i.test(msg)) friendly = "The site’s security certificate couldn’t be verified, so the scan stopped.";
    else if (/ERR_TOO_MANY_REDIRECTS/i.test(msg)) friendly = "The site kept redirecting and never finished loading.";
    else if (/net::ERR_/i.test(msg)) friendly = "The site couldn’t be opened. Check the address and try again.";
    else if (/Executable doesn't exist/i.test(msg)) friendly = "The scanning browser isn’t installed on this server. Run `npx playwright install chromium`.";
    yield { type: "error", message: friendly };
  } finally {
    await context?.close().catch(() => {});
  }
}

// Steps a shopper takes before a site shows anything to buy: saying where to deliver, and
// searching for a product. The agent always uses the same test location so runs compare.
import type { BrowserContext, Page } from "playwright";
import type { Box } from "../types";

/** A fixed test location in Bengaluru. Its pincode also fills address forms. */
export const TEST_PLACE = { pincode: "560034", area: "Koramangala", city: "Bengaluru", latitude: 12.9352, longitude: 77.6245 };

export interface SetupAction {
  /** Reads after "Got here by …", so it starts with a verb ending in -ing. */
  text: string;
  box?: Box;
  /** Set when the action opened the next page in a new tab. */
  page?: Page;
  /** The price shown on the search result that was opened. */
  price?: number;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
// Set XRAY_DEBUG_SETUP=1 to log every click these steps make.
const debug = (...args: unknown[]) => process.env.XRAY_DEBUG_SETUP && console.log("[xray setup]", ...args);

/** Click an element marked with data-xray, logging what it was when debugging. */
async function press(page: Page, id: string, why: string) {
  const el = page.locator(`[data-xray="${id}"]`).first();
  if (process.env.XRAY_DEBUG_SETUP) debug(why, JSON.stringify(((await el.innerText({ timeout: 1000 }).catch(() => "")) || "").slice(0, 60)));
  await el.click({ timeout: 3000 }).catch(() => {});
}

async function settle(page: Page, ms = 1200) {
  await page.waitForLoadState("domcontentloaded", { timeout: 8000 }).catch(() => {});
  await page.waitForLoadState("networkidle", { timeout: 4000 }).catch(() => {});
  await sleep(ms);
}

// Shared helpers, injected into each script below. Marks elements with data-xray so Playwright can find them.
const HELPERS = String.raw`
  const vis = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 2 && r.height > 2 && s.visibility !== "hidden" && s.display !== "none" && parseFloat(s.opacity) > 0.05 && r.bottom > 0 && r.top < innerHeight * 1.6;
  };
  const mark = (el) => {
    if (!el.dataset.xray) { const n = window.__xrayNext || 1; window.__xrayNext = n + 1; el.dataset.xray = String(n); }
    return el.dataset.xray;
  };
  const textOf = (el) => (el.innerText || el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.value || "").replace(/\s+/g, " ").trim();
  const boxOf = (el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) }; };
  const ownHint = (f) => [f.name, f.id, f.placeholder, f.getAttribute("aria-label"), f.labels && f.labels[0] ? f.labels[0].innerText : ""].join(" ");
  // A field inside a form with several text boxes is an address form: fillForms() handles those.
  const inAddressForm = (f) => {
    let box = f.closest("form");
    for (let a = f.parentElement, up = 0; !box && a && up < 5; a = a.parentElement, up++) if (a.querySelectorAll("input").length > 1) box = a;
    return !!box && [...box.querySelectorAll("input[type=text], input[type=tel], input[type=email], input:not([type]), textarea")].filter(vis).length >= 3;
  };
`;

const LOCATION_FIND = String.raw`(() => {
  ${HELPERS}
  const PLACE = /pin ?code|zip|postal|delivery (location|address|area)|your (area|location|locality|city)|enter (your )?(area|location|city|locality|address|apartment|society)|search (for )?(area|location|locality|city|apartment|society|street)|(area|locality|apartment|society|street|landmark)\b|delivery to/i;
  const PRODUCT_SEARCH = /search (for )?(products?|items?|medicines?|brands?|dishes|restaurants?|anything)|what are you looking|search\s*["“']/i;
  for (const f of document.querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button])")) {
    if (!vis(f) || f.disabled) continue;
    const parent = f.parentElement && (f.parentElement.innerText || "").length <= 80 ? f.parentElement.innerText : "";
    const hint = ownHint(f) + " " + parent;
    if (!PLACE.test(hint) || PRODUCT_SEARCH.test(f.placeholder || "") || inAddressForm(f)) continue;
    const numeric = /pin|zip|postal/i.test(ownHint(f)) || f.type === "tel" || f.type === "number" || f.inputMode === "numeric" || f.maxLength === 6;
    return { kind: "field", id: mark(f), numeric, value: f.value || "", box: boxOf(f) };
  }
  const OPEN = /^(select|set|choose|enter|change|add|update) (your |the |a )?(delivery )?(location|pin ?code|address|area)\b|^(detect|use) (my )?(current )?location|^locate me|^check (pincode|delivery|availability)|^deliver(y)? (to|location)\b/i;
  for (const b of document.querySelectorAll("button, a, [role=button], [tabindex], div, span")) {
    if ((b.tagName === "DIV" || b.tagName === "SPAN") && b.children.length > 3) continue;
    const t = textOf(b);
    if (t && t.length <= 50 && OPEN.test(t) && !/exchange|return|emi\b|warranty/i.test(t) && vis(b)) return { kind: "opener", id: mark(b), text: t, detect: /detect|current|locate/i.test(t), box: boxOf(b) };
  }
  return null;
})()`;

/** A "Check" or "Apply" button next to a field. */
const NEAR_BUTTON = String.raw`((id) => {
  ${HELPERS}
  const f = document.querySelector('[data-xray="' + id + '"]');
  for (let a = f && f.parentElement, up = 0; a && up < 4; a = a.parentElement, up++) {
    for (const b of a.querySelectorAll("button, [role=button], a, span, div")) {
      if (b === f || b.contains(f) || !vis(b) || b.children.length > 2) continue;
      if (/^(check|apply|submit|go|confirm|continue|save|change|done|search)$/i.test(textOf(b))) return mark(b);
    }
  }
  return null;
})`;

/** The first suggestion that names the area, after typing it into a location search. */
const SUGGESTION = String.raw`(({ id, word }) => {
  ${HELPERS}
  const f = document.querySelector('[data-xray="' + id + '"]');
  const top = f ? f.getBoundingClientRect().top : 0;
  const re = new RegExp(word, "i");
  const hits = [...document.querySelectorAll("li, [role=option], button, a, div, span, p")].filter(
    (el) => el !== f && !el.contains(f) && vis(el) && el.getBoundingClientRect().top > top && re.test(el.innerText || "") && (el.innerText || "").length < 160,
  );
  // The innermost match, then the row it sits in.
  const leaf = hits.find((el) => !hits.some((o) => o !== el && el.contains(o)));
  if (!leaf) return null;
  return mark(leaf.closest("li, [role=option], button, a") || leaf);
})`;

const CONFIRM_BUTTON = String.raw`(() => {
  ${HELPERS}
  const ABOUT_PLACE = /location|address|deliver|pin ?code|area|locality/i;
  for (const b of document.querySelectorAll("button, [role=button], a, div, span")) {
    if ((b.tagName === "DIV" || b.tagName === "SPAN") && b.children.length > 2) continue;
    if (!vis(b) || !/^(confirm( (location|address|and proceed|& proceed))?|continue|save( address| location)?|done|proceed|use this location)$/i.test(textOf(b))) continue;
    // Only a button on the location screen itself: its panel must be about the place.
    let panel = b.parentElement;
    for (let up = 0; panel && up < 6 && (panel.innerText || "").length < 80; up++) panel = panel.parentElement;
    if (panel && (panel.innerText || "").length <= 1500 && ABOUT_PLACE.test(panel.innerText || "")) return mark(b);
  }
  return null;
})()`;

/** Press "Confirm" on the map or address screens that follow picking a place (sometimes two in a row). */
async function confirmLocation(page: Page) {
  for (let n = 0; n < 2; n++) {
    // Map screens load slowly: wait up to 4 seconds for the first button, briefly for a second one.
    let confirm: string | null = null;
    for (let wait = 0; wait < (n === 0 ? 8 : 2) && !confirm; wait++) {
      confirm = (await page.evaluate(CONFIRM_BUTTON).catch(() => null)) as string | null;
      if (!confirm) await sleep(500);
    }
    if (!confirm) return;
    await press(page, confirm, "confirm");
    await settle(page, 1500);
  }
}

/**
 * If the page asks where to deliver, answer with the test location. Returns what was done, or null
 * if the page doesn't ask. Address forms at checkout are left to fillForms().
 */
export async function enterLocation(page: Page): Promise<SetupAction | null> {
  const before = page.url();
  const done = await enterLocationHere(page);
  // Close any panel the location screens left open (some sites chain an offer panel after it).
  if (done) {
    await page.keyboard.press("Escape").catch(() => {});
    await sleep(400);
  }
  // Setting a location shouldn't move the shopper: sites remember it, so return to the page if a map or
  // address screen took over (or refused, as some do for automated browsers).
  if (done && page.url() !== before) {
    await page.goto(before, { waitUntil: "domcontentloaded", timeout: 20_000 }).catch(() => {});
    await settle(page, 1500);
  }
  return done;
}

async function enterLocationHere(page: Page): Promise<SetupAction | null> {
  type Found = { kind: "field" | "opener"; id: string; numeric?: boolean; value?: string; detect?: boolean; text?: string; box: Box } | null;
  let firstBox: Box | undefined;
  for (let attempt = 0; attempt < 2; attempt++) {
    const found = (await page.evaluate(LOCATION_FIND).catch(() => null)) as Found;
    if (!found) return null;
    firstBox ??= found.box;
    const el = page.locator(`[data-xray="${found.id}"]`).first();
    if (found.kind === "opener") {
      await press(page, found.id, "location opener");
      await settle(page, 1200);
      // The browser reports the test location, so "detect my location" just works.
      if (found.detect) return { text: `using “${found.text}”, which reports a test location in ${TEST_PLACE.area}, ${TEST_PLACE.city}`, box: firstBox };
      continue;
    }
    if (found.value && (found.value.includes(TEST_PLACE.pincode) || new RegExp(TEST_PLACE.area, "i").test(found.value))) return null;
    await el.click({ timeout: 3000 }).catch(() => {});
    await el.fill("", { timeout: 2000 }).catch(() => {});
    if (found.numeric) {
      await el.pressSequentially(TEST_PLACE.pincode, { delay: 60, timeout: 5000 }).catch(() => {});
      await sleep(1500);
      // Some sites list matching addresses to pick from; others have a "Check" button; else Enter.
      const pick = (await page.evaluate(`(${SUGGESTION})(${JSON.stringify({ id: found.id, word: TEST_PLACE.pincode })})`).catch(() => null)) as string | null;
      const btn = pick ? null : ((await page.evaluate(`(${NEAR_BUTTON})(${JSON.stringify(found.id)})`).catch(() => null)) as string | null);
      if (pick || btn) await press(page, (pick ?? btn)!, pick ? "pincode suggestion" : "pincode button");
      else await el.press("Enter").catch(() => {});
      await settle(page, 1500);
      await confirmLocation(page);
      return { text: `typing the test pincode ${TEST_PLACE.pincode} (${TEST_PLACE.city}) so the site shows delivery and prices`, box: firstBox };
    }
    await el.pressSequentially(TEST_PLACE.area, { delay: 80, timeout: 6000 }).catch(() => {});
    await sleep(1800);
    const pick = (await page.evaluate(`(${SUGGESTION})(${JSON.stringify({ id: found.id, word: TEST_PLACE.area })})`).catch(() => null)) as string | null;
    if (pick) await press(page, pick, "area suggestion");
    else {
      await el.press("ArrowDown").catch(() => {});
      await el.press("Enter").catch(() => {});
    }
    await settle(page, 1500);
    await confirmLocation(page);
    return { text: `setting the delivery area to ${TEST_PLACE.area}, ${TEST_PLACE.city} (a test location)`, box: firstBox };
  }
  return null;
}

const SEARCH_FIND = String.raw`(() => {
  ${HELPERS}
  const SEARCHY = /search|looking for|find (a |your )?(product|medicine|item)/i;
  const PLACEY = /pin ?code|location|area|locality|city|address/i;
  for (const f of document.querySelectorAll("input[type=search], input[type=text], input:not([type])")) {
    if (!vis(f) || f.disabled || f.readOnly) continue;
    const h = [f.type, f.name, f.id, f.placeholder, f.getAttribute("aria-label"), f.getAttribute("role"), f.getAttribute("title")].join(" ");
    if ((f.type === "search" || SEARCHY.test(h)) && !PLACEY.test(f.placeholder || "")) return { kind: "field", id: mark(f), box: boxOf(f) };
  }
  // Some sites show a search "button" that opens the real box, or a link to a search page.
  for (const b of document.querySelectorAll("a, button, [role=button], [role=search], [tabindex], div, span")) {
    if ((b.tagName === "DIV" || b.tagName === "SPAN") && b.children.length > 3) continue;
    const t = textOf(b);
    if (vis(b) && t.length <= 60 && /^search\b/i.test(t) && !PLACEY.test(t)) return { kind: "opener", id: mark(b), box: boxOf(b) };
  }
  return null;
})()`;

/** Search the site for something to buy. Returns what was done, or null if there is no search box. */
export async function runSearch(page: Page, query: string): Promise<SetupAction | null> {
  type Found = { kind: "field" | "opener"; id: string; box: Box } | null;
  let found = (await page.evaluate(SEARCH_FIND).catch(() => null)) as Found;
  if (!found) return null;
  const box = found.box;
  if (found.kind === "opener") {
    await page.locator(`[data-xray="${found.id}"]`).first().click({ timeout: 3000 }).catch(() => {});
    await settle(page, 1000);
    found = (await page.evaluate(SEARCH_FIND).catch(() => null)) as Found;
    if (!found || found.kind !== "field") return null;
  }
  const el = page.locator(`[data-xray="${found.id}"]`).first();
  await el.click({ timeout: 3000 }).catch(() => {});
  await el.fill("", { timeout: 2000 }).catch(() => {});
  await el.pressSequentially(query, { delay: 60, timeout: 6000 }).catch(() => {});
  await sleep(600);
  await el.press("Enter").catch(() => {});
  await settle(page, 2500);
  return { text: `searching for “${query}”`, box };
}

const RESULT_FIND = String.raw`(() => {
  ${HELPERS}
  const PRODUCT = /\/(p|dp|pd|prn|pn|product|products|item|items|otc|drugs?|medicines?|prd|restaurants?)\/|\/p-[a-z0-9]+|[?&](pid|productId|product_id)=/i;
  const here = location.hostname.replace(/^www\./, "");
  const cards = [];
  for (const a of document.querySelectorAll("a[href]")) {
    if (!vis(a)) continue;
    let u;
    try { u = new URL(a.href); } catch { continue; }
    const host = u.hostname.replace(/^www\./, "");
    if (!(host === here || host.endsWith("." + here) || here.endsWith("." + host)) || !PRODUCT.test(u.pathname + u.search)) continue;
    const r = a.getBoundingClientRect();
    if (r.top + scrollY < 90) continue;
    // The product card around the link: the nearest box that shows a price.
    let card = a, text = "";
    for (let up = 0; up < 6 && card; up++, card = card.parentElement) {
      text = card.innerText || "";
      if (/₹|rs\.?\s?\d/i.test(text)) break;
    }
    if (!/₹|rs\.?\s?\d/i.test(text) || text.length > 700) continue;
    cards.push({ id: mark(a), top: r.top + scrollY, left: r.left, sponsored: /sponsored|\bad\b/i.test(text), name: textOf(a).slice(0, 60) || text.split("\n")[0].slice(0, 60), box: boxOf(a) });
  }
  // A shopper's first pick: the top-left result that isn't an ad.
  cards.sort((x, y) => Number(x.sponsored) - Number(y.sponsored) || Math.round(x.top / 40) - Math.round(y.top / 40) || x.left - y.left);
  return cards[0] || null;
})()`;

/** Open the first search result that looks like a product, following it into a new tab if the site opens one. */
export async function openFirstResult(page: Page, context: BrowserContext): Promise<SetupAction | null> {
  const found = (await page.evaluate(RESULT_FIND).catch(() => null)) as { id: string; name: string; box: Box } | null;
  if (!found) return null;
  const price = (await page.evaluate(`(${CARD_PRICE})(${JSON.stringify(found.id)})`).catch(() => null)) as number | null;
  const popup = context.waitForEvent("page", { timeout: 2500 }).catch(() => null);
  await page.locator(`[data-xray="${found.id}"]`).first().click({ timeout: 5000 }).catch(() => {});
  const opened = await popup;
  const next = opened ?? page;
  await settle(next, 1500);
  return { text: `opening the first search result${found.name ? `, “${found.name}”` : ""}`, box: found.box, page: opened ?? undefined, price: price ?? undefined };
}

/** The price shown on the product card around a button, for "Add" buttons on a list of results. */
export const CARD_PRICE = String.raw`((id) => {
  const el = document.querySelector('[data-xray="' + id + '"]');
  for (let card = el, up = 0; card && up < 6; card = card.parentElement, up++) {
    const text = card.innerText || "";
    if (text.length > 400) break;
    const amounts = [...text.matchAll(/(?:₹|rs\.?)\s?(\d[\d,]*(?:\.\d{1,2})?)(?![\d,.])(?!\s*(?:off|cashback))/gi)].map((m) => Number(m[1].replace(/,/g, ""))).filter((n) => n > 0);
    if (amounts.length) return Math.min(...amounts);
  }
  return null;
})`;

/** What a shopper would look for on a site, from what the page says it sells. */
export function guessQuery(text: string): string {
  if (/medicine|pharmacy|health ?care|prescription|wellness|chemist/i.test(text)) return "dettol antiseptic liquid";
  if (/grocer|vegetable|fruits|dairy|atta|instant delivery|in \d+ minutes|minutes delivery/i.test(text)) return "milk";
  if (/restaurant|food delivery|order food|dining|biryani|pizza/i.test(text)) return "biryani";
  if (/fashion|clothing|apparel|kurta|footwear|western wear/i.test(text)) return "t-shirt";
  return "earphones";
}

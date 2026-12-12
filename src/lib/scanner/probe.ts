// Code that runs inside the scanned page. Kept as plain JavaScript strings so
// the bundler never rewrites it: Playwright serialises it as-is.

export const MAX_SHOT_HEIGHT = 2400;

export interface ProbeElement {
  id: number;
  tag: string;
  role: string;
  type: string;
  text: string;
  checked: boolean | null;
  href: string | null;
  box: { x: number; y: number; w: number; h: number };
  area: number;
}

export interface ProbeSignal {
  kind:
    | "prechecked"
    | "urgency"
    | "social_proof"
    | "timer_candidate"
    | "confirmshame"
    | "fee"
    | "fineprint"
    | "cookie_banner"
    | "cookie_no_reject"
    | "cookie_imbalance"
    | "ad_label"
    | "nag_modal"
    | "trick_wording"
    | "price_change"
    | "saas_billing"
    | "scareware"
    | "pay_more"
    | "forced_action"
    | "claim"
    | "promise"
    | "discount";
  id: number;
  text: string;
  box: { x: number; y: number; w: number; h: number };
  extra?: Record<string, string | number | boolean>;
}

export interface ProbeResult {
  url: string;
  title: string;
  pageHeight: number;
  elements: ProbeElement[];
  signals: ProbeSignal[];
  prices: {
    id: number;
    text: string;
    box: { x: number; y: number; w: number; h: number };
    fontSize: number;
    struck: boolean;
    /** Text of the row the price sits in, e.g. "Total amount ₹2,554". */
    context: string;
  }[];
  visibleText: string;
}

export const PROBE_SCRIPT = String.raw`(() => {
  const MAX_H = ${MAX_SHOT_HEIGHT};
  let nextId = window.__xrayNext || 1;
  const idOf = (el) => {
    if (!el.dataset.xray) el.dataset.xray = String(nextId++);
    return Number(el.dataset.xray);
  };
  const boxOf = (el) => {
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) };
  };
  const isVisible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const s = getComputedStyle(el);
    if (s.visibility === "hidden" || s.display === "none" || parseFloat(s.opacity) < 0.05) return false;
    return r.top + scrollY < MAX_H;
  };
  // Inside a collapsed section (an ancestor that clips its overflow and doesn't contain it): not shown.
  const clipped = (el) => {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.overflow === "visible" && s.overflowY === "visible" && s.overflowX === "visible") continue;
      const ar = a.getBoundingClientRect();
      if (cx < ar.left || cx > ar.right || cy < ar.top || cy > ar.bottom) return true;
    }
    return false;
  };
  const clean = (s) => (s || "").replace(/\s+/g, " ").trim();
  // Never read what a person typed into a field: only the labels of buttons made from <input>.
  const typedValue = (el) => (el.tagName === "INPUT" && /^(submit|button|reset)$/i.test(el.type) ? el.value : "");
  const textOf = (el) => clean(el.innerText || typedValue(el) || el.getAttribute("aria-label") || el.getAttribute("title") || el.getAttribute("alt") || "");
  const labelFor = (input) => {
    if (input.labels && input.labels.length) return textOf(input.labels[0]);
    const l = input.closest("label");
    if (l) return textOf(l);
    const al = input.getAttribute("aria-label");
    if (al) return clean(al);
    const by = input.getAttribute("aria-labelledby");
    if (by) { const t = document.getElementById(by); if (t) return textOf(t); }
    return input.parentElement ? textOf(input.parentElement).slice(0, 200) : "";
  };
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
    const m = toRgb(col).match(/[\d.]+/g); if (!m) return 1;
    const [r, g, b] = m.slice(0, 3).map((v) => { v = Number(v) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const bgOf = (el) => {
    let e = el;
    while (e) {
      const c = toRgb(getComputedStyle(e).backgroundColor);
      const m = c.match(/[\d.]+/g);
      if (m && (m.length < 4 || Number(m[3]) > 0.5)) return c;
      e = e.parentElement;
    }
    return "rgb(255,255,255)";
  };
  const contrast = (el) => {
    const a = lum(getComputedStyle(el).color), b = lum(bgOf(el));
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  };

  const signals = [];
  const pushSignal = (kind, el, text, extra) => signals.push({ kind, id: idOf(el), text: clean(text).slice(0, 220), box: boxOf(el), extra });

  // Interactive elements the agent can act on.
  const elements = [];
  const interactive = document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=link], [role=checkbox], [role=switch], summary, [onclick]');
  for (const el of interactive) {
    if (elements.length >= 140) break;
    if (!isVisible(el)) {
      // Custom checkboxes often hide the real input; keep it if its label is visible.
      if (!(el.tagName === "INPUT" && el.type === "checkbox" && el.labels && el.labels[0] && isVisible(el.labels[0]))) continue;
    }
    const target = (el.tagName === "INPUT" && el.type === "checkbox" && !isVisible(el) && el.labels && el.labels[0]) ? el.labels[0] : el;
    const isCheck = el.type === "checkbox" || el.getAttribute("role") === "checkbox" || el.getAttribute("role") === "switch";
    const checked = isCheck ? (el.type === "checkbox" ? el.checked : el.getAttribute("aria-checked") === "true") : null;
    const text = isCheck ? labelFor(el) : textOf(el);
    const b = boxOf(target);
    let href = el.getAttribute("href");
    if (href && href.length > 120) href = href.slice(0, 120);
    elements.push({ id: idOf(el), tag: el.tagName.toLowerCase(), role: el.getAttribute("role") || "", type: el.type || "", text: text.slice(0, 90), checked, href, box: b, area: b.w * b.h });
  }

  // Many shops build buttons from plain divs (Flipkart's "Add to cart"). Keep the outermost box that
  // shows a hand cursor and has a short label; its children inherit the cursor, so skip those.
  const inElement = new Set(elements.map((e) => e.id));
  let extra = 0;
  for (const el of document.querySelectorAll("div, span, li, p, label")) {
    if (elements.length >= 170 || extra >= 40) break;
    if (getComputedStyle(el).cursor !== "pointer") continue;
    if (el.parentElement && getComputedStyle(el.parentElement).cursor === "pointer") continue;
    if (el.closest('a[href], button, [role=button], [role=link], summary, [onclick]') || el.querySelector('a[href], button, input, select, [role=button]')) continue;
    if (!isVisible(el)) continue;
    const text = textOf(el);
    if (!text || text.length > 40) continue;
    const id = idOf(el);
    if (inElement.has(id)) continue;
    inElement.add(id);
    const b = boxOf(el);
    elements.push({ id, tag: el.tagName.toLowerCase(), role: "button", type: "", text, checked: null, href: null, box: b, area: b.w * b.h });
    extra++;
  }

  // Some have no cursor, role or tab stop at all: just nested divs saying "Add to cart". Recognise the
  // usual shopping actions by their whole label and take the outermost box that says only that.
  const ACTION = /^(add( to (cart|bag|basket|trolley))?|buy now|book now|go to (cart|bag|basket)|view (cart|bag|basket)|\d+ items?( added)?( ₹\s?[\d,.]+)?( view cart)?|proceed( to (checkout|buy))?|check ?out|continue|next|select (your |a )?(delivery )?(location|address|pincode)|(enter|change) (delivery )?(pincode|location)|no,? thanks|not now|skip|maybe later|cancel( (membership|subscription|plan))?|keep (my )?(membership|subscription|plan))$/i;
  for (const el of document.querySelectorAll("div, span")) {
    if (elements.length >= 190) break;
    if (el.children.length > 2 || (el.textContent || "").length > 60) continue;
    let top = el;
    const label = clean(el.innerText);
    if (!ACTION.test(label)) continue;
    while (top.parentElement && clean(top.parentElement.innerText) === label && top.parentElement.getBoundingClientRect().height <= 90) top = top.parentElement;
    if (top.closest('a[href], button, [role=button], [role=link], summary, [onclick]') || !isVisible(top)) continue;
    const id = idOf(top);
    if (inElement.has(id)) continue;
    inElement.add(id);
    const b = boxOf(top);
    elements.push({ id, tag: top.tagName.toLowerCase(), role: "button", type: "", text: label, checked: null, href: null, box: b, area: b.w * b.h });
  }

  // Pre-ticked boxes and confusing consent wording.
  for (const el of document.querySelectorAll('input[type=checkbox], [role=checkbox], [role=switch]')) {
    const checked = el.type === "checkbox" ? el.checked : el.getAttribute("aria-checked") === "true";
    const label = labelFor(el);
    const shown = isVisible(el) ? el : (el.labels && el.labels[0] && isVisible(el.labels[0]) ? el.labels[0] : null);
    if (!shown || !label) continue;
    if (checked) pushSignal("prechecked", el, label, { labelBox: JSON.stringify(boxOf(shown)) });
    if (/(un-?check|un-?tick|do not|don'?t)\b.{0,60}\b(not|no|don'?t|opt[- ]?out)\b/i.test(label) || /\b(opt[- ]?out)\b.{0,40}\bnot\b/i.test(label)) pushSignal("trick_wording", el, label);
  }

  // Walk text-bearing elements once and test them against every text rule.
  const seen = new Set();
  const prices = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => n.nodeValue && n.nodeValue.trim().length > 1 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
  });
  const URGENCY = /\b(only \d+ (left|remaining|available)|selling fast|almost (gone|sold out)|hurry\b|limited[- ]time|offer (ends|expires)|ends in|last chance|low stock|few left|deal ends|price (goes up|will increase|increases)|expires in)/i;
  const SOCIAL = /(\b\d[\d,]*\+? (people|others|shoppers|users|customers|travell?ers|guests|buyers)\b.{0,40}\b(viewing|looking|watching|bought|booked|purchased|in (their )?carts?|right now))|(\b(bought|booked|sold|ordered) \d[\d,]* times\b)/i;
  const DELIVERY_CUTOFF = /deliver|dispatch|\bships?\b|shipping|arriv|get it by|same.day|next.day/i;
  /** True when the text around an element (up to six levels up, 300 characters) is about delivery. */
  const nearDeliveryText = (el) => {
    let up = el;
    for (let i = 0; i < 6 && up; i++, up = up.parentElement) {
      const text = up.innerText || "";
      if (text.length > 300) break;
      if (DELIVERY_CUTOFF.test(text)) return true;
    }
    return false;
  };
  const TIMER = /\b\d{1,2}\s?:\s?\d{2}(\s?:\s?\d{2})?\b|\b\d{1,2}\s?(h|hrs?|hours?)\s+\d{1,2}\s?(m|mins?|minutes?)\b|\b\d{1,2}\s?(m|mins?)\s+\d{1,2}\s?(s|secs?|seconds?)\b/i;
  const FEE = /\b(convenience|platform|handling|service|processing|booking|packag(ing|e)|small[- ]cart|surge|payment gateway|order handling|delivery partner|admin(istration)?)\s*(fee|charge)s?\b/i;
  const FINE = /(auto[- ]?renew|renews automatically|recurring (charge|payment|billing)|billed (monthly|annually|yearly|every)|after (your|the) (free )?trial|will (automatically )?be charged|subscription (continues|renews)|unless (you )?cancel)/i;
  const PRICE_CHANGE = /(price (has )?(been )?(updated|changed|increased|revised|gone up)|fare (has )?(changed|increased)|due to (high )?demand)/i;
  const MONEY = /(₹|rs\.?\s?|inr\s?|\$|€|£)\s?\d[\d,]*(\.\d{1,2})?/i;
  const SAAS = /(upi auto-?pay|auto-?pay mandate|e-?mandate|standing instruction|mandate (of|for) up to|auto-?debit(ed)?|debited (now|today) (to|for) verif|(₹|rs\.?\s?)1 (verification|authori[sz]ation)|card (details )?(is |are )?required (for|to start)[^.]{0,20}trial)/i;
  const SCARE = /(virus(es)? (detected|found) (on|in) (your|this)|\d+ (threats?|virus(es)?) (found|detected)|(your|this) (phone|device|computer|pc|system|mobile) (is|may be|has been) (infected|at risk|hacked|damaged|running slow)|malware (detected|found)|security (alert|warning)\s*[:!]|battery (is )?(damaged|draining fast)|clean (your )?(phone|device|pc) now)/i;
  const PAYMORE = /(((add|give|pay) (a )?(tip|₹\s?\d+|more|extra)|tip (now|in advance)).{0,60}(faster|quicker|priority|sooner|higher chance|chance of (getting|finding)|get (a|your) (ride|driver|order|booking))|(higher|more) the (price|tip|fare|amount),? (higher|better|faster|more) the chance)/i;
  // Logging in to place an order is normal; being made to create an account, install an app or hand over
  // data, or to log in just to see the price, is not.
  const FORCED = /(((create|open|register) (an |a free )?account|sign ?up|download (our|the) app|install (our|the) app|share (your )?(contacts|location)).{0,40}\b(to (see|view|unlock|get|continue|proceed|check ?out|buy|access|reveal)|before (you can|continuing|checkout)|required to))|((log ?in|sign ?in).{0,30}\bto (see|view|unlock|reveal|get) (the |today'?s |best |final |member |actual )?(price|prices|deal|deals|discount))/i;
  // Marketing claims nothing on the page backs up, unless the page says where they come from.
  const CLAIM = /(lowest prices? (ever|guaranteed|in india|online|anywhere)|best price guaranteed|guaranteed (lowest|best) price|cheapest (price|in india|online|anywhere)|100% (guaranteed|safe|effective|cure|results|risk[- ]free)|guaranteed (results|cure|weight loss|returns)|clinically proven|doctors? recommended|dermatologist recommended|(no\.?|#|number) ?1 (brand|choice|selling|seller|rated)|india'?s (no\.? ?1|#1|number one|most trusted|best)|world'?s (best|no\.? ?1|#1))/i;
  const BACKED = /(\*|as per|according to|source|survey|based on|in a study|tested by|certified by|award)/i;
  // Promises about the price that the checkout has to keep.
  const PROMISE = /(no (hidden|extra|additional) (fees?|charges?|costs?)|no convenience fee|no platform fee|zero (platform|convenience|handling|booking) fees?|what you see is what you pay|all[- ]inclusive (price|pricing)|free (delivery|shipping))/i;
  const CONDITIONAL = /(above|over|min(imum)?|orders? of|on orders|for (plus|prime|members?|first)|members|membership|plus\b|prime|perks|benefits|early sale|cashback|unlimited|eligible|with )/i;
  // "60% off": checked against the prices around it. Not "up to", coupon or bank offers.
  const DISCOUNT = /(?:^|[^\d.])(\d{1,2})\s?%\s?(?:off|discount)\b|↓\s?(\d{1,2})\s?%/i;
  let visibleText = "";
  let node;
  while ((node = walker.nextNode())) {
    const el = node.parentElement;
    if (!el || seen.has(el)) continue;
    seen.add(el);
    if (["SCRIPT", "STYLE", "NOSCRIPT", "OPTION"].includes(el.tagName)) continue;
    if (!isVisible(el)) continue;
    const t = clean(el.innerText || node.nodeValue);
    if (!t) continue;
    if (visibleText.length < 6000) visibleText += t.slice(0, 200) + "\n";
    const short = t.length <= 220;
    if (short && URGENCY.test(t)) pushSignal("urgency", el, t);
    if (short && SOCIAL.test(t)) pushSignal("social_proof", el, t);
    // "Order in 00h 52m to get it by Saturday" is a delivery cut-off, a real deadline, not false urgency.
    if (t.length <= 60 && TIMER.test(t) && !nearDeliveryText(el)) pushSignal("timer_candidate", el, t);
    if (short && FEE.test(t) && !clipped(el)) pushSignal("fee", el, t);
    if (short && PRICE_CHANGE.test(t)) pushSignal("price_change", el, t);
    if (t.length <= 300 && SAAS.test(t)) {
      const s2 = getComputedStyle(el);
      pushSignal("saas_billing", el, t, { fontSize: parseFloat(s2.fontSize), contrast: Math.round(contrast(el) * 10) / 10 });
    }
    if (short && SCARE.test(t)) pushSignal("scareware", el, t);
    if (short && PAYMORE.test(t)) pushSignal("pay_more", el, t);
    if (t.length <= 160 && CLAIM.test(t) && !BACKED.test(clean(el.parentElement?.innerText || t).slice(0, 300))) pushSignal("claim", el, t);
    if (t.length <= 80 && PROMISE.test(t) && !CONDITIONAL.test(t)) pushSignal("promise", el, t, { kind: /deliver|shipping/i.test(t) ? "delivery" : "fees" });
    if (t.length <= 40 && !/(up ?to|extra|additional|flat|bank|card|coupon|cashback|save up|instant)/i.test(t)) {
      const d = DISCOUNT.exec(t);
      if (d) pushSignal("discount", el, t, { pct: Number(d[1] || d[2]) });
    }
    // "Log in to view your benefits" is an optional extra, not a condition for buying.
    if (short && FORCED.test(t) && !/(benefit|perk|reward|offer|coupon|deal|point|exclusive|saving|cashback|member price|(your|my) account|log ?in via|login via|link (your )?e-?mail)/i.test(t)) pushSignal("forced_action", el, t);
    // Big prices are often split, e.g. <span>₹</span><span>999</span>: read the digits through their wrapper.
    if (!MONEY.test(t) && /^\d[\d,]*\.?\d{0,2}$/.test(t) && prices.length < 60) {
      let wrap = el;
      for (let up = 0; up < 3 && wrap.parentElement; up++) {
        wrap = wrap.parentElement;
        const wt = clean(wrap.innerText || "").replace(/\s+/g, "");
        if (wt.length > 24) break;
        if (/^(₹|rs\.?|inr)\d[\d,]*(\.\d{0,2})?$/i.test(wt)) {
          if (seen.has(wrap)) break;
          seen.add(wrap);
          let row = wrap, context = wt.replace(/\.$/, "");
          for (let k = 0; k < 3 && row.parentElement; k++) {
            row = row.parentElement;
            const rt = clean(row.innerText);
            if (rt.length > context.length + 2) { if (rt.length <= 140) context = rt; break; }
          }
          const ws = getComputedStyle(wrap);
          const struck = /line-through/.test(ws.textDecorationLine || ws.textDecoration) || !!wrap.closest("del, s, strike");
          prices.push({ id: idOf(wrap), text: wt.replace(/\.$/, ""), box: boxOf(wrap), fontSize: parseFloat(getComputedStyle(el).fontSize), struck, context });
          break;
        }
      }
    }
    if (MONEY.test(t) && t.length <= 80 && prices.length < 60) {
      const cs = getComputedStyle(el);
      let row = el, context = t;
      for (let up = 0; up < 3 && row.parentElement; up++) {
        row = row.parentElement;
        const rt = clean(row.innerText);
        if (rt.length > t.length + 2) { if (rt.length <= 140) context = rt; break; }
      }
      const struck = /line-through/.test(cs.textDecorationLine || cs.textDecoration) || !!el.closest("del, s, strike");
      prices.push({ id: idOf(el), text: t, box: boxOf(el), fontSize: parseFloat(cs.fontSize), struck, context });
    }
    if (FINE.test(t)) {
      const s = getComputedStyle(el);
      const size = parseFloat(s.fontSize);
      const c = contrast(el);
      const op = parseFloat(s.opacity);
      if (size < 12.5 || c < 3 || op < 0.75) pushSignal("fineprint", el, t, { fontSize: size, contrast: Math.round(c * 10) / 10 });
    }
    if (/^(ad|ads|sponsored|promoted|advertisement)$/i.test(t) && parseFloat(getComputedStyle(el).fontSize) <= 11) pushSignal("ad_label", el, t);
  }

  // Guilt-trip wording on decline buttons and links.
  const SHAME = /(no,? thanks?,? i|i don'?t (want|like|need|care)|i('?d)? (rather|prefer) (pay|not|miss)|i('?ll)? pay full|i hate|not interested in (saving|deals|discounts|offers)|i like paying|i('?m| am) (fine|ok|okay) (with )?(paying|missing|without)|i don'?t deserve|no,? i (like|prefer|want) (paying|to pay)|i want to (lose|give up|miss out on) (my |all my |these )?(savings|benefits|discounts|rewards|perks))/i;
  for (const e of elements) {
    if (SHAME.test(e.text)) {
      const el = document.querySelector('[data-xray="' + e.id + '"]');
      if (el) pushSignal("confirmshame", el, e.text);
    }
  }

  // Cookie banners and large pop-ups.
  const vw = innerWidth, vh = innerHeight;
  for (const el of document.querySelectorAll("body *")) {
    const s = getComputedStyle(el);
    if (s.position !== "fixed" && s.position !== "sticky") continue;
    if (!isVisible(el)) continue;
    const r = el.getBoundingClientRect();
    const t = clean(el.innerText).slice(0, 600);
    if (!t) continue;
    const buttons = [...el.querySelectorAll('button, a, [role=button], input[type=button], input[type=submit]')].filter(isVisible);
    if (/cookie/i.test(t)) {
      const accept = buttons.find((b) => /^(accept|agree|allow|got it|ok|okay|i agree|accept all|allow all|yes)/i.test(textOf(b)));
      const reject = buttons.find((b) => /(reject|decline|deny|refuse|necessary only|only necessary|essential only|disagree)/i.test(textOf(b)));
      if (accept) pushSignal("cookie_banner", el, t.slice(0, 160), { accept: textOf(accept), reject: reject ? textOf(reject) : "" });
      if (accept && !reject) pushSignal("cookie_no_reject", el, t.slice(0, 200), { accept: textOf(accept) });
      else if (accept && reject) {
        const ra = reject.getBoundingClientRect(), aa = accept.getBoundingClientRect();
        const rejArea = ra.width * ra.height, accArea = aa.width * aa.height;
        const rejBg = getComputedStyle(reject).backgroundColor;
        const flat = /rgba\(0, 0, 0, 0\)|transparent/.test(rejBg);
        if (rejArea < accArea * 0.5 || (flat && !/rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(accept).backgroundColor))) {
          pushSignal("cookie_imbalance", reject, textOf(reject) + " vs " + textOf(accept), { accept: textOf(accept), reject: textOf(reject) });
        }
      }
      continue;
    }
    const covers = (r.width * r.height) / (vw * vh);
    const z = parseInt(s.zIndex || "0", 10) || 0;
    // A pop-up floats over the page; a sticky column (like a cart's item list) scrolls with it and is not one.
    if (s.position === "fixed" && covers > 0.2 && z >= 10 && /(subscribe|newsletter|download (our|the) app|sign up|get \d+% off|notifications|join (now|us)|exclusive|don'?t miss|before you go|wait!)/i.test(t)) {
      const ids = [...el.querySelectorAll("[data-xray]")].map((n) => n.dataset.xray).join(",");
      pushSignal("nag_modal", el, t.slice(0, 200), { ids });
    }
  }

  window.__xrayNext = nextId;
  return {
    url: location.href,
    title: document.title,
    pageHeight: Math.min(document.documentElement.scrollHeight, MAX_H),
    elements,
    signals,
    prices,
    visibleText,
  };
})()`;

/** Second look at timer candidates: a real countdown changes between reads. */
export const TIMER_RECHECK_SCRIPT = String.raw`(ids) => ids.map((id) => {
  const el = document.querySelector('[data-xray="' + id + '"]');
  return el ? (el.innerText || "").replace(/\s+/g, " ").trim() : null;
})`;

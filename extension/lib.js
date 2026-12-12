/* global chrome */
// Shared by the popup and the background worker. Everything here stays on
// this computer, in chrome.storage.local.

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- used by popup.js and background.js
var XR = (function () {
  const NAMES = {
    false_urgency: "False urgency",
    fake_social_proof: "Pressure from other shoppers",
    basket_sneaking: "Basket sneaking",
    confirm_shaming: "Confirm shaming",
    forced_action: "Forced action",
    subscription_trap: "Subscription trap",
    interface_interference: "Interface interference",
    bait_and_switch: "Bait and switch",
    drip_pricing: "Drip pricing",
    disguised_ads: "Disguised advertisement",
    nagging: "Nagging",
    trick_question: "Trick question",
    saas_billing: "SaaS billing",
    rogue_malware: "Scareware",
    misleading_claims: "False or misleading claim",
  };
  // Annexure 1 of India's 2023 Dark Patterns Guidelines: item number and Gazette name.
  const CCPA = {
    false_urgency: [1, "False Urgency"],
    fake_social_proof: [1, "False Urgency"],
    basket_sneaking: [2, "Basket Sneaking"],
    confirm_shaming: [3, "Confirm Shaming"],
    forced_action: [4, "Forced Action"],
    subscription_trap: [5, "Subscription Trap"],
    interface_interference: [6, "Interface Interference"],
    bait_and_switch: [7, "Bait and Switch"],
    drip_pricing: [8, "Drip Pricing"],
    disguised_ads: [9, "Disguised Advertisement"],
    nagging: [10, "Nagging"],
    trick_question: [11, "Trick Question"],
    saas_billing: [12, "SaaS Billing"],
    rogue_malware: [13, "Rogue Malwares"],
    misleading_claims: [0, "Misleading Advertisement"],
  };
  const TONE = { clean: "#1f8a5b", warn: "#b45309", bad: "#e0262b" };

  // Membership terms, for when the scanner can't be reached: [plain label, pattern if hidden, severity].
  const TERMS = {
    trial_converts: ["The free or ₹1 trial turns into a paid plan", "saas_billing"],
    auto_debit: ["Payments are taken automatically (auto-debit or mandate)", "saas_billing"],
    auto_renew: ["It renews automatically until you cancel", "subscription_trap"],
    lock_in: ["You are locked in for a minimum period", "subscription_trap"],
    cancel_fee: ["Cancelling costs a fee", "subscription_trap"],
    notice: ["You must cancel well before it renews", "subscription_trap"],
    cancel_channel: ["You can only cancel by phone, email or in writing", "subscription_trap"],
    no_refund: ["Fees are not refunded", "misleading_claims"],
    price_change: ["The price can be changed later", "misleading_claims"],
    benefits_change: ["Benefits can be changed or withdrawn", null],
  };
  const WHERE = {
    plain: ["Shown clearly", "#1f8a5b"],
    small: ["Small print", "#b45309"],
    hidden: ["Hidden", "#e0262b"],
    terms: ["Terms page only", "#e0262b"],
  };
  const MID_FLOW = /(cart|basket|bag|checkout|payment|billing|order|booking|review|confirm)/i;

  const get = async (k, d) => (await chrome.storage.local.get(k))[k] ?? d;
  const set = (k, v) => chrome.storage.local.set({ [k]: v });

  function hostOf(url) {
    try {
      return new URL(url).host.replace(/^www\./, "");
    } catch {
      return url;
    }
  }
  function pageKey(url) {
    try {
      const u = new URL(url);
      return u.host + u.pathname;
    } catch {
      return url;
    }
  }
  function isMidFlow(url, title) {
    try {
      return MID_FLOW.test(new URL(url).pathname) || MID_FLOW.test(title || "");
    } catch {
      return false;
    }
  }
  function money(n, cur) {
    const sym = { INR: "₹", USD: "$", EUR: "€", GBP: "£" }[cur] ?? (!cur ? "" : /^[A-Z]{3}$/.test(cur) ? cur + " " : cur.trim());
    return sym + Math.round(n).toLocaleString(cur === "INR" || cur === "₹" ? "en-IN" : "en-US");
  }
  function ago(ms) {
    const s = Math.max(1, Math.round(ms / 1000));
    if (s < 60) return `${s} seconds ago`;
    if (s < 3600) return `${Math.round(s / 60)} min ago`;
    if (s < 86400) return `${Math.round(s / 3600)} h ago`;
    const d = Math.round(s / 86400);
    return d === 1 ? "yesterday" : `${d} days ago`;
  }
  function clock(sec) {
    sec = Math.max(0, Math.round(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    const mm = String(m).padStart(2, "0"), ss = String(s).padStart(2, "0");
    return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  }
  /** "Deal ends in 09:56" -> 596 seconds. */
  function parseClock(text) {
    const m = /(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(text || "");
    if (!m) return null;
    return m[3] !== undefined ? +m[1] * 3600 + +m[2] * 60 + +m[3] : +m[1] * 60 + +m[2];
  }

  /**
   * Countdown memory. A real deadline keeps running down between visits; a
   * fake one starts again from the top whenever you come back.
   */
  async function checkTimers(url, texts) {
    const key = "timer:" + pageKey(url);
    const now = Date.now();
    const seen = texts.map(parseClock).filter((n) => n !== null);
    if (!seen.length) return [];
    const current = seen[0];
    const prev = await get(key, null);
    const alerts = [];
    if (prev) {
      const elapsed = (now - prev.at) / 1000;
      const expected = prev.seconds - elapsed;
      if (elapsed > 8 && current > expected + 6) {
        alerts.push({
          kind: "timer_reset",
          title: "This countdown starts over",
          body:
            expected > 0
              ? `It showed ${clock(prev.seconds)} ${ago(now - prev.at)}, so it should be at ${clock(expected)} by now. It says ${clock(current)}. The deadline is not real.`
              : `It showed ${clock(prev.seconds)} ${ago(now - prev.at)}, so it should have run out. It is counting down again from ${clock(current)}. The deadline is not real.`,
        });
        // Keep the first sighting so repeat visits keep proving the point.
        return alerts;
      }
    }
    await set(key, { seconds: current, at: now });
    return alerts;
  }

  /** Stock-claim memory: "Only 3 left" that never moves is not a stock count. */
  async function checkStock(url, texts) {
    const key = "stock:" + pageKey(url);
    const now = Date.now();
    const claims = texts.filter((t) => /\bonly\s+\d+\s+(left|remaining)|\b\d+\s+left in stock/i.test(t)).map((t) => t.replace(/\s+/g, " ").trim().slice(0, 80));
    if (!claims.length) return [];
    const prev = await get(key, null);
    const alerts = [];
    if (prev && claims.includes(prev.text) && now - prev.at > 10 * 60 * 1000) {
      alerts.push({
        kind: "stock_static",
        title: "The stock count never changes",
        body: `“${prev.text}” has said exactly the same thing since you first saw it ${ago(now - prev.at)}. A real stock count moves.`,
      });
    }
    if (!prev || !claims.includes(prev.text)) await set(key, { text: claims[0], at: now });
    return alerts;
  }

  /**
   * Price memory, per site: the price on the product page, kept for six hours,
   * compared with the total asked on a cart, checkout or payment page.
   */
  async function checkPrice(url, title, price) {
    if (!price) return null;
    const key = "price:" + hostOf(url);
    const now = Date.now();
    const prev = await get(key, null);
    const fresh = prev && now - prev.at < 6 * 3600 * 1000;
    const mid = isMidFlow(url, title);
    if (!mid && price.headline) {
      if (!fresh || prev.headline !== price.headline) await set(key, { headline: price.headline, currency: price.currency, at: now, title: (title || "").slice(0, 70), url });
      return null;
    }
    if (mid && price.total && fresh && price.total > prev.headline * 1.01) {
      return {
        advertised: prev.headline,
        payable: price.total,
        currency: price.currency || prev.currency,
        extra: price.total - prev.headline,
        pct: Math.round(((price.total - prev.headline) / prev.headline) * 100),
        seenOn: prev.title,
        seenAgo: ago(now - prev.at),
      };
    }
    return null;
  }

  /**
   * Discount memory, per product page: the price you saw each day, kept for 60 days.
   * Flags a "was ₹X" price that is higher than the lowest price you saw in the 30 days
   * before (the EU's rule for "was" prices), and a "sale" that never ends.
   */
  const DAY = 86400000;
  const dayOf = (t) => new Date(t).toISOString().slice(0, 10);
  const amount = (text) => {
    const m = /(\d[\d,]*(?:\.\d+)?)/.exec(text || "");
    return m ? parseFloat(m[1].replace(/,/g, "")) : null;
  };
  async function checkDiscount(url, title, prices, headline, currency, now = Date.now()) {
    if (!headline || isMidFlow(url, title)) return [];
    const struck = (prices || [])
      .filter((p) => p.struck)
      .map((p) => amount(p.text))
      .filter((n) => n && n > headline * 1.01 && n < headline * 5);
    const was = struck.length ? Math.min(...struck) : null;
    const key = "hist:" + pageKey(url);
    const hist = (await get(key, [])).filter((h) => now - h.at < 60 * DAY);
    const today = dayOf(now);
    const before = hist.filter((h) => h.d !== today && now - h.at <= 30 * DAY);
    const alerts = [];
    const short = (t) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    const first = hist[0];
    if (was && first && now - first.at >= 28 * DAY && hist.every((h) => h.w && Math.abs(h.p - headline) <= headline * 0.02)) {
      alerts.push({
        kind: "endless_sale",
        title: "This sale never ends",
        body: `You’ve seen the same “discount” from ${money(was, currency)} to ${money(headline, currency)} every time since ${short(first.at)}. If it’s always on sale, the sale price is the real price.`,
      });
    } else if (was && before.length) {
      const low = before.reduce((a, b) => (b.p < a.p ? b : a));
      if (low.p < was * 0.99) {
        const steady = before.every((h) => h.p <= headline * 1.01);
        alerts.push({
          kind: "fake_was",
          title: "The “was” price isn’t what it cost recently",
          body: steady
            ? `This page says it was ${money(was, currency)}, but every time you’ve looked since ${short(before[0].at)} it was ${money(Math.max(...before.map((h) => h.p)), currency)} or less. In the EU a “was” price has to be the lowest price of the last 30 days.`
            : `This page says it was ${money(was, currency)}, but you saw it for ${money(low.p, currency)} on ${short(low.at)}. In the EU a “was” price has to be the lowest price of the last 30 days.`,
        });
      }
    }
    const entry = { d: today, at: now, p: headline, w: was };
    const i = hist.findIndex((h) => h.d === today);
    if (i >= 0) hist[i] = { ...entry, p: Math.min(hist[i].p, headline), at: hist[i].at };
    else hist.push(entry);
    await set(key, hist.slice(-60));
    return alerts;
  }

  /** Free trial length and the recurring charge, from the page text. */
  function parseTrial(text) {
    const t = (text || "").replace(/\s+/g, " ");
    const d = /free\s+(?:for\s+)?(\d{1,3})[\s-]*days?|(\d{1,3})[\s-]*days?\s+(?:free\s+)?trial|trial[^.]{0,40}?(\d{1,3})\s*days?|after\s+(\d{1,3})\s*days/i.exec(t);
    const days = d ? +(d[1] || d[2] || d[3] || d[4]) : null;
    const a = /([₹$€£]\s?[\d,]+(?:\.\d+)?)\s*(?:\/|per|a|every)\s*(month|mo|year|yr|week|wk)\b/i.exec(t);
    if (!days && !a) return null;
    return { days: days ?? 30, charge: a ? `${a[1].replace(/\s/g, "")}/${a[2].startsWith("y") ? "year" : a[2].startsWith("w") ? "week" : "month"}` : null };
  }

  async function addReminder(r) {
    const list = await get("reminders", []);
    const id = "r" + Date.now().toString(36);
    const renewsAt = Date.now() + r.days * 86400000;
    const remindAt = Math.max(Date.now() + 60000, renewsAt - (r.days > 3 ? 2 : 0.5) * 86400000);
    const item = { id, host: r.host, url: r.url, name: r.name, charge: r.charge, renewsAt, remindAt, createdAt: Date.now() };
    list.unshift(item);
    await set("reminders", list.slice(0, 50));
    chrome.alarms.create("remind:" + id, { when: remindAt });
    return item;
  }
  async function removeReminder(id) {
    await set("reminders", (await get("reminders", [])).filter((r) => r.id !== id));
    chrome.alarms.clear("remind:" + id);
  }

  async function addHistory(h) {
    const list = (await get("history", [])).filter((x) => x.url !== h.url);
    list.unshift({ ...h, at: Date.now() });
    await set("history", list.slice(0, 60));
  }

  /**
   * Quick local count for the toolbar badge in watch mode. Nothing leaves the
   * browser: it only counts the detector's strongest signals.
   */
  const OPT_IN = /(insur|protect|warrant|donat|plan|member|subscri|premium|plus|add[- ]?on|offer|newsletter|marketing|promot|sms|whatsapp|e-?mail|partner|share|third)/i;
  function localCount(probe) {
    let n = 0;
    const kinds = new Set();
    for (const s of probe.signals) {
      if (s.kind === "prechecked" && !OPT_IN.test(s.text)) continue;
      if (["prechecked", "confirmshame", "fineprint", "cookie_no_reject", "cookie_imbalance", "trick_wording", "nag_modal", "urgency", "social_proof"].includes(s.kind)) {
        n++;
        kinds.add(s.kind);
      }
    }
    return { n, kinds: [...kinds] };
  }

  return { NAMES, CCPA, TONE, TERMS, WHERE, get, set, hostOf, pageKey, isMidFlow, money, ago, clock, parseClock, checkTimers, checkStock, checkPrice, checkDiscount, parseTrial, addReminder, removeReminder, addHistory, localCount };
})();

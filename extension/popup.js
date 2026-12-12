/* global chrome, XRAY_SERVER, XR */

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let tab = null;
let server = XRAY_SERVER;
let last = null; // the latest check of this tab
const done = []; // fixes applied while the popup is open
let trialSeen = null; // kept once found, so fixing the small print doesn't hide it

/* ---------- Functions that run inside the page ---------- */

function recheckTimers(ids) {
  return ids.map((id) => {
    const el = document.querySelector('[data-xray="' + id + '"]');
    return el ? (el.innerText || "").replace(/\s+/g, " ").trim() : null;
  });
}

function clearOverlay() {
  document.getElementById("xray-overlay")?.remove();
  document.getElementById("xray-panel")?.remove();
}

function focusBox(box) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: Math.max(0, box.y - innerHeight / 3), behavior: still ? "auto" : "smooth" });
  const ring = document.createElement("div");
  ring.style.cssText = `position:absolute;left:${box.x - 10}px;top:${box.y - 10}px;width:${box.w + 20}px;height:${box.h + 20}px;border:3px solid #ffe45c;border-radius:12px;box-shadow:0 0 0 3px #14213d;pointer-events:none;z-index:2147483647`;
  document.documentElement.appendChild(ring);
  const a = ring.animate([{ opacity: 0, transform: "scale(1.25)" }, { opacity: 1, transform: "scale(1)" }, { opacity: 1 }, { opacity: 0 }], { duration: 1800, easing: "ease-out" });
  a.onfinish = () => ring.remove();
}

function drawOverlay(findings, verdict, alerts, creep) {
  document.getElementById("xray-overlay")?.remove();
  document.getElementById("xray-panel")?.remove();
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const anim = (el, frames, opts) => (still ? null : el.animate(frames, { fill: "both", ...opts }));
  const doc = document.documentElement;
  const W = doc.scrollWidth, H = doc.scrollHeight;
  const layer = document.createElement("div");
  layer.id = "xray-overlay";
  layer.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none;z-index:2147483646;`;
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("width", W);
  svg.setAttribute("height", H);
  svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible";
  layer.appendChild(svg);
  doc.appendChild(layer);

  const pulse = (b) => {
    window.scrollTo({ top: Math.max(0, b.y - innerHeight / 3), behavior: still ? "auto" : "smooth" });
    const ring = document.createElement("div");
    ring.style.cssText = `position:absolute;left:${b.x - 10}px;top:${b.y - 10}px;width:${b.w + 20}px;height:${b.h + 20}px;border:3px solid #ffe45c;border-radius:12px;box-shadow:0 0 0 3px #14213d;`;
    layer.appendChild(ring);
    const a = ring.animate([{ opacity: 0, transform: "scale(1.25)" }, { opacity: 1, transform: "scale(1)" }, { opacity: 1 }, { opacity: 0 }], { duration: 1800 });
    a.onfinish = () => ring.remove();
  };

  const placed = [];
  const hits = (r) => placed.some((q) => r.x < q.x + q.w && q.x < r.x + r.w && r.y < q.y + q.h && q.y < r.y + r.h);
  let k = 0;
  findings.forEach((f, i) => {
    f.boxes.slice(0, 3).forEach((b) => {
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      // Full-screen overlays get only a badge; long banners get a rough bracket box, like a pen would.
      const huge = b.w * b.h > innerWidth * innerHeight * 0.45;
      const wide = !huge && (b.w > 520 || b.w / Math.max(b.h, 1) > 9);
      let rx = b.w / 2 + Math.min(Math.max(12, b.w * 0.08), 22), ry = b.h / 2 + Math.max(10, b.h * 0.25);
      let d = "";
      if (wide) {
        const j = () => (Math.random() - 0.5) * 6;
        const x0 = b.x - 6, y0 = b.y - 6, x1 = b.x + b.w + 6, y1 = b.y + b.h + 6;
        d = `M ${x0 + 14 + j()} ${y0 + j()} L ${x1 + j()} ${y0 + j()} L ${x1 + j()} ${y1 + j()} L ${x0 + j()} ${y1 + j()} L ${x0 + j()} ${y0 + 10 + j()} L ${x0 + 30 + j()} ${y0 - 3 + j()}`;
        rx = b.w / 2 + 6;
        ry = b.h / 2 + 6;
      } else if (!huge) {
        const start = Math.random() * Math.PI * 2;
        for (let s = 0; s <= 48; s++) {
          const a = start + (Math.PI * 2 + 0.45) * (s / 48);
          const w = 1 + (Math.random() - 0.5) * 0.035 + (s / 48) * 0.06;
          d += `${s ? "L" : "M"}${cx + Math.cos(a) * rx * w} ${cy + Math.sin(a) * ry * w} `;
        }
      }
      if (d) {
        const p = document.createElementNS(NS, "path");
        p.setAttribute("d", d);
        p.setAttribute("fill", "none");
        p.setAttribute("stroke", "#e0262b");
        p.setAttribute("stroke-width", "3");
        p.setAttribute("stroke-linecap", "round");
        p.setAttribute("stroke-linejoin", "round");
        svg.appendChild(p);
        const len = p.getTotalLength();
        p.style.strokeDasharray = String(len);
        anim(p, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 650, delay: 120 * k, easing: "cubic-bezier(.6,.05,.3,1)" });
      }

      const spots = (huge
        ? [{ x: b.x + 14, y: b.y + 14 }]
        : wide
          ? [{ x: b.x - 30, y: cy - 11 }, { x: b.x + 4, y: b.y - 30 }, { x: b.x + b.w + 10, y: cy - 11 }]
          : [{ x: cx - rx - 28, y: cy - 11 }, { x: cx + rx + 6, y: cy - 11 }, { x: b.x - 10, y: b.y - 30 }]
      ).map((sp) => ({ x: Math.min(Math.max(sp.x, 2), W - 26), y: Math.max(sp.y, 2) }));
      const spot = spots.find((sp) => !hits({ x: sp.x, y: sp.y, w: 24, h: 24 })) || spots[0];
      placed.push({ x: spot.x, y: spot.y, w: 24, h: 24 });
      const tag = document.createElement("div");
      tag.title = f.name + ": " + f.title;
      tag.style.cssText = `position:absolute;left:${spot.x}px;top:${spot.y}px;display:grid;place-items:center;min-width:22px;height:22px;border-radius:11px;background:#e0262b;color:#fff;font:700 12px system-ui,sans-serif;box-shadow:0 0 0 2px #fff;`;
      tag.textContent = String(i + 1);
      layer.appendChild(tag);
      anim(tag, [{ transform: "scale(0)" }, { transform: "scale(1)" }], { duration: 320, delay: 120 * k + 450, easing: "cubic-bezier(.2,1.7,.4,1)" });
      k++;
    });
  });

  const e = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const panel = document.createElement("div");
  panel.id = "xray-panel";
  panel.style.cssText =
    "position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#fff;color:#14213d;border:2px solid #14213d;box-shadow:5px 5px 0 #14213d;border-radius:10px;padding:12px 14px;font:14px/1.4 system-ui,sans-serif;width:310px;text-align:left";
  const pen = "font:700 17px 'Bradley Hand','Segoe Print','Comic Sans MS',cursive;color:#e0262b";
  const extra = [
    ...alerts.map((a) => `<div style="margin-top:8px;background:#14213d;color:#fff;border-radius:7px;padding:7px 9px;font-size:12.5px"><b style="display:block">${e(a.title)}</b>${e(a.body)}</div>`),
    creep
      ? `<div style="margin-top:8px;border-left:4px solid #e0262b;background:#fbe3e3;border-radius:0 7px 7px 0;padding:6px 9px;font-size:12.5px"><b>${e(creep.from)} became ${e(creep.to)}</b><br>${creep.pct}% more than the price you saw ${e(creep.ago)}.</div>`
      : "",
  ].join("");
  panel.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><span style="${pen}">DarkPattern X-Ray</span><button id="xray-min" title="Minimise" style="border:0;background:none;font:700 18px system-ui;color:#5e6d84;cursor:pointer;padding:0 4px">–</button></div>
    <div id="xray-body">
      <div style="margin:8px 0 4px;display:inline-block;transform:rotate(-4deg);border:3px solid ${verdict.color};color:${verdict.color};border-radius:7px;padding:2px"><div style="border:1.5px solid ${verdict.color};border-radius:4px;padding:1px 10px"><b style="font-size:21px">${e(verdict.label)}</b><br><span style="font-size:12px;font-weight:700">Score ${verdict.score} of 100</span></div></div>
      <div style="margin-top:6px">${findings.length ? `${findings.length} trick${findings.length === 1 ? "" : "s"} circled. Select one to jump to it.` : "Nothing manipulative on this page itself. Fees can still appear at checkout."}</div>
      ${extra}
      <ol style="list-style:none;margin:8px 0 0;padding:0;max-height:210px;overflow:auto">${findings
        .map(
          (f, i) =>
            `<li><button data-i="${i}" style="display:flex;gap:8px;align-items:flex-start;width:100%;text-align:left;border:0;border-top:1px solid #cfd8e3;background:none;padding:6px 2px;cursor:pointer;font:inherit;color:inherit"><span style="flex:none;display:grid;place-items:center;min-width:20px;height:20px;border-radius:10px;background:#e0262b;color:#fff;font:700 11px system-ui">${i + 1}</span><span><span style="color:#5e6d84;font-size:12px">${e(f.name)}</span><br><b style="font-weight:600">${e(f.title)}</b></span></button></li>`,
        )
        .join("")}</ol>
      <button id="xray-close" style="margin-top:8px;padding:6px 10px;border:1px solid #cfd8e3;border-radius:6px;background:#fff;font:600 13px system-ui;cursor:pointer;color:#14213d">Remove marks</button>
    </div>`;
  doc.appendChild(panel);
  anim(panel, [{ transform: "translateX(120%)" }, { transform: "translateX(0)" }], { duration: 450, easing: "cubic-bezier(.2,1.2,.4,1)" });
  panel.querySelectorAll("[data-i]").forEach((btn) => btn.addEventListener("click", () => pulse(findings[+btn.dataset.i].boxes[0])));
  panel.querySelector("#xray-close").addEventListener("click", () => {
    layer.remove();
    panel.remove();
  });
  panel.querySelector("#xray-min").addEventListener("click", () => {
    const body = panel.querySelector("#xray-body");
    const hide = body.style.display !== "none";
    body.style.display = hide ? "none" : "";
    panel.style.width = hide ? "auto" : "310px";
    panel.querySelector("#xray-min").textContent = hide ? "+" : "–";
  });
}

function fixPage(action, ids) {
  const tag = (el, text) => {
    const t = document.createElement("span");
    t.setAttribute("data-xray-ui", "1");
    t.textContent = text;
    t.style.cssText = "display:inline-block;margin:2px 0 2px 6px;padding:1px 7px;border-radius:4px;background:#1f8a5b;color:#fff;font:600 11px/1.6 system-ui,sans-serif;vertical-align:middle;text-decoration:none";
    el.insertAdjacentElement("afterend", t);
    t.animate?.([{ transform: "scale(.4)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 320, easing: "cubic-bezier(.2,1.6,.4,1)" });
  };
  let n = 0;
  for (const id of ids) {
    const el = document.querySelector('[data-xray="' + id + '"]');
    if (!el) continue;
    if (action === "untick") {
      const box = el.type === "checkbox";
      const on = () => (box ? el.checked : el.getAttribute("aria-checked") === "true");
      if (!on()) continue;
      el.click();
      if (on() && box) {
        el.checked = false;
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }
      if (!on()) {
        n++;
        tag((el.labels && el.labels[0]) || el, "Unticked by X-Ray");
      }
    } else if (action === "readable") {
      for (const x of [el, ...el.querySelectorAll("*")]) {
        x.style.setProperty("font-size", "15px", "important");
        x.style.setProperty("color", "#14213d", "important");
        x.style.setProperty("opacity", "1", "important");
        x.style.setProperty("line-height", "1.45", "important");
      }
      el.style.setProperty("background", "#ffe45c", "important");
      el.style.setProperty("padding", "6px 8px", "important");
      el.style.setProperty("border-radius", "4px", "important");
      n++;
    } else if (action === "quiet") {
      el.style.setProperty("opacity", ".45", "important");
      el.style.setProperty("filter", "grayscale(1)", "important");
      el.style.setProperty("text-decoration", "line-through", "important");
      tag(el, "X-Ray: can't be verified, ignore it");
      n++;
    } else if (action === "close") {
      el.style.setProperty("display", "none", "important");
      n++;
    }
  }
  if (action === "close") {
    const area = innerWidth * innerHeight;
    for (const x of document.body.querySelectorAll("div,section,aside,dialog")) {
      const s = getComputedStyle(x);
      if (s.position !== "fixed" || x.id === "xray-panel") continue;
      const r = x.getBoundingClientRect();
      if (r.width * r.height > area * 0.6 && (parseInt(s.zIndex, 10) || 0) >= 10) x.style.setProperty("display", "none", "important");
    }
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
  }
  return n;
}

/* ---------- Popup ---------- */

function toast(text) {
  const t = $("toast");
  t.textContent = text;
  t.classList.add("on");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove("on"), 2200);
}

function show(view) {
  document.querySelectorAll("nav [data-view]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.view === view)));
  document.querySelectorAll("main > section").forEach((s) => (s.hidden = s.id !== "view-" + view));
  const on = document.querySelector(`nav [data-view="${view}"]`);
  $("bar").style.left = on.offsetLeft + 8 + "px";
  $("bar").style.width = on.offsetWidth - 16 + "px";
  if (view === "reminders") renderReminders();
  if (view === "history") renderHistory();
}

const page = (html) => ($("page").innerHTML = html);

function scanning(step) {
  page(`<div class="scanning">
    <div class="sheet" aria-hidden="true"><i style="top:12px;width:40px;background:#14213d"></i><i style="top:26px;width:52px"></i><i style="top:36px;width:44px"></i><i style="top:52px;width:30px;background:#e0262b"></i><i style="top:66px;width:50px"></i><i style="top:76px;width:36px"></i><span class="beam"></span></div>
    <div><p class="step">${esc(step)}</p><p class="muted">Reading this page for pre-ticked extras, fake deadlines, hidden fees and guilt trips.</p></div>
  </div>`);
}

const LOCAL = {
  urgency: ["false_urgency", "Scarcity or deadline pressure"],
  social_proof: ["fake_social_proof", "Unverifiable “other shoppers” claim"],
  confirmshame: ["confirm_shaming", "Guilt-trip on the “no” option"],
  cookie_no_reject: ["interface_interference", "Cookie banner has no “Reject” button"],
  cookie_imbalance: ["interface_interference", "“Reject” is made smaller than “Accept”"],
  trick_wording: ["trick_question", "Confusing double-negative checkbox"],
  nag_modal: ["nagging", "Pop-up blocks the page"],
  ad_label: ["disguised_ads", "Ad label is tiny"],
};

/** Used when the scanner can't be reached: a rougher check from the page signals alone. */
function localVerdict(probe, terms) {
  const findings = [];
  for (const s of probe.signals) {
    let hit = LOCAL[s.kind];
    if (s.kind === "prechecked" && /(insur|protect|warrant|donat|plan|member|subscri|premium|plus|add[- ]?on)/i.test(s.text)) hit = ["basket_sneaking", "Paid extra is ticked for you"];
    else if (s.kind === "prechecked" && /(offer|newsletter|marketing|sms|whatsapp|e-?mail|partner|share)/i.test(s.text)) hit = ["interface_interference", "Marketing consent is pre-ticked"];
    else if (s.kind === "fineprint" && /(renew|month|year|auto|trial|charged|subscri)/i.test(s.text)) hit = ["subscription_trap", "Recurring charge hidden in small print"];
    if (hit) findings.push({ pattern: hit[0], title: hit[1], evidence: s.text, boxes: [s.box], elementId: s.id, signal: s.kind });
  }
  // Membership terms not shown plainly.
  const membership = terms?.membership ? { clauses: terms.clauses.map((c) => ({ ...c, label: XR.TERMS[c.kind]?.[0] })), termsPages: terms.termsPages } : null;
  const squash = (t) => (t || "").toLowerCase().replace(/[^a-z0-9₹]+/g, "");
  for (const c of membership?.clauses || []) {
    const pattern = XR.TERMS[c.kind]?.[1];
    const quote = squash(c.quote).slice(0, 40);
    if (quote.length >= 20 && findings.some((f) => squash(f.evidence).includes(quote))) continue;
    if (pattern && c.where !== "plain") findings.push({ pattern, title: `Hidden membership term: ${c.label.charAt(0).toLowerCase()}${c.label.slice(1)}`, evidence: c.quote, boxes: c.box ? [c.box] : [], signal: `terms_${c.kind}` });
  }
  const n = findings.length;
  const grade = n === 0 ? ["Fair dealing", "clean"] : n < 3 ? ["Pushy", "warn"] : n < 6 ? ["Manipulative", "bad"] : ["Predatory", "bad"];
  return { findings, score: Math.min(100, n * 14), grade: { label: grade[0], tone: grade[1] }, price: null, local: true, membership };
}

async function inPage(func, args = []) {
  const [r] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func, args });
  return r?.result;
}

async function run(note) {
  if (!tab) return;
  scanning("Reading the page…");
  try {
    await inPage(clearOverlay);
    const [{ result: probe }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["probe.js"] });
    if (!probe) throw new Error("This page can’t be read. Try reloading it.");

    // Membership terms: read in the tab, including the terms page it links to.
    let terms = null;
    try {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["terms.js"] });
      terms = await inPage(() => (self.__xrayTerms ? self.__xrayTerms() : null));
    } catch {
      terms = null;
    }

    scanning("Checking which timers are live…");
    const timerSignals = probe.signals.filter((s) => s.kind === "timer_candidate").slice(0, 20);
    let ticking = [];
    if (timerSignals.length) {
      await wait(1500);
      const again = await inPage(recheckTimers, [timerSignals.map((s) => s.id)]);
      ticking = timerSignals.filter((s, k) => again[k] && again[k] !== s.text).map((s) => s.id);
    }
    const liveTimers = timerSignals.filter((s) => ticking.includes(s.id)).map((s) => s.text);
    const alerts = [...(await XR.checkTimers(tab.url, liveTimers)), ...(await XR.checkStock(tab.url, probe.signals.filter((s) => s.kind === "urgency").map((s) => s.text)))];

    scanning("Marking it up…");
    let data;
    try {
      const res = await fetch(`${server}/api/inspect`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ probe, ticking, terms }) });
      if (!res.ok) throw new Error(String(res.status));
      data = await res.json();
    } catch {
      data = localVerdict(probe, terms);
    }
    const findings = data.findings.map((f) => ({ ...f, name: XR.NAMES[f.pattern] || f.pattern }));
    const verdict = { label: data.grade.label, tone: data.grade.tone, score: data.score, color: XR.TONE[data.grade.tone] };
    const creep = await XR.checkPrice(tab.url, probe.title, data.price);
    if (data.price?.headline) alerts.push(...(await XR.checkDiscount(tab.url, probe.title, probe.prices, data.price.headline, data.price.currency)));
    await inPage(drawOverlay, [
      findings,
      verdict,
      alerts,
      creep ? { from: XR.money(creep.advertised, creep.currency), to: XR.money(creep.payable, creep.currency), pct: creep.pct, ago: creep.seenAgo } : null,
    ]);

    last = { probe, findings, verdict, alerts, creep, price: data.price, local: !!data.local, siteScan: data.siteScan || null, membership: data.membership || null };
    await XR.addHistory({ url: tab.url, host: XR.hostOf(tab.url), title: probe.title, label: verdict.label, tone: verdict.tone, score: verdict.score, count: findings.length + alerts.length });
    render(note);
  } catch (e) {
    page(`<div class="err">${esc(e.message || e)}</div><div class="tools"><button class="primary" id="again">Try again</button></div>`);
    $("again").onclick = () => run();
  }
}

function fixesFor(findings) {
  const ids = (pred) => [...new Set(findings.filter(pred).map((f) => f.elementId).filter((n) => n != null))];
  const list = [];
  // A double-negative box is left alone: with wording like that, unticking can mean agreeing.
  const tricky = new Set(ids((f) => f.signal === "trick_wording"));
  const untick = ids((f) => f.signal === "prechecked" && (f.pattern === "basket_sneaking" || f.pattern === "interface_interference")).filter((id) => !tricky.has(id));
  if (untick.length)
    list.push({
      action: "untick",
      ids: untick,
      icon: "✓",
      title: `Untick ${untick.length} box${untick.length === 1 ? "" : "es"} you didn’t choose`,
      sub: `Paid extras and marketing consent, switched off for you.${tricky.size ? " The double-negative box is left for you to read: its wording makes it unclear which way is safe." : ""}`,
    });
  const fine = ids((f) => f.signal === "fineprint");
  if (fine.length) list.push({ action: "readable", ids: fine, icon: "Aa", title: "Make the small print readable", sub: "Enlarges grey, tiny terms and highlights them." });
  const quiet = ids((f) => ["urgency", "social_proof", "timer_candidate"].includes(f.signal));
  if (quiet.length) list.push({ action: "quiet", ids: quiet, icon: "⏸", title: "Quiet the pressure", sub: `Greys out ${quiet.length} countdown${quiet.length === 1 ? "" : "s"} and “others are buying” claim${quiet.length === 1 ? "" : "s"}.` });
  const close = ids((f) => f.signal === "nag_modal");
  if (close.length) list.push({ action: "close", ids: close, icon: "×", title: "Close the pop-up", sub: "Removes the overlay without clicking its guilt-trip button." });
  return list;
}

function trialOffer() {
  return (trialSeen = trialSeen || findTrial());
}

function findTrial() {
  if (!last) return null;
  const subs = last.findings.filter((f) => f.pattern === "subscription_trap" || (f.signal === "prechecked" && /(trial|free for|member|plus|premium|prime|pass)/i.test(f.evidence)));
  if (!subs.length) return null;
  const texts = [...last.probe.signals.filter((s) => s.kind === "prechecked" || s.kind === "fineprint").map((s) => s.text), ...subs.map((f) => f.evidence)].join(". ");
  const trial = XR.parseTrial(texts);
  if (!trial) return null;
  const m = /(?:[Aa]ctivate|[Jj]oin|[Ss]tart|[Tt]ry|[Gg]et)\s+([A-Z][\w+&' ]{2,28}?)(?=\s*(?::|free|for|trial|today|now|!|\.|$))/.exec(texts);
  return { ...trial, name: m ? m[1].trim() : `${XR.hostOf(tab.url)} subscription` };
}

function render(note) {
  const { findings, verdict, alerts, creep, local, siteScan, membership } = last;
  const fixes = fixesFor(findings).filter((f) => !done.some((d) => d.action === f.action));
  const trial = trialOffer();
  let html = "";
  if (note) html += `<div class="card ok"><b>${esc(note.title)}</b><span class="muted">${esc(note.body)}</span></div>`;
  html += `<div class="verdict"><div class="stamp" style="color:${verdict.color}"><div><b>${esc(verdict.label)}</b><span>Score ${verdict.score} of 100</span></div></div>
    <p>${findings.length ? `<strong>${findings.length} trick${findings.length === 1 ? "" : "s"}</strong> circled on the page.` : "Nothing manipulative on this page itself."}${local ? " Quick check: the scanner couldn’t be reached." : ""}</p></div>`;

  // This page can look clean while the checkout behind it adds fees: show what the agent found further along.
  if (siteScan) {
    const when = new Date(siteScan.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short" });
    const cost = siteScan.trueCost ? ` ${XR.money(siteScan.trueCost.advertised, siteScan.trueCost.currency)} became ${XR.money(siteScan.trueCost.payable, siteScan.trueCost.currency)} by the cart.` : "";
    const found = siteScan.findingCount ? `${siteScan.findingCount} finding${siteScan.findingCount === 1 ? "" : "s"}.` : "Nothing manipulative found.";
    html += `<div class="card ${siteScan.score > 0 ? "money" : "ok"}"><span class="muted">Full checkout scan of ${siteScan.samePage ? "this product" : "this site"}, ${esc(when)}</span>
      <b>${esc(siteScan.grade.label)}, ${siteScan.score} of 100.</b> <span class="muted">${esc(found + cost)}</span>
      <div style="margin-top:6px"><a href="#" id="sitescan">Open the report</a></div></div>`;
  }

  for (const a of alerts) html += `<div class="card alert"><b>${esc(a.title)}</b><span class="muted">${esc(a.body)}</span></div>`;
  if (creep) {
    html += `<div class="card money"><span class="muted">Shown on an earlier page ${esc(creep.seenAgo)}</span>
      <div class="big"><s>${XR.money(creep.advertised, creep.currency)}</s> is now <em>${XR.money(creep.payable, creep.currency)}</em></div>
      <span class="muted">${XR.money(creep.extra, creep.currency)} more, ${creep.pct}% above what you were first shown.</span></div>`;
  }

  if (fixes.length || done.length) {
    html += `<h3>Fix this page</h3><div class="fixes">`;
    done.forEach((d) => (html += `<div class="fix done"><span class="ic">✓</span><span><b>${esc(d.title)}</b><small>${esc(d.result)}</small></span></div>`));
    fixes.forEach((f, i) => (html += `<button class="fix" data-fix="${i}" style="animation-delay:${i * 50}ms"><span class="ic">${f.icon}</span><span><b>${esc(f.title)}</b><small>${esc(f.sub)}</small></span></button>`));
    html += `</div>`;
  }

  if (trial) {
    html += `<h3>Free trial on this page</h3><div class="card"><b>${esc(trial.name)}</b><span class="muted">Turns paid after ${trial.days} days${trial.charge ? `, at ${esc(trial.charge)}` : ""}. Want a reminder two days before?</span>
      <div style="margin-top:8px"><button class="quiet" id="remind">Remind me before it renews</button></div></div>`;
  }

  if (membership?.clauses.length) {
    const order = Object.keys(XR.TERMS);
    const clauses = [...membership.clauses].sort((a, b) => (a.where === "plain") - (b.where === "plain") || order.indexOf(a.kind) - order.indexOf(b.kind));
    const unclear = clauses.filter((c) => c.where !== "plain").length;
    html += `<h3>What joining commits you to</h3>`;
    if (!clauses.length) html += `<p class="muted">This page offers a membership, but no binding terms were found on it${membership.termsPages.length ? " or its terms page" : ""}.</p>`;
    else {
      html += `<p class="muted" style="margin:0 0 6px">${unclear ? `${unclear} of ${clauses.length} terms aren’t shown plainly before you pay.` : clauses.length === 1 ? "The one term found is shown plainly." : `All ${clauses.length} terms are shown plainly.`}${membership.termsPages.length ? " Includes the linked terms page." : ""}</p><ul class="terms">`;
      clauses.forEach((c, i) => {
        const [label, color] = XR.WHERE[c.where] || XR.WHERE.plain;
        const link = c.box ? `<button class="link" data-term="${i}">Show me</button>` : c.url ? `<a href="#" data-url="${esc(c.url)}">Open the terms page</a>` : "";
        html += `<li><span class="badge" style="color:${color}">${label}</span><div><b>${esc(c.label || XR.TERMS[c.kind]?.[0] || c.kind)}</b><q>${esc(c.quote)}</q>${link}</div></li>`;
      });
      html += `</ul>`;
    }
    last.termsShown = clauses;
  }

  if (findings.length) {
    html += `<h3>What was found</h3><ol>${findings
      .map((f, i) => `<li><button class="finding" data-i="${i}" style="animation-delay:${Math.min(i, 12) * 35}ms"><span class="n">${i + 1}</span><span><span class="kind">${esc(f.name)}</span><span class="title">${esc(f.title)}</span></span><span class="go">Show me</span></button></li>`)
      .join("")}</ol>`;
  } else {
    if (!siteScan) html += `<p class="muted">This checks only the page you're on. Fees and price changes often appear later in checkout: run the full agent scan to follow it to the payment page.</p>`;
  }

  html += `<div class="tools">
      <button class="quiet" id="evidence" title="Downloads a screenshot with the marks and a text record of what was found">Save evidence</button>
      <button class="quiet" id="copy">Copy summary</button>
      ${findings.length ? `<button class="quiet" id="nch" title="Opens WhatsApp with a short complaint to India’s National Consumer Helpline (8800001915). You check it and press send.">Complain on WhatsApp</button>` : ""}
      <button class="primary" id="full">Follow the checkout with the agent</button>
    </div>`;
  page(html);

  document.querySelectorAll("[data-fix]").forEach((b) => (b.onclick = () => applyFix(fixes[+b.dataset.fix], b)));
  document.querySelectorAll(".finding").forEach((b) => {
    const box = findings[+b.dataset.i].boxes[0];
    if (box) b.onclick = () => inPage(focusBox, [box]);
    else b.querySelector(".go")?.remove();
  });
  document.querySelectorAll("[data-term]").forEach((b) => (b.onclick = () => inPage(focusBox, [last.termsShown[+b.dataset.term].box])));
  document.querySelectorAll("[data-url]").forEach((a) => (a.onclick = (e) => (e.preventDefault(), chrome.tabs.create({ url: a.dataset.url }))));
  if (trial)
    $("remind").onclick = async () => {
      const r = await XR.addReminder({ host: XR.hostOf(tab.url), url: tab.url, name: trial.name, charge: trial.charge, days: trial.days });
      $("remind").disabled = true;
      $("remind").textContent = `Reminder set for ${new Date(r.remindAt).toLocaleDateString(undefined, { day: "numeric", month: "short" })}`;
      updateCount();
    };
  if ($("sitescan")) $("sitescan").onclick = (e) => (e.preventDefault(), chrome.tabs.create({ url: `${server}/r/${siteScan.id}` }));
  $("evidence").onclick = saveEvidence;
  $("copy").onclick = async () => {
    await navigator.clipboard.writeText(summary());
    toast("Summary copied");
  };
  $("full").onclick = () => chrome.tabs.create({ url: `${server}/?scan=${encodeURIComponent(tab.url)}` });
  if ($("nch")) $("nch").onclick = () => chrome.tabs.create({ url: "https://wa.me/918800001915?text=" + encodeURIComponent(complaintText()) });
}

async function applyFix(fix, btn) {
  btn.disabled = true;
  const before = last.price?.total;
  const n = await inPage(fixPage, [fix.action, fix.ids]);
  const words = { untick: `Unticked ${n}.`, readable: "The terms are readable now.", quiet: `Greyed out ${n}.`, close: "Pop-up closed." };
  done.push({ action: fix.action, title: fix.title, result: words[fix.action] });
  await wait(700);
  await run();
  const after = last?.price?.total;
  if (fix.action === "untick" && before && after && after < before) {
    const cur = last.price.currency;
    done[done.length - 1].result = `Unticked ${n}. The total went from ${XR.money(before, cur)} to ${XR.money(after, cur)}.`;
    render({ title: `You just saved ${XR.money(before - after, cur)}`, body: "Those extras were added to your order without asking." });
  }
}

function summary(full) {
  const { findings, verdict, alerts, creep } = last;
  const lines = [
    `DarkPattern X-Ray: ${verdict.label} (manipulation score ${verdict.score} of 100)`,
    tab.url,
    `Checked ${new Date().toLocaleString()}`,
    "",
    ...alerts.map((a) => `! ${a.title}. ${a.body}`),
    ...(creep ? [`! The price you saw (${XR.money(creep.advertised, creep.currency)}) became ${XR.money(creep.payable, creep.currency)}, ${creep.pct}% more.`] : []),
    ...findings.map((f, i) => `${i + 1}. ${f.name}: ${f.title}${full ? `\n   Evidence: “${f.evidence}”` : ""}`),
    ...(full && last.membership?.clauses.length
      ? ["", "Membership terms:", ...last.membership.clauses.map((c) => `- ${c.label || XR.TERMS[c.kind]?.[0]} [${(XR.WHERE[c.where] || XR.WHERE.plain)[0]}]: “${c.quote}”`)]
      : []),
  ];
  return lines.join("\n");
}

/** Short complaint for the National Consumer Helpline's WhatsApp line. */
function complaintText() {
  const { findings, creep } = last;
  const names = [...new Set(findings.map((f) => (XR.CCPA[f.pattern] ? `${XR.CCPA[f.pattern][1]} (${XR.CCPA[f.pattern][0] ? `item ${XR.CCPA[f.pattern][0]}` : "s.2(28), Consumer Protection Act"})` : f.name)))];
  return [
    `Complaint: dark patterns on ${XR.hostOf(tab.url)} (checked ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}).`,
    creep ? `Shown ${XR.money(creep.advertised, creep.currency)} earlier, ${XR.money(creep.payable, creep.currency)} at checkout (+${creep.pct}%).` : "",
    `Found: ${names.slice(0, 6).join(", ")}, as listed in the CCPA Guidelines for Prevention and Regulation of Dark Patterns, 2023.`,
    `Page: ${tab.url.slice(0, 200)}`,
    "Please register my complaint.",
  ]
    .filter(Boolean)
    .join("\n");
}

async function saveEvidence() {
  const btn = $("evidence");
  btn.disabled = true;
  try {
    const shot = await chrome.tabs.captureVisibleTab(tab.windowId, { format: "png" });
    const when = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
    const base = `DarkPattern X-Ray/${XR.hostOf(tab.url).replace(/[^\w.-]/g, "_")}-${when}`;
    await chrome.downloads.download({ url: shot, filename: base + ".png" });
    await chrome.downloads.download({ url: "data:text/plain;charset=utf-8," + encodeURIComponent(summary(true)), filename: base + ".txt" });
    toast("Screenshot and record saved to Downloads");
  } catch (e) {
    toast("Couldn’t save: " + (e.message || e));
  } finally {
    btn.disabled = false;
  }
}

/* ---------- Reminders, history, settings ---------- */

const day = (t) => new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

async function updateCount() {
  const n = (await XR.get("reminders", [])).length;
  $("rcount").hidden = !n;
  $("rcount").textContent = n;
}

async function renderReminders() {
  const list = await XR.get("reminders", []);
  if (!list.length) {
    $("reminders").innerHTML = `<div class="empty"><span class="pen">no trials to watch</span>When a page slips in a free trial that turns into a paid plan, X-Ray offers to remind you two days before it renews.</div>
      <div style="text-align:center"><button class="link" id="test">Send a test notification</button></div>`;
  } else {
    $("reminders").innerHTML =
      list
        .map((r) => {
          const left = Math.max(0, Math.ceil((r.renewsAt - Date.now()) / 86400000));
          return `<div class="row"><div class="grow"><b>${esc(r.name)}</b><span class="muted">${esc(r.host)}${r.charge ? `, ${esc(r.charge)}` : ""}. Renews ${day(r.renewsAt)} (in ${left} day${left === 1 ? "" : "s"}). Reminder ${day(r.remindAt)}.</span></div><button class="x" data-del="${r.id}" aria-label="Delete reminder">×</button></div>`;
        })
        .join("") + `<div style="margin-top:10px"><button class="link" id="test">Send a test notification</button></div>`;
    document.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => (await XR.removeReminder(b.dataset.del), renderReminders(), updateCount())));
  }
  $("test").onclick = async () => {
    const r = (await XR.get("reminders", []))[0];
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icon128.png",
      title: r ? `${r.name} renews in 2 days` : "Your free trial renews in 2 days",
      message: r ? `On ${r.host}${r.charge ? `, at ${r.charge}` : ""}. Cancel now if you don't want to keep paying.` : "This is what a DarkPattern X-Ray reminder looks like.",
    });
  };
}

async function renderHistory() {
  const list = await XR.get("history", []);
  if (!list.length) {
    $("history").innerHTML = `<div class="empty"><span class="pen">nothing checked yet</span>Every page you X-Ray is listed here, on this computer only.</div>`;
    return;
  }
  $("history").innerHTML =
    list
      .map(
        (h, i) =>
          `<div class="row" style="animation-delay:${Math.min(i, 10) * 30}ms"><div class="grow"><b><button class="link" data-open="${i}" style="text-decoration:none">${esc(h.host)}</button></b><span class="muted">${h.count} trick${h.count === 1 ? "" : "s"}, ${XR.ago(Date.now() - h.at)}</span></div><span class="chip" style="color:${XR.TONE[h.tone]}">${esc(h.label)}</span></div>`,
      )
      .join("") + `<div style="margin-top:10px"><button class="link" id="clear">Clear history</button></div>`;
  document.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => chrome.tabs.create({ url: list[+b.dataset.open].url })));
  $("clear").onclick = async () => (await XR.set("history", []), renderHistory());
}

async function initSettings() {
  const watch = await XR.get("watch", false);
  const has = await chrome.permissions.contains({ origins: ["<all_urls>"] });
  $("watch").setAttribute("aria-checked", String(watch && has));
  $("notify").setAttribute("aria-checked", String(await XR.get("notifyAlerts", true)));
  $("watch").onclick = async () => {
    const on = $("watch").getAttribute("aria-checked") !== "true";
    if (on && !(await chrome.permissions.request({ origins: ["<all_urls>"] }))) return toast("Watch mode needs permission to read pages");
    await XR.set("watch", on);
    $("watch").setAttribute("aria-checked", String(on));
    toast(on ? "Watching every page you open" : "Watch mode off");
  };
  $("notify").onclick = async () => {
    const on = $("notify").getAttribute("aria-checked") !== "true";
    await XR.set("notifyAlerts", on);
    $("notify").setAttribute("aria-checked", String(on));
  };
  $("server").value = server;
  $("server").onchange = async (e) => {
    server = e.target.value.trim().replace(/\/+$/, "");
    await XR.set("server", server);
    toast("Scanner address saved");
  };
  $("shortcuts").onclick = () => chrome.tabs.create({ url: "chrome://extensions/shortcuts" });
}

async function init() {
  server = (await XR.get("server", "")) || XRAY_SERVER;
  document.querySelectorAll("nav [data-view]").forEach((b) => (b.onclick = () => show(b.dataset.view)));
  show("page");
  initSettings();
  updateCount();
  // ?tab=<id> opens the popup for a given tab (used when testing the popup in a normal tab).
  const forced = new URLSearchParams(location.search).get("tab");
  [tab] = forced ? [await chrome.tabs.get(+forced)] : await chrome.tabs.query({ active: true, currentWindow: true });
  const ok = tab && /^https?:/.test(tab.url || "");
  $("host").textContent = ok ? XR.hostOf(tab.url) : "";
  if (!ok) {
    page(`<div class="empty"><span class="pen">open a website first</span>X-Ray works on shopping, travel and subscription pages. Open one and click the icon, or press Alt+Shift+X.</div>`);
    return;
  }
  chrome.action.setBadgeText({ tabId: tab.id, text: "" });
  run();
}

init();

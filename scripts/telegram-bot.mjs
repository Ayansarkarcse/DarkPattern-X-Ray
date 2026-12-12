// DarkPattern X-Ray on Telegram: send the bot a shopping link, get the verdict back.
//
// Usage: TELEGRAM_BOT_TOKEN=123:abc XRAY_SERVER=http://localhost:3000 npm run bot
//   XRAY_PUBLIC_URL  the address people can open reports at (defaults to XRAY_SERVER)
//   XRAY_BOT_AI=off  rule checks only, to save Gemini quota
//
import { networkInterfaces } from "node:os";

// Get a token from @BotFather on Telegram. The bot uses long polling, so it needs no public address.
const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const API = (process.env.TELEGRAM_API || "https://api.telegram.org").replace(/\/$/, "");
const SERVER = (process.env.XRAY_SERVER || `http://localhost:${process.env.PORT || 3000}`).replace(/\/$/, "");
// Report links must open on the phone that receives them. Without XRAY_PUBLIC_URL, a local server is
// linked by this machine's Wi-Fi address, so phones on the same network can open it.
const lanAddress = () =>
  Object.values(networkInterfaces())
    .flat()
    .find((a) => a && a.family === "IPv4" && !a.internal)?.address;
const PUBLIC = (process.env.XRAY_PUBLIC_URL || SERVER.replace(/\/\/(localhost|127\.0\.0\.1)(?=[:/]|$)/, `//${lanAddress() || "$1"}`)).replace(/\/$/, "");
const AI = process.env.XRAY_BOT_AI !== "off";
const PER_HOUR = Number(process.env.XRAY_BOT_PER_HOUR || 6);
if (!TOKEN) {
  console.error("Set TELEGRAM_BOT_TOKEN (from @BotFather).");
  process.exit(1);
}

const call = async (method, body) => {
  const res = await fetch(`${API}/bot${TOKEN}/${method}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!data.ok) throw new Error(`${method}: ${data.description || res.status}`);
  return data.result;
};
const say = (chat_id, text, extra = {}) => call("sendMessage", { chat_id, text, parse_mode: "HTML", disable_web_page_preview: true, ...extra }).catch((e) => console.error(e.message));
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const HELP = [
  "<b>DarkPattern X-Ray</b>",
  "Send me a link to a shopping, travel or subscription page. I’ll shop it like a customer (never paying) and tell you what tricks it plays: fake timers, sneaked-in extras, hidden fees and more.",
  "",
  "/membership &lt;link&gt; reads what joining a membership commits you to: auto-renewal, auto-debit, refunds, lock-ins.",
  "/cancel &lt;link&gt; checks how hard it is to cancel a membership instead.",
  "",
  "Findings are evidence to look at, not a legal ruling. Complaints: National Consumer Helpline 1915.",
].join("\n");

const busy = new Set();
const recent = new Map();

async function scan(url, mode) {
  const res = await fetch(`${SERVER}/api/scan`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url, ai: AI, mode }) });
  if (!res.ok) return { error: (await res.json().catch(() => ({}))).error || `The scanner returned ${res.status}.` };
  const findings = [];
  let report = null;
  let error = null;
  let buf = "";
  const dec = new TextDecoder();
  for await (const chunk of res.body) {
    buf += dec.decode(chunk, { stream: true });
    let nl;
    while ((nl = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      const ev = JSON.parse(line);
      if (ev.type === "finding") findings.push(ev.finding);
      else if (ev.type === "done") report = ev.report;
      else if (ev.type === "error") error = ev.message;
    }
  }
  return { report, findings, error };
}

function reply({ report, findings }) {
  const money = (n, c) => `${c}${Math.round(n).toLocaleString("en-IN")}`;
  const lines = [`<b>${esc(report.grade.label)}</b>: manipulation score ${report.score}/100`];
  const t = report.trueCost;
  if (t) lines.push(`Shown ${money(t.advertised, t.currency)}, asked to pay ${money(t.payable, t.currency)} (+${Math.round(((t.payable - t.advertised) / t.advertised) * 100)}%).`);
  const hidden = (report.membership?.clauses ?? []).filter((c) => c.where !== "plain");
  if (report.membership) {
    const n = report.membership.clauses.length;
    lines.push(n ? `Membership terms: ${n} found, ${hidden.length} not shown plainly before payment.` : "Membership offered, but no binding terms were found.");
    for (const c of hidden.slice(0, 4)) lines.push(`• ${esc(c.label)} (${c.where === "terms" ? "only on the terms page" : c.where === "hidden" ? "hidden in a collapsed section" : "small print"})`);
  }
  if (report.cancel) lines.push(report.cancel.reached ? `Cancelling took ${report.cancel.clicks} clicks (a fair exit takes 1–2).` : `Couldn’t find a way to cancel after ${report.cancel.clicks} clicks.`);
  const seen = [...new Map(findings.map((f) => [f.pattern, f])).values()].sort((a, b) => b.severity - a.severity).slice(0, 5);
  if (seen.length) {
    lines.push("", "What it found:");
    for (const f of seen) lines.push(`• ${esc(f.title)}`);
    if (findings.length > seen.length) lines.push(`…and ${findings.length - seen.length} more.`);
  } else lines.push("", "No tricks found on the pages checked.");
  if (report.id) lines.push("", `Evidence with screenshots: ${PUBLIC}/r/${report.id}`);
  if (seen.length) lines.push("Complain free: call 1915 or WhatsApp 8800001915 (National Consumer Helpline).");
  return lines.join("\n");
}

async function handle(msg) {
  const chat = msg.chat.id;
  const text = (msg.text || msg.caption || "").trim();
  if (!text || /^\/(start|help)\b/.test(text)) return say(chat, HELP);
  const link = /(https?:\/\/[^\s<>]+|(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+\/?[^\s<>]*)/i.exec(text)?.[1];
  if (!link) return say(chat, "Send me a link to a product, checkout or membership page.");
  const mode = /^\/cancel\b/.test(text) ? "cancel" : /^\/membership\b/.test(text) ? "membership" : "checkout";
  if (busy.has(chat)) return say(chat, "Still working on your last link. I’ll reply when it’s done.");
  const times = (recent.get(chat) || []).filter((t) => Date.now() - t < 3600_000);
  if (times.length >= PER_HOUR) return say(chat, `That’s ${PER_HOUR} checks this hour, the limit for now. Try again a little later.`);
  recent.set(chat, [...times, Date.now()]);
  busy.add(chat);
  try {
    await say(chat, `Checking ${esc(link)}… ${mode === "cancel" ? "trying to cancel" : mode === "membership" ? "joining up to the payment page and reading the terms" : "shopping it like a customer, without paying"}. This takes about a minute.`, { reply_parameters: { message_id: msg.message_id, allow_sending_without_reply: true } });
    call("sendChatAction", { chat_id: chat, action: "typing" }).catch(() => {});
    const r = await scan(link, mode);
    await say(chat, r.report ? reply(r) : `Couldn’t check that page: ${esc(r.error || "the scan didn’t finish")}`, { reply_parameters: { message_id: msg.message_id, allow_sending_without_reply: true } });
  } catch (e) {
    console.error(e);
    await say(chat, "Something went wrong while checking that link. Try again in a minute.");
  } finally {
    busy.delete(chat);
  }
}

console.log(`Bot running. Scans go to ${SERVER}${AI ? " (with Gemini)" : " (rules only)"}. Report links: ${PUBLIC}/r/…`);
let offset = 0;
let stop = false;
process.on("SIGINT", () => (stop = true));
process.on("SIGTERM", () => (stop = true));
while (!stop) {
  try {
    const updates = await call("getUpdates", { offset, timeout: 25, allowed_updates: ["message"] });
    for (const u of updates) {
      offset = u.update_id + 1;
      if (u.message) void handle(u.message);
    }
  } catch (e) {
    console.error(e.message);
    await new Promise((r) => setTimeout(r, 3000));
  }
}

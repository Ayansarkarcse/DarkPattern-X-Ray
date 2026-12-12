// Scans a list of sites one after another and saves the result as the India Dark Pattern Index.
//
// Usage: npm run batch -- scripts/india-sites.txt [--ai]
//
// Each line of the file is "Sector, https://site/start-page". Lines starting with # are ignored.
// Be a polite visitor: the script obeys robots.txt, scans one site at a time, waits between
// sites, never logs in and never pays. Results are observations on the day, not legal findings.
import fs from "node:fs";

const server = process.env.XRAY_SERVER || `http://localhost:${process.env.PORT || 3000}`;
const file = process.argv.slice(2).find((a) => !a.startsWith("--"));
const ai = process.argv.includes("--ai");
const PAUSE_MS = Number(process.env.XRAY_BATCH_PAUSE_MS || 5000);
const UA = "DarkPatternXRay";
if (!file) {
  console.error("Usage: npm run batch -- <sites file> [--ai]");
  process.exit(1);
}
const lines = fs
  .readFileSync(file, "utf8")
  .split("\n")
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith("#"));
const list = lines.map((l) => {
  const i = l.indexOf(",");
  return i > 0 ? { sector: l.slice(0, i).trim(), url: l.slice(i + 1).trim() } : { sector: "Other", url: l };
});

/** Minimal robots.txt check: the rules for our user agent, or for every agent. */
async function robotsAllows(url) {
  try {
    const u = new URL(url);
    if (["localhost", "127.0.0.1"].includes(u.hostname)) return true;
    const res = await fetch(`${u.origin}/robots.txt`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return true;
    const groups = [];
    let cur = null;
    for (const raw of (await res.text()).split("\n")) {
      const line = raw.replace(/#.*/, "").trim();
      const m = /^([\w-]+)\s*:\s*(.*)$/.exec(line);
      if (!m) continue;
      const [key, value] = [m[1].toLowerCase(), m[2].trim()];
      if (key === "user-agent") {
        if (!cur || cur.rules.length) groups.push((cur = { agents: [], rules: [] }));
        cur.agents.push(value.toLowerCase());
      } else if (cur && (key === "disallow" || key === "allow")) cur.rules.push({ allow: key === "allow", path: value });
    }
    const group = groups.find((g) => g.agents.includes(UA.toLowerCase())) || groups.find((g) => g.agents.includes("*"));
    if (!group) return true;
    const path = u.pathname + u.search;
    let best = null;
    for (const r of group.rules) if (r.path && path.startsWith(r.path.replace(/\*$/, "")) && (!best || r.path.length > best.path.length)) best = r;
    return !best || best.allow;
  } catch {
    return true;
  }
}

// Same rule as depthOf() in src/lib/india.ts: only cart and checkout visits are deep enough to judge a site.
function depthOf(pages) {
  const seen = (re) => pages.some((p) => (re.test(p.url) || re.test(p.title || "")) && Boolean(p.price?.total));
  if (seen(/checkout|payment|\/pay\b|shipping|delivery-?address|review-?order/i)) return "checkout";
  if (seen(/\/(cart|bag|basket|viewcart)\b|shopping[- ]?(cart|bag)/i)) return "cart";
  return pages.length > 1 ? "browsed" : "homepage";
}

// What to search for when a start page has nothing to buy. Same term for every site in a sector, so they compare.
const QUERY_BY_SECTOR = [
  [/pharma/i, "dettol antiseptic liquid"],
  [/grocery|quick commerce/i, "milk"],
  [/food/i, "biryani"],
  [/e-?commerce|shopping|retail/i, "earphones"],
];
const queryFor = (sector) => process.env.XRAY_QUERY || QUERY_BY_SECTOR.find(([re]) => re.test(sector))?.[1];

async function scan(url, query) {
  const res = await fetch(`${server}/api/scan`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url, ai, query }) });
  if (!res.ok) return { error: (await res.json().catch(() => ({}))).error || `HTTP ${res.status}` };
  const patterns = new Set();
  const pages = [];
  let report = null;
  let error = null;
  let buf = "";
  const dec = new TextDecoder();
  for await (const chunk of res.body) {
    buf += dec.decode(chunk, { stream: true });
    let nl;
    while ((nl = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, nl);
      buf = buf.slice(nl + 1);
      if (!line.trim()) continue;
      const ev = JSON.parse(line);
      if (ev.type === "finding") patterns.add(ev.finding.pattern);
      else if (ev.type === "step") pages.push({ url: ev.step.url, title: ev.step.title, price: ev.step.price });
      else if (ev.type === "price" && pages[ev.stepIndex]) pages[ev.stepIndex].price = ev.price;
      else if (ev.type === "done") report = ev.report;
      else if (ev.type === "error") error = ev.message;
    }
  }
  return { report, error, patterns: [...patterns], pages };
}

const sites = [];
for (const [i, { sector, url }] of list.entries()) {
  const host = (() => {
    try {
      return new URL(/^https?:/.test(url) ? url : `https://${url}`).hostname.replace(/^www\./, "");
    } catch {
      return url;
    }
  })();
  process.stdout.write(`[${i + 1}/${list.length}] ${host} (${sector}) … `);
  if (!(await robotsAllows(/^https?:/.test(url) ? url : `https://${url}`))) {
    console.log("skipped: robots.txt disallows it");
    sites.push({ url, host, sector, patterns: [], findingCount: 0, skipped: "robots.txt disallows automated visits to this page" });
    continue;
  }
  const r = await scan(url, queryFor(sector));
  if (!r.report) {
    console.log(`not scanned: ${r.error}`);
    sites.push({ url, host, sector, patterns: [], findingCount: 0, skipped: r.error || "scan failed" });
  } else {
    const t = r.report.trueCost;
    const depth = depthOf(r.pages);
    console.log(`${r.report.grade.label} ${r.report.score}/100, ${r.report.findingCount} findings, ${depth} (${r.pages.length} pages)${t ? `, ${t.currency}${t.advertised} → ${t.currency}${t.payable}` : ""}`);
    sites.push({ url, host, sector, scanId: r.report.id, score: r.report.score, grade: r.report.grade, patterns: r.patterns, findingCount: r.report.findingCount, trueCost: t ?? null, depth, pages: r.pages.length });
  }
  if (i < list.length - 1) await new Promise((res) => setTimeout(res, PAUSE_MS));
}

const headers = { "content-type": "application/json", ...(process.env.XRAY_ADMIN_TOKEN ? { authorization: `Bearer ${process.env.XRAY_ADMIN_TOKEN}` } : {}) };
const save = await fetch(`${server}/api/india`, { method: "POST", headers, body: JSON.stringify({ ranAt: new Date().toISOString(), sites }) });
console.log(save.ok ? `\nSaved. See ${server}/india` : `\nCouldn't save the index: ${(await save.json().catch(() => ({}))).error || save.status}`);

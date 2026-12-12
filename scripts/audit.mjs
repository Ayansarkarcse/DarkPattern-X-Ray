// Self-audit for a site you run: scans it, writes a report laid out by the 13 items of
// India's 2023 dark patterns guidelines, and exits with code 1 if anything was found,
// so it can fail a build in CI.
//
// Usage: npm run audit -- <url> [--ai] [--out audit.md] [--allow 2]
//   --ai        also ask Gemini (needs GEMINI_API_KEY on the server)
//   --out FILE  where to write the Markdown report (default: dark-pattern-audit.md)
//   --allow N   pass if N or fewer of the 13 items have findings (default 0)
//
// A pre-audit aid, not a certificate: it checks one logged-out purchase path.
import fs from "node:fs";

const server = process.env.XRAY_SERVER || `http://localhost:${process.env.PORT || 3000}`;
const args = process.argv.slice(2);
const opt = (name, d) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : d;
};
const url = args.find((a, i) => !a.startsWith("--") && !["--out", "--allow"].includes(args[i - 1]));
const out = opt("--out", "dark-pattern-audit.md");
const allow = Number(opt("--allow", 0));
if (!url) {
  console.error("Usage: npm run audit -- <url> [--ai] [--out audit.md] [--allow N]");
  process.exit(2);
}

console.log(`Checking ${url} via ${server}…`);
const res = await fetch(`${server}/api/scan`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url, ai: args.includes("--ai") }) });
if (!res.ok) {
  console.error((await res.json().catch(() => ({}))).error || `Scan failed: HTTP ${res.status}`);
  process.exit(2);
}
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
    if (ev.type === "status") process.stdout.write(`  ${ev.message}\n`);
    else if (ev.type === "done") report = ev.report;
    else if (ev.type === "error") error = ev.message;
  }
}
if (!report?.id) {
  console.error(error || "The scan didn’t finish.");
  process.exit(2);
}

const audit = await (await fetch(`${server}/api/audit/${report.id}`)).json();
fs.writeFileSync(out, await (await fetch(`${server}/api/audit/${report.id}?format=md`)).text());
console.log(`\nScore ${report.score}/100 (${report.grade.label}). Report: ${server}/r/${report.id}`);
for (const i of audit.items) console.log(`  ${i.seen.length ? "✗" : "·"} ${i.item ? `${String(i.item).padStart(2)}.` : "  +"} ${i.name}${i.seen.length ? ` (${i.seen.length})` : ""}`);
console.log(`\nWrote ${out}.`);
if (audit.itemsSeen > allow) {
  console.error(`${audit.itemsSeen} of ${audit.items.length} items have findings (allowed: ${allow}).`);
  process.exit(1);
}
console.log("Passed.");

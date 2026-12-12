// Runs the accuracy test against a running server and prints the results.
// Usage: npm run eval            (rule checks only)
//        npm run eval -- --ai    (rule checks plus Gemini; uses about 35 Gemini requests)
const server = process.env.XRAY_SERVER || `http://localhost:${process.env.PORT || 3000}`;
const ai = process.argv.includes("--ai");
const headers = process.env.XRAY_ADMIN_TOKEN ? { authorization: `Bearer ${process.env.XRAY_ADMIN_TOKEN}` } : {};
console.log(`Running the accuracy test on ${server} (${ai ? "rules + Gemini" : "rules only"})…`);
const res = await fetch(`${server}/api/eval${ai ? "?ai=1" : ""}`, { method: "POST", headers });
const r = await res.json();
if (!res.ok) {
  console.error(r.error || res.statusText);
  process.exit(1);
}
const pct = (n) => `${Math.round(n * 100)}%`;
console.log(`\n${r.pages} pages. Precision ${pct(r.precision)}, recall ${pct(r.recall)}. Honest pages clean: ${r.honestClean} of ${r.honestPages}.`);
console.log("\nPattern                  caught  missed  false alarms");
for (const p of r.perPattern) if (p.tp + p.fn + p.fp) console.log(`${p.pattern.padEnd(24)} ${String(p.tp).padStart(6)}  ${String(p.fn).padStart(6)}  ${String(p.fp).padStart(12)}`);
const wrong = r.cases.filter((c) => c.missed.length || c.falseAlarms.length);
if (wrong.length) {
  console.log("\nWhere it went wrong:");
  for (const c of wrong) console.log(`  ${c.title}: ${c.missed.length ? `missed ${c.missed.join(", ")}` : ""}${c.missed.length && c.falseAlarms.length ? "; " : ""}${c.falseAlarms.length ? `false alarm ${c.falseAlarms.join(", ")}` : ""}`);
}
if (r.aiFailures) console.log(`\nGemini failed on ${r.aiFailures} page(s); those pages were scored on rules alone.`);

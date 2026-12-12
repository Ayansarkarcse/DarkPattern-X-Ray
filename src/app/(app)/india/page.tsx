import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { VerdictChip } from "@/components/VerdictChip";
import { siteLabel } from "@/lib/format";
import { DEPTH_LABEL, judged, summarise, type IndexSite, type IndiaIndex } from "@/lib/india";
import { PATTERN_IDS, PATTERNS } from "@/lib/patterns";
import { loadDoc } from "@/lib/store";

export const metadata: Metadata = { title: "India Dark Pattern Index, DarkPattern X-Ray" };

async function load() {
  await connection();
  return loadDoc<IndiaIndex>("india-index");
}

// Under ten sites a percentage overstates what was measured, so give the count instead.
const pct = (n: number, d: number) => (!d ? "–" : d < 10 ? `${n} of ${d}` : `${Math.round((n / d) * 100)}%`);

export default async function IndiaPage() {
  const index = await load();
  const s = index ? summarise(index) : null;
  const day = index ? new Date(index.ranAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
  const rank = (x: IndexSite) => (judged(x) ? 0 : x.skipped ? 2 : 1);
  const rows = index ? [...index.sites].sort((a, b) => rank(a) - rank(b) || (b.score ?? 0) - (a.score ?? 0)) : [];
  const demoOnly = index?.sites.every((x) => /localhost|127\.0\.0\.1/.test(x.url));
  const top = s
    ? PATTERN_IDS.map((p) => ({ p, n: s.share(p) }))
        .filter((x) => x.n > 0)
        .sort((a, b) => b.n - a.n)
    : [];

  return (
    <main className="mx-auto max-w-7xl px-5 pt-12 pb-20 md:px-8">
      <h1 className="text-[clamp(2.2rem,7vw,3.6rem)] leading-none font-extrabold tracking-[-0.03em]">India Dark Pattern Index</h1>
      <p className="mt-4 max-w-[64ch] text-lg leading-relaxed text-steel">
        The same checkout walk, run on many sites on the same day, so they can be compared on equal terms. Each row links to the evidence.
      </p>

      {!index || !s ? (
        <div className="mt-8 rounded-md border border-dashed border-rule bg-sheet p-8">
          <p className="font-pen text-2xl font-bold text-pen">no index yet</p>
          <p className="mt-1 max-w-[60ch] text-steel">
            Run <code className="rounded bg-paper px-1">npm run batch -- scripts/india-sites.example.txt</code> with the server running. Read the notes at the top of that file first.
          </p>
        </div>
      ) : (
        <>
          {demoOnly && <p className="mt-6 inline-block rounded-md bg-hi px-3 py-1.5 text-sm font-semibold">Example run on the built-in demo stores, not real sites.</p>}
          {s.scanned < 8 && (
            <p className="mt-8 max-w-[70ch] rounded-md border-l-4 border-pen bg-sheet p-4 text-sm leading-relaxed">
              <b>A pilot, not an index yet.</b> Only {s.scanned} of {s.total} sites let the agent reach a cart that shows a total,{" "}
              {s.scanned < 3 ? "too few to give percentages, so only the per-site results are shown." : "so the figures below are counts from a handful of sites, not rates."} {s.skipped} sites refused
              the automated browser or never loaded. The agent gives a test delivery location and searches for a product, but most of the rest still want a login or a full address before they show
              what you will pay, or refuse to load the cart for an automated browser.
            </p>
          )}
          {s.scanned >= 3 && (
            <dl className="mt-10 grid gap-8 border-y border-rule py-8 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-sm text-steel">Reached a cart or checkout on {day}</dt>
                <dd className="text-4xl font-extrabold tabular-nums">
                  {s.scanned}
                  <span className="text-xl font-semibold text-steel">/{s.total}</span>
                </dd>
                <dd className="mt-1 text-sm text-steel">
                  {[s.shallow > 0 && `${s.shallow} stopped earlier`, s.skipped > 0 && `${s.skipped} couldn’t be scanned`].filter(Boolean).join(", ")}
                  {s.shallow + s.skipped > 0 && "; not counted"}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-steel">Used at least one dark pattern</dt>
                <dd className="text-4xl font-extrabold tabular-nums">{pct(s.withAny, s.scanned)}</dd>
                {s.scanned >= 10 && (
                  <dd className="mt-1 text-sm text-steel">
                    {s.withAny} of {s.scanned}
                  </dd>
                )}
              </div>
              <div>
                <dt className="text-sm text-steel">Showed fees late (drip pricing)</dt>
                <dd className="text-4xl font-extrabold tabular-nums">{pct(s.share("drip_pricing"), s.scanned)}</dd>
              </div>
              <div>
                <dt className="text-sm text-steel">Median rise from advertised price to payable</dt>
                <dd className="text-4xl font-extrabold tabular-nums">{s.medianCreepPct === null ? "–" : `+${Math.round(s.medianCreepPct)}%`}</dd>
                <dd className="mt-1 text-sm text-steel">
                  across {s.creepSites} site{s.creepSites === 1 ? "" : "s"} where the price rose
                </dd>
              </div>
            </dl>
          )}

          {s.scanned >= 3 && top.length > 0 && (
            <section className="mt-12">
              <h2 className="text-xl font-bold">Most common patterns</h2>
              <ul className="mt-4 max-w-2xl space-y-2">
                {top.map(({ p, n }) => (
                  <li key={p} className="grid grid-cols-[minmax(0,12rem)_1fr_3rem] items-center gap-3 text-sm">
                    <span className="font-semibold">{PATTERNS[p].name}</span>
                    <span className="h-2.5 rounded-full bg-rule">
                      <span className="block h-full rounded-full bg-pen" style={{ width: `${(n / s.scanned) * 100}%` }} />
                    </span>
                    <span className="text-right tabular-nums">{pct(n, s.scanned)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-12">
            <h2 className="text-xl font-bold">Every site</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="text-steel">
                  <tr className="border-b border-rule">
                    <th className="py-2 pr-4 font-semibold">Site</th>
                    <th className="py-2 pr-4 font-semibold">Sector</th>
                    <th className="py-2 pr-4 font-semibold">Result</th>
                    <th className="py-2 pr-4 font-semibold">Patterns seen</th>
                    <th className="py-2 font-semibold">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((x) => (
                    <tr key={x.url} className="border-b border-rule/70 align-top">
                      <td className="py-2.5 pr-4 font-semibold">
                        {x.scanId ? (
                          <Link href={`/r/${x.scanId}`} className="underline decoration-rule underline-offset-4 hover:decoration-pen">
                            {siteLabel(x.url)}
                          </Link>
                        ) : (
                          siteLabel(x.url)
                        )}
                      </td>
                      <td className="py-2.5 pr-4 text-steel">{x.sector}</td>
                      <td className="py-2.5 pr-4">
                        {x.skipped || !x.grade ? (
                          <span className="text-steel">Not scanned: {x.skipped}</span>
                        ) : judged(x) ? (
                          <VerdictChip grade={x.grade} score={x.score ?? 0} />
                        ) : (
                          <span className="text-steel">
                            <span className="font-semibold text-ink">Not far enough to judge</span>
                            <br />
                            {x.depth ? DEPTH_LABEL[x.depth] : ""}
                            {x.pages ? `, ${x.pages} page${x.pages === 1 ? "" : "s"}` : ""}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 pr-4 text-steel">
                        {x.patterns.length ? `${judged(x) ? "" : "Seen on the way: "}${x.patterns.map((p) => PATTERNS[p].name).join(", ")}` : judged(x) ? "None seen" : ""}
                      </td>
                      <td className="py-2.5 tabular-nums">
                        {x.trueCost ? `${x.trueCost.currency}${x.trueCost.advertised.toLocaleString("en-IN")} → ${x.trueCost.currency}${x.trueCost.payable.toLocaleString("en-IN")}` : ""}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      <section className="mt-14 max-w-[70ch] rounded-md border-l-4 border-pen bg-sheet p-5 text-sm leading-relaxed">
        <h2 className="font-bold">How to read this</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-steel">
          <li>Each result is what an automated shopper saw on that day, following the purchase flow up to the payment page. It is evidence to look at, not a finding that a company broke the law.</li>
          <li>
            Only sites where the agent reached a cart or checkout are counted. Sites that needed a location, a search, a login or an app first, or that blocked automated browsers, are listed but not
            counted as clean.
          </li>
          <li>For context: a 2024 study by ASCI found deceptive patterns in 52 of 53 popular Indian apps.</li>
          <li>Every report keeps its date. Sites change, so run the index again before quoting it, and give a company the chance to respond before naming it.</li>
        </ul>
      </section>
    </main>
  );
}

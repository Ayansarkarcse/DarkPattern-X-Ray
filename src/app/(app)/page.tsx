import Link from "next/link";
import { connection } from "next/server";
import { CountUp } from "@/components/CountUp";
import { Scanner } from "@/components/Scanner";
import { VerdictChip } from "@/components/VerdictChip";
import { money, siteLabel } from "@/lib/format";
import { PATTERN_IDS, PATTERNS } from "@/lib/patterns";
import { leaderboard } from "@/lib/store";

const HOW = [
  ["Opens the site fresh", "A clean browser with no cookies, history or account: the first visit any customer gets."],
  ["Shops like a customer", "Adds to cart, heads to checkout and fills forms with fake details, where manipulation concentrates."],
  ["Marks every page", "Rule checks read the page’s code for pre-ticked boxes, ticking timers and tiny print. Gemini reads each screenshot for the rest."],
  ["Stops before paying", "It never submits a payment or places an order. You get the evidence, the true price and a complaint letter."],
];

export default async function Home() {
  await connection();
  const all = await leaderboard();
  const recent = all.slice(0, 6);
  const tricks = all.reduce((n, s) => n + s.findingCount, 0);
  const cur = all.find((s) => s.trueCost)?.trueCost?.currency;
  const hidden = all.reduce((n, s) => n + (s.trueCost && s.trueCost.currency === cur ? s.trueCost.payable - s.trueCost.advertised : 0), 0);

  return (
    <main>
      <Scanner />

      {recent.length > 0 && (
        <section className="no-print border-t border-rule" aria-labelledby="recent-heading">
          <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 id="recent-heading" className="text-2xl font-extrabold tracking-tight">
                Already X-Rayed
              </h2>
              <Link href="/sites" className="text-sm font-semibold underline decoration-pen decoration-2 underline-offset-4 hover:text-pen">
                See every scanned site
              </Link>
            </div>
            <p className="mt-3 max-w-[70ch] text-lg leading-relaxed text-steel">
              So far: <CountUp className="font-bold text-ink" value={all.length} /> site{all.length === 1 ? "" : "s"} X-Rayed,{" "}
              <CountUp className="font-bold text-pen" value={tricks} /> tricks circled
              {cur && hidden > 0 ? (
                <>
                  , and <CountUp className="font-bold text-pen" value={hidden} currency={cur} duration={1300} /> in charges that only appeared at checkout.
                </>
              ) : (
                "."
              )}
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {recent.map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/r/${s.id}`}
                    className="group flex items-center gap-4 rounded-md border border-rule bg-sheet p-4 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-ink hover:shadow-[3px_3px_0_var(--ink)]"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold group-hover:underline">{siteLabel(s.url, s.demo)}{s.demo && <span className="font-normal text-steel"> (demo)</span>}</p>
                      <p className="mt-0.5 text-sm text-steel">
                        {s.findingCount} finding{s.findingCount === 1 ? "" : "s"}
                        {s.trueCost && <>, {money(s.trueCost.payable - s.trueCost.advertised, s.trueCost.currency)} added at checkout</>}
                      </p>
                    </div>
                    <VerdictChip grade={s.grade} score={s.score} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="no-print border-t border-rule bg-sheet/70">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:px-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">What it looks for</h2>
            <p className="mt-3 max-w-[44ch] leading-relaxed text-steel">
              All thirteen patterns named in India’s 2023 dark patterns guidelines, plus fake social proof, each matched to the consumer rule it breaks in India, the EU and the US.
            </p>
          </div>
          <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {PATTERN_IDS.map((id) => (
              <div key={id} className="group border-t border-rule pt-3">
                <dt className="font-bold">
                  <span className="pen-under pb-0.5">{PATTERNS[id].name}</span>
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-steel">{PATTERNS[id].what}</dd>
                <dd className="mt-1 text-xs text-steel/80">
                  {!PATTERNS[id].ccpa.item ? "Consumer Protection Act, s.2(28)" : PATTERNS[id].ccpa.note ? `Counted under CCPA item ${PATTERNS[id].ccpa.item}, ${PATTERNS[id].ccpa.name}` : `CCPA Annexure 1, item ${PATTERNS[id].ccpa.item}`}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="no-print border-t border-rule">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8">
          <h2 className="text-3xl font-extrabold tracking-tight">How a scan works</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-4">
            {HOW.map(([title, body], i) => (
              <li key={title}>
                <span className="font-pen text-4xl font-bold text-pen">{i + 1}</span>
                <p className="mt-1 font-bold">{title}</p>
                <p className="mt-2 text-sm leading-relaxed text-steel">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="no-print border-t border-rule bg-ink text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-5 py-12 md:px-8">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">Check the page you’re on, while you shop</h2>
            <p className="mt-2 max-w-[62ch] text-white/75">
              The browser extension circles tricks on the live page, unticks the extras you never chose, catches countdowns that restart, and reminds you before a free trial
              starts charging.
            </p>
          </div>
          <Link href="/extension" className="press rounded-md bg-white px-5 py-3 font-bold text-ink shadow-[3px_3px_0_var(--pen)] hover:bg-hi">
            Get the extension
          </Link>
        </div>
      </section>
    </main>
  );
}

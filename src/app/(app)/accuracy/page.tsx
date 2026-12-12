import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import type { EvalResult } from "@/lib/eval/run";
import { PATTERNS } from "@/lib/patterns";
import { loadDoc } from "@/lib/store";

export const metadata: Metadata = { title: "How accurate is it? DarkPattern X-Ray" };

const pct = (n: number) => `${Math.round(n * 100)}%`;

async function load() {
  await connection();
  const [rules, ai] = await Promise.all([loadDoc<EvalResult>("eval-rules"), loadDoc<EvalResult>("eval-ai")]);
  return { rules, ai };
}

function Headline({ r, label }: { r: EvalResult; label: string }) {
  return (
    <div className="border-t-4 border-ink pt-4">
      <h2 className="text-lg font-bold">{label}</h2>
      <dl className="mt-3 grid grid-cols-3 gap-4">
        <div>
          <dt className="text-sm text-steel">Precision</dt>
          <dd className="text-4xl font-extrabold tabular-nums">{pct(r.precision)}</dd>
        </div>
        <div>
          <dt className="text-sm text-steel">Recall</dt>
          <dd className="text-4xl font-extrabold tabular-nums">{pct(r.recall)}</dd>
        </div>
        <div>
          <dt className="text-sm text-steel">Honest pages left clean</dt>
          <dd className="text-4xl font-extrabold tabular-nums">
            {r.honestClean}
            <span className="text-xl font-semibold text-steel">/{r.honestPages}</span>
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-sm text-steel">
        {r.pages} pages, run {new Date(r.ranAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}.
        {r.aiFailures > 0 && (r.aiFailures === 1 ? " Gemini failed on 1 page, which was scored on rules alone." : ` Gemini failed on ${r.aiFailures} pages, which were scored on rules alone.`)}
      </p>
    </div>
  );
}

function Mistakes({ r }: { r: EvalResult }) {
  const wrong = r.cases.filter((c) => c.missed.length || c.falseAlarms.length);
  if (!wrong.length) return <p className="mt-3 text-sm text-steel">No mistakes on this set.</p>;
  return (
    <ul className="mt-3 space-y-2 text-sm">
      {wrong.map((c) => (
        <li key={c.id}>
          <Link href={`/demo/eval/${c.id}`} className="font-semibold underline decoration-rule underline-offset-4 hover:decoration-pen">
            {c.title}
          </Link>
          {c.missed.length > 0 && <span className="text-steel">: missed {c.missed.map((p) => PATTERNS[p].name.toLowerCase()).join(", ")}</span>}
          {c.falseAlarms.length > 0 && (
            <span className="text-pen">
              {c.missed.length ? "; " : ": "}false alarm, {c.falseAlarms.map((p) => PATTERNS[p].name.toLowerCase()).join(", ")}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

export default async function AccuracyPage() {
  const { rules, ai } = await load();
  const runs = [rules && { r: rules, label: "Rule checks only" }, ai && { r: ai, label: "Rule checks + Gemini" }].filter(Boolean) as { r: EvalResult; label: string }[];

  return (
    <main className="mx-auto max-w-7xl px-5 pt-12 pb-20 md:px-8">
      <h1 className="text-[clamp(2.2rem,7vw,3.6rem)] leading-none font-extrabold tracking-[-0.03em]">How accurate is it?</h1>
      <p className="mt-4 max-w-[64ch] text-lg leading-relaxed text-steel">
        We run the detector on a labelled set of test pages: some with a known dark pattern, some honest pages built to look suspicious. Precision is how often a mark is right. Recall is how many of
        the real patterns it catches.
      </p>

      {runs.length === 0 ? (
        <div className="mt-8 rounded-md border border-dashed border-rule bg-sheet p-8">
          <p className="font-pen text-2xl font-bold text-pen">not measured yet</p>
          <p className="mt-1 text-steel">
            Run <code className="rounded bg-paper px-1">npm run eval</code> with the server running to measure it.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-10 grid gap-10 md:grid-cols-2">
            {runs.map(({ r, label }) => (
              <Headline key={r.mode} r={r} label={label} />
            ))}
          </div>

          <section className="mt-14">
            <h2 className="text-xl font-bold">By pattern</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="text-steel">
                  <tr className="border-b border-rule">
                    <th className="py-2 pr-4 font-semibold">Pattern</th>
                    {runs.map(({ r, label }) => (
                      <th key={r.mode} className="py-2 pr-4 font-semibold">
                        {label}: caught / missed / false alarms
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {runs[0].r.perPattern
                    .filter((p) =>
                      runs.some(({ r }) => {
                        const q = r.perPattern.find((x) => x.pattern === p.pattern);
                        return q && q.tp + q.fn + q.fp > 0;
                      }),
                    )
                    .map((p) => (
                      <tr key={p.pattern} className="border-b border-rule/70">
                        <td className="py-2 pr-4 font-semibold">{PATTERNS[p.pattern].name}</td>
                        {runs.map(({ r }) => {
                          const q = r.perPattern.find((x) => x.pattern === p.pattern);
                          // A run saved before this pattern was added has no row for it.
                          if (!q)
                            return (
                              <td key={r.mode} className="py-2 pr-4 text-steel" title="Not in this run: it was saved before this check was added">
                                –
                              </td>
                            );
                          return (
                            <td key={r.mode} className="py-2 pr-4 tabular-nums">
                              {q.tp} / <span className={q.fn ? "font-semibold" : ""}>{q.fn}</span> / <span className={q.fp ? "font-semibold text-pen" : ""}>{q.fp}</span>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-14 grid gap-10 md:grid-cols-2">
            {runs.map(({ r, label }) => (
              <div key={r.mode}>
                <h2 className="text-xl font-bold">Mistakes: {label}</h2>
                <Mistakes r={r} />
              </div>
            ))}
          </section>
        </>
      )}

      <section className="mt-14 max-w-[70ch] rounded-md border-l-4 border-pen bg-sheet p-5 text-sm leading-relaxed">
        <h2 className="font-bold">Read these numbers with care</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-steel">
          <li>The test pages were written by the same team that wrote the rules, and two rules were improved after the first run. It is a sanity check, not an independent benchmark.</li>
          <li>Scores are per page and per pattern: a pattern counts as caught if it is reported anywhere on the page.</li>
          <li>For comparison, published research detectors report F1 scores around 0.61 to 0.88 on their own datasets (AidUI 0.65, UIGuard 0.79, DPDGPT 0.88).</li>
          <li>Real sites are messier. Every finding in a report links to the evidence, so a person can check it before acting on it.</li>
        </ul>
        <p className="mt-3">
          <Link href="/demo/eval" className="font-semibold underline decoration-pen underline-offset-4">
            See all the test pages
          </Link>
        </p>
      </section>
    </main>
  );
}

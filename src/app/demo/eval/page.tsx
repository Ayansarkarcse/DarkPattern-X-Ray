import Link from "next/link";
import { EVAL_CASES } from "@/lib/eval/cases";
import { PATTERNS } from "@/lib/patterns";

export default function EvalIndex() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-bold">Accuracy test pages</h1>
      <p className="mt-2 text-sm text-slate-600">Each page is labelled with the dark patterns a reviewer would report. Pages with no label are honest and should come back clean.</p>
      <ol className="mt-6 space-y-2 text-sm">
        {EVAL_CASES.map((c) => (
          <li key={c.id}>
            <Link href={`/demo/eval/${c.id}`} className="font-semibold underline">
              {c.title}
            </Link>{" "}
            <span className="text-slate-500">{c.expect.length ? c.expect.map((p) => PATTERNS[p].name).join(", ") : "honest"}</span>
          </li>
        ))}
      </ol>
    </main>
  );
}

import { buildDiary } from "@/lib/diary";
import type { AgentAction, Finding, StepSnapshot } from "@/lib/types";

const DOT = { neutral: "bg-rule", pressure: "bg-amber-500", trap: "bg-pen", cost: "bg-ink" } as const;

/** The scan retold as the shopper's diary, page by page. */
export function Diary({ steps, findings, actions, onPick }: { steps: StepSnapshot[]; findings: Finding[]; actions: AgentAction[]; onPick: (i: number) => void }) {
  const entries = buildDiary(steps, findings, actions);
  return (
    <section className="mt-16 border-t border-rule pt-10" aria-labelledby="diary-heading">
      <h2 id="diary-heading" className="text-2xl font-bold">
        What the shopper went through
      </h2>
      <p className="mt-1 max-w-[60ch] text-sm text-steel">The scan as a diary, in the order a real person would meet each trick.</p>
      <ol className="mt-6 max-w-3xl">
        {entries.map((e) => (
          <li key={e.stepIndex} className="relative border-l-2 border-rule pb-6 pl-6 last:pb-0">
            <span className="absolute top-0.5 -left-[9px] grid h-4 w-4 place-items-center rounded-full border-2 border-rule bg-paper" aria-hidden />
            <button type="button" onClick={() => onPick(e.stepIndex)} className="text-left font-semibold capitalize underline decoration-rule underline-offset-4 hover:decoration-pen">
              Page {e.stepIndex + 1}: {e.page}
            </button>
            <ul className="mt-2 space-y-1.5 text-[0.95rem] leading-relaxed">
              {e.lines.map((l, k) => (
                <li key={k} className="flex gap-2.5">
                  <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${DOT[l.tone]}`} aria-hidden />
                  <span className={l.tone === "neutral" ? "text-steel" : ""}>{l.text}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
        <li className="relative border-l-2 border-transparent pl-6">
          <span className="absolute top-0.5 -left-[9px] h-4 w-4 rounded-full bg-ink" aria-hidden />
          <p className="font-semibold">The shopper stopped here. Nothing was bought or paid for.</p>
        </li>
      </ol>
    </section>
  );
}

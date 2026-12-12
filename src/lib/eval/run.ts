import { PATTERN_IDS, type PatternId } from "../patterns";
import { inspectPage } from "../scanner/agent";
import { EVAL_CASES } from "./cases";

export interface EvalCaseResult {
  id: string;
  title: string;
  expect: PatternId[];
  found: PatternId[];
  missed: PatternId[];
  falseAlarms: PatternId[];
  aiError?: string | null;
}

export interface PatternScore {
  pattern: PatternId;
  tp: number;
  fp: number;
  fn: number;
}

export interface EvalResult {
  mode: "rules" | "ai";
  ranAt: string;
  pages: number;
  honestPages: number;
  honestClean: number;
  tp: number;
  fp: number;
  fn: number;
  precision: number;
  recall: number;
  perPattern: PatternScore[];
  cases: EvalCaseResult[];
  aiFailures: number;
}

const ratio = (a: number, b: number) => (b === 0 ? 1 : a / b);

/** Runs the detector on every labelled test page and scores it per pattern, at page level. */
export async function runEval(origin: string, mode: "rules" | "ai"): Promise<EvalResult> {
  const cases: EvalCaseResult[] = [];
  const queue = [...EVAL_CASES];
  const worker = async () => {
    for (let c = queue.shift(); c; c = queue.shift()) {
      const { findings, aiError } = await inspectPage(`${origin}/demo/eval/${c.id}`, { ai: mode === "ai", midFlow: c.id.startsWith("checkout-") });
      const found = [...new Set(findings.map((f) => f.pattern))];
      cases.push({
        id: c.id,
        title: c.title,
        expect: c.expect,
        found,
        missed: c.expect.filter((p) => !found.includes(p)),
        falseAlarms: found.filter((p) => !c.expect.includes(p)),
        aiError,
      });
    }
  };
  // Gemini's free tier limits requests per minute, so AI runs go one page at a time.
  await Promise.all(Array.from({ length: mode === "ai" ? 1 : 4 }, worker));
  cases.sort((a, b) => EVAL_CASES.findIndex((c) => c.id === a.id) - EVAL_CASES.findIndex((c) => c.id === b.id));

  const perPattern = PATTERN_IDS.map((pattern) => ({
    pattern,
    tp: cases.filter((c) => c.expect.includes(pattern) && c.found.includes(pattern)).length,
    fp: cases.filter((c) => !c.expect.includes(pattern) && c.found.includes(pattern)).length,
    fn: cases.filter((c) => c.expect.includes(pattern) && !c.found.includes(pattern)).length,
  }));
  const tp = perPattern.reduce((s, p) => s + p.tp, 0);
  const fp = perPattern.reduce((s, p) => s + p.fp, 0);
  const fn = perPattern.reduce((s, p) => s + p.fn, 0);
  const honest = cases.filter((c) => c.expect.length === 0);
  return {
    mode,
    ranAt: new Date().toISOString(),
    pages: cases.length,
    honestPages: honest.length,
    honestClean: honest.filter((c) => c.found.length === 0).length,
    tp,
    fp,
    fn,
    precision: ratio(tp, tp + fp),
    recall: ratio(tp, tp + fn),
    perPattern,
    cases,
    aiFailures: cases.filter((c) => c.aiError).length,
  };
}

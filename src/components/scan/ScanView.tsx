"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { buildComplaint, buildWhatsAppText, JURISDICTIONS, whatsAppLink, type Jurisdiction } from "@/lib/complaint";
import { gradeColor, hostOf, siteLabel, stepName } from "@/lib/format";
import { PATTERN_IDS, PATTERNS, scoreFindings, type PatternId } from "@/lib/patterns";
import type { AgentAction, Finding, ScanReport, StepSnapshot, TrueCost } from "@/lib/types";
import { RedPen, type Click, type Mark } from "../RedPen";
import { Diary } from "./Diary";
import { PlainSummary } from "./PlainSummary";
import { MembershipPanel } from "./MembershipPanel";
import { PrivacyPanel } from "./PrivacyPanel";
import { PriceCreep } from "./PriceCreep";
import { CountUp } from "@/components/CountUp";

export type Phase = "scanning" | "done" | "error";

const SEVERITY = { 1: "Low harm", 2: "Medium harm", 3: "High harm" } as const;

export interface ScanViewProps {
  phase: Phase;
  target: string;
  status?: string;
  error?: string;
  steps: StepSnapshot[];
  findings: Finding[];
  actions: AgentAction[];
  report: ScanReport | null;
  createdAt?: string;
  onNewScan?: () => void;
  onRetry?: () => void;
}

export function ScanView(props: ScanViewProps) {
  const { phase, target, status, error, steps, findings, actions, report } = props;
  const [picked, setPicked] = useState<number | null>(null);
  const [activeFinding, setActiveFinding] = useState<string | null>(null);
  const [scope, setScope] = useState<"all" | "page">("all");
  const [patternFilter, setPatternFilter] = useState<PatternId | null>(null);
  const [fairView, setFairView] = useState(false);
  const shotRef = useRef<HTMLDivElement | null>(null);

  // Follow the agent live; once the scan ends, start the review from page 1.
  const shownStep = Math.min(picked ?? (phase === "scanning" ? steps.length - 1 : 0), Math.max(steps.length - 1, 0));
  const current = steps[shownStep];
  const host = siteLabel(target);

  const numbered = useMemo(() => findings.map((f, i) => ({ ...f, n: i + 1 })), [findings]);
  const live = useMemo(() => scoreFindings(findings), [findings]);
  const visible = numbered.filter((f) => (scope === "all" || f.stepIndex === shownStep) && (!patternFilter || f.pattern === patternFilter));

  const marks: Mark[] = useMemo(
    () =>
      numbered
        .filter((f) => f.stepIndex === shownStep && (!patternFilter || f.pattern === patternFilter))
        .flatMap((f) =>
          f.boxes.slice(0, 3).map((b, k) => ({
            key: `${f.id}-${k}`,
            number: f.n,
            label: k === 0 ? PATTERNS[f.pattern].name.toLowerCase() : "",
            box: b,
            active: activeFinding ? activeFinding === f.id : undefined,
          })),
        ),
    [numbered, shownStep, activeFinding, patternFilter],
  );

  const clicks: Click[] = useMemo(
    () =>
      actions
        .filter((a) => a.stepIndex === shownStep && a.box)
        .map((a, i) => ({
          key: `c${i}`,
          box: a.box!,
          label: a.kind === "dismiss" ? "Agent closed this" : a.kind === "type" ? "Agent typed here" : "Agent clicked here",
        })),
    [actions, shownStep],
  );

  const showStep = useCallback((i: number) => {
    setPicked(i);
    setActiveFinding(null);
  }, []);

  const focusFinding = useCallback(
    (f: Finding) => {
      setPicked(f.stepIndex);
      setActiveFinding(f.id);
      const step = steps[f.stepIndex];
      const box = f.boxes[0];
      requestAnimationFrame(() => {
        const el = shotRef.current;
        if (!el || !step || !box) return;
        const scale = el.clientWidth / step.width;
        el.scrollTo({
          top: Math.max(0, box.y * scale - el.clientHeight / 3),
          behavior: "smooth",
        });
      });
    },
    [steps],
  );

  // Keyboard review: arrows change page, J and K move between findings.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight" && shownStep < steps.length - 1) showStep(shownStep + 1);
      else if (e.key === "ArrowLeft" && shownStep > 0) showStep(shownStep - 1);
      else if ((e.key === "j" || e.key === "k") && visible.length) {
        const at = visible.findIndex((f) => f.id === activeFinding);
        const next = e.key === "j" ? Math.min(at + 1, visible.length - 1) : Math.max(at - 1, 0);
        const f = visible[at === -1 ? 0 : next];
        focusFinding(f);
        document.getElementById(`finding-${f.id}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shownStep, steps.length, showStep, visible, activeFinding, focusFinding]);

  // A scan that failed before reaching any page has nothing to report: show only the error.
  const nothing = phase === "error" && steps.length === 0;

  return (
    <section className="mx-auto max-w-7xl px-5 pb-20 md:px-8">
      {/* Header: what is being scanned and what you can do with it. */}
      <div className="flex flex-wrap items-end gap-x-6 gap-y-4 border-b border-rule pt-6 pb-6 sm:pt-8">
        <div className="min-w-0 flex-1">
          <p className="text-sm text-steel">
            {phase === "scanning" ? (
              "Scanning"
            ) : phase === "error" ? (
              "Scan stopped"
            ) : props.createdAt ? (
              <span suppressHydrationWarning>
                Scanned{" "}
                {new Date(props.createdAt).toLocaleString("en-GB", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </span>
            ) : (
              "Scan complete"
            )}
          </p>
          <h1 className="mt-1 truncate text-[clamp(1.9rem,4vw,3rem)] leading-none font-extrabold tracking-[-0.025em]">{host}</h1>
          {phase === "scanning" && (
            <p className="mt-3 flex items-center gap-2 text-sm" role="status" aria-live="polite">
              <span className="relative inline-flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pen opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-pen" />
              </span>
              {status || "Working"}
            </p>
          )}
        </div>
        <div className="no-print flex w-full flex-wrap gap-2 sm:w-auto [&>*]:flex-1 sm:[&>*]:flex-none">
          {report?.id && <CopyButton text={() => `${window.location.origin}/r/${report.id}`} label="Copy share link" done="Link copied" primary />}
          {phase === "done" && (
            <button onClick={() => window.print()} className="btn-quiet">
              Save as PDF
            </button>
          )}
          {props.onNewScan && (
            <button onClick={props.onNewScan} className="btn-quiet">
              New scan
            </button>
          )}
        </div>
      </div>

      {phase === "error" && (
        <div className="mt-6 flex flex-wrap items-center gap-4 rounded-md border-l-4 border-pen bg-sheet p-5">
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{error}</p>
            {steps.length > 0 ? (
              <p className="mt-1 text-sm text-steel">Results from the pages already checked are below.</p>
            ) : (
              <p className="mt-1 text-sm text-steel">No page was checked, so there’s no report. Fix the address and scan again.</p>
            )}
          </div>
          {props.onRetry && (
            <button onClick={props.onRetry} className="rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white">
              Scan again
            </button>
          )}
        </div>
      )}

      {!nothing && (
        <>
          {/* Summary: verdict, true cost, and which tricks were used. */}
          <div className="grid gap-x-10 gap-y-8 border-b border-rule py-8 md:grid-cols-2 xl:grid-cols-[1fr_1.15fr_1.1fr] [&>*]:min-w-0">
            <div>
              {report ? (
                <Verdict report={report} />
              ) : (
                <div>
                  <p className="text-sm text-steel">Score so far</p>
                  <p
                    className="mt-1 text-5xl leading-none font-extrabold tabular-nums"
                    style={{
                      color: findings.length ? gradeColor(live.grade.tone) : undefined,
                    }}
                  >
                    <CountUp value={live.score} duration={600} />
                    <span className="text-xl font-semibold text-steel"> of 100</span>
                  </p>
                  <p className="mt-3 max-w-[34ch] text-sm text-steel">The verdict is stamped when the agent reaches the payment page or runs out of places to go.</p>
                </div>
              )}
            </div>
            <div className="min-w-0">
              {report?.cancel ? (
                <CancelMeter c={report.cancel} />
              ) : report?.trueCost ? (
                <PriceCreep steps={steps} trueCost={report.trueCost} stepName={stepName} />
              ) : (
                <PriceSoFar steps={steps} phase={phase} />
              )}
            </div>
            <Checklist findings={findings} active={patternFilter} onPick={(p) => setPatternFilter((cur) => (cur === p ? null : p))} />
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
            <div className="min-w-0">
              {steps.length > 0 ? (
                <>
                  <ol className="no-print -mx-5 flex items-center gap-1.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0" aria-label="Pages the agent visited">
                    {steps.map((s, i) => {
                      const count = findings.filter((f) => f.stepIndex === s.index).length;
                      const on = s.index === shownStep;
                      return (
                        <li key={s.index} className="flex shrink-0 items-center gap-1.5">
                          {i > 0 && (
                            <span className="text-steel/60" aria-hidden>
                              ›
                            </span>
                          )}
                          <button
                            onClick={() => showStep(s.index)}
                            aria-current={on ? "step" : undefined}
                            className={`flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm ${on ? "border-ink bg-ink text-white" : "border-rule bg-sheet hover:border-ink"}`}
                          >
                            <span className="tabular-nums opacity-70">{s.index + 1}</span>
                            <span className="font-semibold capitalize">{stepName(s)}</span>
                            {count > 0 && <span className={`rounded-full px-1.5 text-xs font-bold tabular-nums ${on ? "bg-pen text-white" : "bg-pen-soft text-pen"}`}>{count}</span>}
                          </button>
                        </li>
                      );
                    })}
                    {phase === "scanning" && (
                      <li className="flex shrink-0 items-center gap-1.5" aria-hidden>
                        <span className="text-steel/60">›</span>
                        <span className="rounded-md border border-dashed border-rule px-3 py-1.5 text-sm text-steel">
                          <span className="inline-block animate-pulse">next page…</span>
                        </span>
                      </li>
                    )}
                  </ol>
                  {current && (
                    <div className="mt-3 overflow-hidden rounded-md border border-rule bg-sheet shadow-[0_18px_40px_-30px_rgb(20_33_61/0.5)]">
                      <div className="flex items-center gap-3 border-b border-rule bg-paper/60 px-4 py-2 text-xs text-steel">
                        <span className="h-2 w-2 shrink-0 rounded-full bg-rule" />
                        <span className="min-w-0 flex-1 truncate">{current.url}</span>
                        {current.fairScreenshot && (
                          <span className="no-print inline-flex shrink-0 rounded border border-rule bg-sheet p-0.5" role="group" aria-label="Which version of the page">
                            {[
                              { on: false, label: "As found" },
                              { on: true, label: "Fair version" },
                            ].map((o) => (
                              <button
                                key={o.label}
                                type="button"
                                aria-pressed={fairView === o.on}
                                onClick={() => setFairView(o.on)}
                                className={`rounded px-2.5 py-1 font-semibold transition-colors ${fairView === o.on ? (o.on ? "bg-clean text-white" : "bg-ink text-white") : "hover:text-ink"}`}
                              >
                                {o.label}
                              </button>
                            ))}
                          </span>
                        )}
                      </div>
                      {fairView && current.fairScreenshot && (
                        <p className="border-b border-rule bg-clean/10 px-4 py-2 text-xs text-ink">
                          The same page with the tricks taken out: fake timers and pop-ups hidden, sneaked-in extras unticked, small print made readable. Totals on the page aren’t recalculated.
                        </p>
                      )}
                      <div className="relative">
                        {phase === "scanning" && (
                          <span className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden>
                            <span className="xray-beam loop" />
                          </span>
                        )}
                        <div ref={shotRef} className="max-h-[62vh] overflow-y-auto overscroll-contain sm:max-h-[74vh]">
                          <RedPen
                            key={current.index}
                            width={current.width}
                            height={current.height}
                            src={fairView && current.fairScreenshot ? current.fairScreenshot : current.screenshot}
                            alt={`Screenshot of ${current.url}`}
                            marks={fairView && current.fairScreenshot ? [] : marks}
                            clicks={fairView && current.fairScreenshot ? [] : clicks}
                            onMarkClick={(key) => {
                              const f = findings.find((x) => key.startsWith(x.id));
                              if (f) {
                                setActiveFinding(f.id);
                                document.getElementById(`finding-${f.id}`)?.scrollIntoView({
                                  behavior: "smooth",
                                  block: "nearest",
                                });
                              }
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                  <AgentTrail steps={steps} actions={actions} shown={shownStep} onPick={showStep} scanning={phase === "scanning"} />
                </>
              ) : (
                <div className="grid aspect-[16/10] place-items-center rounded-md border border-dashed border-rule bg-sheet text-steel">
                  <div className="text-center">
                    <p className="font-pen text-3xl font-bold text-pen">{phase === "scanning" ? "uncapping the pen…" : "nothing captured"}</p>
                    <p className="mt-2 text-sm">{phase === "scanning" ? status || "Opening the site in a fresh browser" : "The site couldn’t be opened."}</p>
                  </div>
                </div>
              )}
            </div>

            <aside className="min-w-0" aria-labelledby="findings-heading">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="findings-heading" className="text-xl font-bold">
                  {findings.length === 0 ? (phase === "scanning" ? "Watching for tricks" : "No dark patterns found") : `${findings.length} finding${findings.length === 1 ? "" : "s"}`}
                </h2>
                {findings.length > 0 && (
                  <div className="no-print flex rounded-md border border-rule bg-sheet p-0.5 text-sm" role="group" aria-label="Which findings to show">
                    {(["all", "page"] as const).map((v) => (
                      <button key={v} onClick={() => setScope(v)} aria-pressed={scope === v} className={`rounded px-2.5 py-1 ${scope === v ? "bg-ink text-white" : "text-steel hover:text-ink"}`}>
                        {v === "all" ? "All pages" : `Page ${shownStep + 1}`}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {patternFilter && (
                <button onClick={() => setPatternFilter(null)} className="mt-3 inline-flex items-center gap-2 rounded-full bg-pen-soft px-3 py-1 text-sm text-pen">
                  Only {PATTERNS[patternFilter].name.toLowerCase()} <span aria-hidden>✕</span>
                  <span className="sr-only">Clear filter</span>
                </button>
              )}
              {findings.length === 0 && phase === "done" && (
                <p className="mt-2 text-sm leading-relaxed text-steel">The agent followed the purchase flow and saw nothing manipulative. That’s worth knowing too.</p>
              )}
              {findings.length === 0 && phase === "scanning" && <p className="mt-2 text-sm text-steel">Findings appear here as the agent spots them.</p>}
              {visible.length === 0 && findings.length > 0 && <p className="mt-4 text-sm text-steel">Nothing on this page. Switch to all pages to see the rest.</p>}
              <ol className="mt-4 space-y-3">
                {visible.map((f) => (
                  <FindingItem key={f.id} f={f} n={f.n} active={activeFinding === f.id} onSelect={() => focusFinding(f)} />
                ))}
              </ol>
              {findings.length > 1 && <p className="no-print mt-4 hidden text-xs text-steel lg:block">Tip: ← → change page, J and K step through findings.</p>}
            </aside>
          </div>
        </>
      )}

      {phase === "done" && steps.length > 1 && (
        <Diary
          steps={steps}
          findings={findings}
          actions={actions}
          onPick={(i) => {
            showStep(i);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}
      {phase === "done" && report?.membership && (
        <MembershipPanel
          terms={report.membership}
          onPick={(i) => {
            showStep(i);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}
      {phase === "done" && report?.privacy && <PrivacyPanel privacy={report.privacy} />}
      {phase === "done" && report && <PlainSummary report={report} findings={findings} />}
      {phase === "done" && findings.length > 0 && <ComplaintPanel url={target} findings={findings} steps={steps} trueCost={report?.trueCost} reportId={report?.id} />}
    </section>
  );
}

function Verdict({ report }: { report: ScanReport }) {
  const color = gradeColor(report.grade.tone);
  return (
    <div className="thud">
      <div className="stamp inline-block rounded-md border-[5px] border-double px-5 py-3" style={{ borderColor: color, color, transform: "rotate(-4deg)" }}>
        <p className="text-[clamp(2rem,9vw,2.6rem)] leading-none font-extrabold tracking-tight">{report.grade.label}</p>
        <p className="mt-1 text-sm font-semibold">Manipulation score {report.score} of 100</p>
      </div>
      <p className="mt-5 max-w-[40ch] text-sm leading-relaxed text-steel">
        {report.findingCount} finding{report.findingCount === 1 ? "" : "s"} in {report.patternsFound} categor{report.patternsFound === 1 ? "y" : "ies"}, across {report.steps} page
        {report.steps === 1 ? "" : "s"} in {Math.round(report.durationMs / 1000)} seconds.{" "}
        {report.aiUsed ? "Checked by rules and by Gemini." : "Checked by rules. Add a free Gemini API key for an AI review too."}
        {report.setup?.location && ` Delivery set to a test location, ${report.setup.location}.`}
        {report.setup?.search && ` Searched the site for “${report.setup.search}”.`}
        {report.membership && ` Read the membership terms${report.membership.termsPages.length ? `, including ${report.membership.termsPages.length} linked terms page${report.membership.termsPages.length === 1 ? "" : "s"}` : ""}.`}
      </p>
    </div>
  );
}

/** Cancel mode: how hard leaving was, next to what a fair exit takes. */
function CancelMeter({ c }: { c: NonNullable<ScanReport["cancel"]> }) {
  const FAIR = 2;
  const max = Math.max(c.clicks, FAIR, 1);
  const rows = [
    { label: "This site", n: c.clicks, tone: c.clicks > FAIR ? "bg-pen" : "bg-clean" },
    { label: "A fair exit", n: FAIR, tone: "bg-rule" },
  ];
  return (
    <div className="max-w-sm">
      <p className="text-sm text-steel">What it took to leave</p>
      <p className="mt-1 text-2xl font-extrabold">{c.reached ? `Clicks to cancel: ${c.clicks}` : `Gave up after ${c.clicks} clicks without finding the way out`}</p>
      <div className="mt-2 space-y-1.5">
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[6.5rem_1fr_1.5rem] items-center gap-2 text-xs">
            <span className="text-steel">{r.label}</span>
            <span className="h-2.5 rounded-full bg-paper">
              <span className={`block h-full rounded-full ${r.tone}`} style={{ width: `${(r.n / max) * 100}%` }} />
            </span>
            <span className="text-right font-semibold tabular-nums">{r.n}</span>
          </div>
        ))}
      </div>
      <ul className="mt-3 text-xs leading-relaxed text-steel">
        <li>{c.pages} screens on the way</li>
        {c.offers.length > 0 && (
          <li>
            {c.offers.length} “are you sure” or discount screen{c.offers.length === 1 ? "" : "s"}
          </li>
        )}
        {c.requiredQuestions > 0 && (
          <li>
            {c.requiredQuestions} question{c.requiredQuestions === 1 ? "" : "s"} you had to answer first
          </li>
        )}
      </ul>
    </div>
  );
}

function PriceSoFar({ steps, phase }: { steps: StepSnapshot[]; phase: Phase }) {
  const first = steps.find((s) => s.price?.headline)?.price;
  const last = [...steps].reverse().find((s) => s.price?.total)?.price;
  return (
    <div>
      <p className="text-sm text-steel">The price you were shown</p>
      {first?.headline ? (
        <>
          <p className="mt-1 text-[1.65rem] leading-tight font-bold tracking-tight">
            {first.currency}
            {first.headline.toLocaleString("en-IN")}
            {last?.total && last.total !== first.headline && (
              <>
                <span className="font-normal text-steel"> → </span>
                {last.currency}
                {last.total.toLocaleString("en-IN")}
              </>
            )}
          </p>
          <p className="mt-2 max-w-[38ch] text-sm text-steel">{phase === "scanning" ? "Tracking the total at every step to see if it creeps up." : "The final total matched the advertised price."}</p>
        </>
      ) : (
        <p className="mt-1 max-w-[38ch] text-sm text-steel">{phase === "scanning" ? "Looking for a price to track…" : "No price was shown on these pages, so there was nothing to compare."}</p>
      )}
    </div>
  );
}

function Checklist({ findings, active, onPick }: { findings: Finding[]; active: PatternId | null; onPick: (p: PatternId) => void }) {
  const counts = new Map<PatternId, number>();
  for (const f of findings) counts.set(f.pattern, (counts.get(f.pattern) ?? 0) + 1);
  return (
    <div>
      <p className="text-sm text-steel">
        <span className="font-semibold text-ink">
          {counts.size} of {PATTERN_IDS.length}
        </span>{" "}
        known tricks used
      </p>
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
        {PATTERN_IDS.map((id) => {
          const n = counts.get(id) ?? 0;
          return (
            <li key={id}>
              <button
                disabled={!n}
                onClick={() => onPick(id)}
                aria-pressed={active === id}
                className={`flex w-full items-start gap-2 rounded px-1 py-0.5 text-left ${n ? "hover:bg-pen-soft" : "cursor-default"} ${active === id ? "bg-pen-soft" : ""}`}
              >
                {n ? (
                  <span key={n} className="pop grid h-5 min-w-5 place-items-center rounded-full bg-pen px-1 text-[11px] font-bold text-white tabular-nums">
                    {n}
                  </span>
                ) : (
                  <span className="grid h-5 w-5 place-items-center rounded-full border border-rule text-[11px] text-steel/70" aria-hidden>
                    –
                  </span>
                )}
                <span className={n ? "font-semibold" : "text-steel"}>{PATTERNS[id].name}</span>
                <span className="sr-only">{n ? `, found ${n} times` : ", not found"}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function AgentTrail({ steps, actions, shown, onPick, scanning }: { steps: StepSnapshot[]; actions: AgentAction[]; shown: number; onPick: (i: number) => void; scanning: boolean }) {
  return (
    <div className="no-print mt-6">
      <h3 className="text-sm font-semibold">What the agent did</h3>
      <ol className="mt-3 border-l-2 border-rule">
        {steps.map((s) => (
          <li key={s.index} className="relative pb-3 pl-5">
            <span className={`absolute top-1.5 -left-[7px] h-3 w-3 rounded-full border-2 border-paper ${s.index === shown ? "bg-pen" : "bg-ink"}`} />
            <button onClick={() => onPick(s.index)} className="text-left text-sm">
              <span className="font-semibold">
                Page {s.index + 1}, <span className="capitalize">{stepName(s)}</span>
              </span>
              {s.price?.total && (
                <span className="ml-2 text-steel tabular-nums">
                  total {s.price.currency}
                  {s.price.total.toLocaleString("en-IN")}
                </span>
              )}
            </button>
            <ul className="mt-1 space-y-0.5 text-sm text-steel">
              {actions
                .filter((a) => a.stepIndex === s.index)
                .map((a, i) => (
                  <li key={i}>{a.description}</li>
                ))}
            </ul>
          </li>
        ))}
        {scanning && (
          <li className="relative pl-5 text-sm text-steel">
            <span className="absolute top-1.5 -left-[7px] h-3 w-3 animate-pulse rounded-full border-2 border-paper bg-rule" />
            Working…
          </li>
        )}
      </ol>
    </div>
  );
}

function FindingItem({ f, n, active, onSelect }: { f: Finding; n: number; active: boolean; onSelect: () => void }) {
  const p = PATTERNS[f.pattern];
  return (
    <li id={`finding-${f.id}`} className="arrive scroll-mt-24" style={{ animationDelay: `${Math.min(n - 1, 8) * 45}ms` }}>
      <button
        onClick={onSelect}
        className={`w-full rounded-md border bg-sheet p-4 text-left transition-[border-color,box-shadow] ${active ? "border-pen shadow-[0_0_0_3px_var(--pen-soft)]" : "border-rule hover:border-ink"}`}
      >
        <div className="flex items-start gap-3">
          <span className="grid h-6 min-w-6 shrink-0 place-items-center rounded-full bg-pen px-1 text-xs font-bold text-white tabular-nums">{n}</span>
          <div className="min-w-0">
            <p className="text-sm text-steel">
              {p.name}, page {f.stepIndex + 1}
            </p>
            <p className="font-semibold leading-snug">{f.title}</p>
            <p className="mt-2 border-l-2 border-hi bg-hi/25 px-2 py-1 text-sm break-words">
              “{f.evidence.slice(0, 180)}
              {f.evidence.length > 180 ? "…" : ""}”
            </p>
            {active && (
              <>
                <p className="mt-2 text-sm leading-relaxed">{f.explanation}</p>
                <p className="mt-2 text-sm leading-relaxed text-steel">
                  <span className="font-semibold text-ink">What it costs you:</span> {p.harm}
                </p>
              </>
            )}
            <p className="mt-2 text-xs text-steel">
              {SEVERITY[f.severity]}, found by {f.source === "ai" ? "Gemini" : "a rule check"}.{!active && " Select for details."}
            </p>
          </div>
        </div>
      </button>
    </li>
  );
}

function CopyButton({ text, label, done, primary }: { text: string | (() => string); label: string; done: string; primary?: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        await navigator.clipboard.writeText(typeof text === "function" ? text() : text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className={primary ? "rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-ink/90" : "btn-quiet"}
      aria-live="polite"
    >
      {copied ? done : label}
    </button>
  );
}

const noSubscribe = () => () => {};

function ComplaintPanel({ url, findings, steps, trueCost, reportId }: { url: string; findings: Finding[]; steps: StepSnapshot[]; trueCost?: TrueCost | null; reportId?: string }) {
  const [j, setJ] = useState<Jurisdiction>("in");
  // The page's own address is only known in the browser.
  const origin = useSyncExternalStore(
    noSubscribe,
    () => window.location.origin,
    () => "",
  );
  const reportUrl = reportId && origin ? `${origin}/r/${reportId}` : undefined;
  const text = useMemo(
    () =>
      buildComplaint({
        url,
        findings,
        steps,
        jurisdiction: j,
        date: new Date(),
        trueCost,
        reportUrl,
      }),
    [url, findings, steps, j, trueCost, reportUrl],
  );
  const whatsapp = useMemo(() => whatsAppLink(buildWhatsAppText({ url, findings, trueCost, reportUrl, date: new Date() })), [url, findings, trueCost, reportUrl]);
  const info = JURISDICTIONS[j];

  const download = () => {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `complaint-${hostOf(url)}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <section className="mt-16 grid gap-8 border-t border-rule pt-10 lg:grid-cols-[minmax(0,1fr)_400px]" aria-labelledby="complaint-heading">
      <div className="min-w-0">
        <p className="font-pen text-2xl font-bold text-pen">now, do something about it</p>
        <h2 id="complaint-heading" className="text-[clamp(1.6rem,5vw,1.9rem)] font-extrabold tracking-tight">
          Report it
        </h2>
        <p className="mt-2 max-w-[62ch] text-steel">A complaint letter built from the evidence above, citing the rule each practice breaks. Add your name and send it.</p>
        <textarea
          readOnly
          value={text}
          className="mt-5 h-[320px] w-full resize-y rounded-md border border-rule bg-sheet p-4 font-sans text-sm leading-relaxed sm:h-[420px] sm:p-5"
          aria-label="Complaint letter"
        />
      </div>
      <div className="no-print lg:pt-16">
        <label className="block text-sm font-semibold" htmlFor="jurisdiction">
          Where are you?
        </label>
        <select id="jurisdiction" value={j} onChange={(e) => setJ(e.target.value as Jurisdiction)} className="mt-2 w-full rounded-md border border-rule bg-sheet px-3 py-2">
          {(Object.keys(JURISDICTIONS) as Jurisdiction[]).map((k) => (
            <option key={k} value={k}>
              {JURISDICTIONS[k].name}
            </option>
          ))}
        </select>
        <div className="mt-4 flex flex-wrap gap-2">
          <CopyButton text={text} label="Copy letter" done="Copied" primary />
          <button onClick={download} className="btn-quiet">
            Download letter
          </button>
        </div>
        {j === "in" && (
          <div className="mt-8 rounded-md border border-rule bg-sheet p-4">
            <h3 className="font-bold">Complain in one tap</h3>
            <p className="mt-1 text-sm text-steel">Opens WhatsApp with a short complaint to the National Consumer Helpline, ready to send. Check it, then press send yourself.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={whatsapp} target="_blank" rel="noreferrer" className="press inline-flex items-center gap-2 rounded-md bg-clean px-4 py-2 text-sm font-semibold text-white">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
                  <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
                </svg>
                Send to helpline on WhatsApp
              </a>
              <a href="tel:1915" className="btn-quiet">
                Call 1915
              </a>
            </div>
          </div>
        )}
        <h3 className="mt-8 text-sm font-semibold">{j === "in" ? "Where else to take it" : "Send it to"}</h3>
        <ul className="mt-2 space-y-3 text-sm">
          {info.where.map((w) => (
            <li key={w.label}>
              {w.href ? (
                <a href={w.href} target="_blank" rel="noreferrer" className="underline decoration-pen decoration-2 underline-offset-4 hover:text-pen">
                  {w.label}
                </a>
              ) : (
                <span className="font-medium">{w.label}</span>
              )}
              {w.note && <span className="mt-0.5 block text-steel">{w.note}</span>}
            </li>
          ))}
        </ul>
        {reportId && (
          <div className="mt-8 rounded-md border border-rule bg-sheet p-4 text-sm">
            <h3 className="font-semibold">Run this site?</h3>
            <p className="mt-1 text-steel">Get the findings laid out by the 13 items of India’s guidelines, with what to change, as a starting point for your own audit.</p>
            <a href={`/api/audit/${reportId}?format=md`} download className="mt-3 inline-block font-semibold underline decoration-pen decoration-2 underline-offset-4 hover:text-pen">
              Download self-audit draft
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

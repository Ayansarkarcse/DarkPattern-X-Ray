"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AgentAction, Finding, ScanEvent, ScanReport, StepSnapshot } from "@/lib/types";
import { ScanView, type Phase } from "./scan/ScanView";
import { Specimen } from "./Specimen";

/** Home page: the hero form, then the live scan once one starts. */
export function Scanner() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<Mode>("checkout");
  const [phase, setPhase] = useState<Phase | "idle">("idle");
  const [target, setTarget] = useState("");
  const [status, setStatus] = useState("");
  const [steps, setSteps] = useState<StepSnapshot[]>([]);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [actions, setActions] = useState<AgentAction[]>([]);
  const [report, setReport] = useState<ScanReport | null>(null);
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const clear = useCallback(() => {
    abortRef.current?.abort();
    setSteps([]);
    setFindings([]);
    setActions([]);
    setReport(null);
    setError("");
    setStatus("");
  }, []);

  const start = useCallback(
    async (url: string, scanMode: Mode = "checkout") => {
      clear();
      setMode(scanMode);
      const abort = new AbortController();
      abortRef.current = abort;
      setTarget(url);
      setPhase("scanning");
      setStatus("Connecting to the scanner");
      window.scrollTo({ top: 0, behavior: "smooth" });

      let res: Response;
      try {
        res = await fetch("/api/scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url, mode: scanMode }),
          signal: abort.signal,
        });
      } catch {
        if (!abort.signal.aborted) {
          setError("Couldn’t reach the scanner. Check your connection and try again.");
          setPhase("error");
        }
        return;
      }
      if (!res.ok || !res.body) {
        const body = await res.json().catch(() => ({}));
        setError(body.error ?? `The scanner returned an error (${res.status}).`);
        setPhase("error");
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let finished = false;
      const handle = (ev: ScanEvent) => {
        switch (ev.type) {
          case "status":
            setStatus(ev.message);
            break;
          case "step":
            setSteps((s) => [...s, ev.step]);
            break;
          case "price":
            setSteps((s) => s.map((st) => (st.index === ev.stepIndex ? { ...st, price: ev.price } : st)));
            break;
          case "fair":
            setSteps((s) => s.map((st) => (st.index === ev.stepIndex ? { ...st, fairScreenshot: ev.screenshot } : st)));
            break;
          case "finding":
            setFindings((fs) => [...fs, ev.finding]);
            break;
          case "action":
            setActions((a) => [...a, { stepIndex: ev.stepIndex, description: ev.description, kind: ev.kind, box: ev.box }]);
            setStatus(ev.description);
            break;
          case "done":
            finished = true;
            setReport(ev.report);
            setPhase("done");
            setStatus("");
            if (ev.report.id) window.history.replaceState(null, "", `/r/${ev.report.id}`);
            break;
          case "error":
            finished = true;
            setError(ev.message);
            setPhase("error");
            break;
        }
      };
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let nl: number;
          while ((nl = buffer.indexOf("\n")) >= 0) {
            const line = buffer.slice(0, nl).trim();
            buffer = buffer.slice(nl + 1);
            if (line) handle(JSON.parse(line) as ScanEvent);
          }
        }
      } catch {
        if (abort.signal.aborted) return;
      }
      if (!finished && !abort.signal.aborted) {
        setError("The scan stopped before it finished. Try again, or try a different page on the site.");
        setPhase("error");
      }
    },
    [clear],
  );

  // The browser extension opens "/?scan=<url>" to start a full agent scan; add "&mode=membership" or "&mode=cancel".
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const url = params.get("scan");
    if (!url) return;
    // Clear the address only once the scan starts: React runs this effect twice in development,
    // and clearing it straight away left the second run with nothing to scan.
    const t = setTimeout(() => {
      window.history.replaceState(null, "", "/");
      const m = params.get("mode");
      void start(url, m === "cancel" || m === "membership" ? m : "checkout");
    }, 0);
    return () => clearTimeout(t);
  }, [start]);

  useEffect(() => () => abortRef.current?.abort(), []);

  if (phase === "idle") return <Hero input={input} setInput={setInput} mode={mode} setMode={setMode} onScan={(url) => start(url, mode)} />;

  return (
    <ScanView
      phase={phase}
      target={target}
      status={status}
      error={error}
      steps={steps}
      findings={findings}
      actions={actions}
      report={report}
      onNewScan={() => {
        clear();
        setPhase("idle");
        window.history.replaceState(null, "", "/");
      }}
      onRetry={() => start(target, mode)}
    />
  );
}

type Mode = "checkout" | "membership" | "cancel";

const MODES: { id: Mode; label: string }[] = [
  { id: "checkout", label: "Buying something" },
  { id: "membership", label: "Buying a membership" },
  { id: "cancel", label: "Cancelling a membership" },
];
/** The demo-store page each mode starts on. */
const DEMO_PATH: Record<Mode, string> = { checkout: "", membership: "/membership", cancel: "/account" };

function Hero({ input, setInput, mode, setMode, onScan }: { input: string; setInput: (v: string) => void; mode: Mode; setMode: (m: Mode) => void; onScan: (url: string) => void }) {
  const cancel = mode === "cancel";
  const member = mode === "membership";
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 pt-12 pb-20 md:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:pt-16 lg:pb-24">
      <div>
        <h1 className="max-w-[13ch] text-[clamp(2.7rem,6.2vw,4.9rem)] leading-[0.96] font-extrabold tracking-[-0.035em]">See the tricks a website plays on you.</h1>
        <p className="mt-6 max-w-[50ch] text-lg leading-relaxed text-steel">
          Paste a shopping, travel or subscription site. An agent shops it like a real customer, stops before paying, and circles every manipulative design it finds.
        </p>
        <fieldset className="mt-9 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <legend className="sr-only">What should the agent try?</legend>
          <span className="text-steel">Check what happens when</span>
          <span className="inline-flex rounded-md border border-rule bg-sheet p-0.5">
            {MODES.map((m) => (
              <label key={m.id} className={`cursor-pointer rounded px-3 py-1.5 font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-pen ${mode === m.id ? "bg-ink text-white" : "text-steel hover:text-ink"}`}>
                <input type="radio" name="mode" value={m.id} checked={mode === m.id} onChange={() => setMode(m.id)} className="sr-only" />
                {m.label}
              </label>
            ))}
          </span>
        </fieldset>
        <form
          className="mt-3 flex max-w-xl flex-col gap-2 rounded-lg border-2 border-ink bg-sheet p-1.5 shadow-[4px_4px_0_var(--ink)] sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            if (input.trim()) onScan(input.trim());
          }}
        >
          <label htmlFor="url" className="sr-only">
            Website address
          </label>
          <input
            id="url"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={cancel ? "Paste a membership or account page" : member ? "Paste a membership or plans page" : "Paste a product or checkout page"}
            inputMode="url"
            autoComplete="url"
            className="min-w-0 flex-1 rounded-md bg-transparent px-3 py-3 text-lg placeholder:text-steel/70 focus-visible:outline-none"
          />
          <button
            type="submit"
            className="rounded-md bg-pen px-6 py-3 text-lg font-bold text-white transition hover:brightness-95 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!input.trim()}
          >
            Scan site
          </button>
        </form>
        <p className="mt-5 text-sm leading-relaxed text-steel">
          No site in mind? Try{" "}
          <button className="font-semibold text-ink underline decoration-pen decoration-2 underline-offset-4 hover:text-pen" onClick={() => onScan(`${window.location.origin}/demo/shop${DEMO_PATH[mode]}`)}>
            MegaDeal Bazaar
          </button>
          , a store built to be shady, or{" "}
          <button className="font-semibold text-ink underline decoration-clean decoration-2 underline-offset-4 hover:text-clean" onClick={() => onScan(`${window.location.origin}/demo/fair${DEMO_PATH[mode]}`)}>
            Plainly Store
          </button>
          , its honest twin.
        </p>
        <p className="mt-8 max-w-[52ch] border-l-2 border-rule pl-4 text-sm leading-relaxed text-steel">
          {cancel
            ? "The agent counts every click, discount screen and required question between you and the exit. Most real sites need you to log in first, which the agent never does."
            : member
              ? "The agent goes as far as the payment page and reads the terms on the way, including small print, collapsed sections and the linked terms page, then lists what joining really commits you to."
              : "The agent never pays, never types card or UPI details, and fills forms with obviously fake test data."}
        </p>
      </div>
      <Specimen />
    </section>
  );
}

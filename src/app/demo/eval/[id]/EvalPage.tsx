"use client";

import { useEffect, useRef } from "react";

/** Renders a test-set page. Elements with data-countdown="<seconds>" tick down like a real sale timer. */
export function EvalPage({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const clocks = [...(ref.current?.querySelectorAll<HTMLElement>("[data-countdown]") ?? [])];
    let left = clocks.map((c) => Number(c.dataset.countdown) || 300);
    const t = setInterval(() => {
      left = left.map((s) => (s <= 1 ? 300 : s - 1));
      clocks.forEach((c, i) => (c.textContent = `${String(Math.floor(left[i] / 60)).padStart(2, "0")}:${String(left[i] % 60).padStart(2, "0")}`));
    }, 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <p className="mb-6 text-xs text-slate-500">Test page for measuring DarkPattern X-Ray. Nothing here is for sale.</p>
      <div ref={ref} dangerouslySetInnerHTML={{ __html: html }} />
    </main>
  );
}

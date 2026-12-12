"use client";

import { useState } from "react";
import { RedPen, type Mark } from "./RedPen";

const W = 560;
const H = 410;

const SWEEP_MS = 1900;
const SWEEP_START = 200;

const base: Mark[] = [
  { key: "spec-1", number: 1, label: "ticked for you", box: { x: 44, y: 120, w: 216, h: 26 }, labelAt: { x: 276, y: 120 } },
  { key: "spec-2", number: 2, label: "fees appear only now", box: { x: 44, y: 156, w: 472, h: 56 }, labelAt: { x: 300, y: 214 } },
  { key: "spec-3", number: 3, label: "₹299/mo, in grey", box: { x: 44, y: 300, w: 326, h: 34 }, labelAt: { x: 382, y: 300 } },
  { key: "spec-4", number: 4, label: "resets to 05:00", box: { x: 386, y: 40, w: 132, h: 28 }, labelAt: { x: 352, y: 6 } },
];

// Each mark is drawn as the beam passes over it.
const marks: Mark[] = base.map((m) => ({ ...m, delay: SWEEP_START + ((m.box.y + m.box.h / 2) / H) * SWEEP_MS * 0.9 }));

/** A marked-up checkout summary: what a finished X-Ray looks like. The beam sweeps once, then the pen marks it up. */
export function Specimen() {
  const [run, setRun] = useState(0);
  return (
    <figure className="relative">
      <div className="relative rotate-[0.6deg] rounded-md border border-rule bg-sheet shadow-[0_1px_0_var(--rule),0_18px_40px_-24px_rgb(20_33_61/0.45)] transition-transform duration-500 hover:rotate-0">
        <RedPen key={run} width={W} height={H} marks={marks}>
          <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="img" aria-label="A checkout summary with four manipulative details circled in red">
            <g fontFamily="system-ui, sans-serif" fill="#1f2937">
              <text x="44" y="62" fontSize="20" fontWeight="700">Order summary</text>
              <rect x="386" y="40" width="132" height="28" rx="14" fill="#fee2e2" />
              <text x="452" y="59" fontSize="13" fill="#b91c1c" textAnchor="middle" fontWeight="600">Reserved 04:59</text>

              <text x="44" y="104" fontSize="15">Pulse X2 Wireless Earbuds</text>
              <text x="516" y="104" fontSize="15" textAnchor="end">₹1,999</text>

              <rect x="46" y="124" width="16" height="16" rx="3" fill="#2563eb" />
              <path d="M49 132 l4 4 l7 -8" stroke="white" strokeWidth="2.2" fill="none" />
              <text x="72" y="138" fontSize="15">Device Protection Plan</text>
              <text x="516" y="138" fontSize="15" textAnchor="end">₹149</text>

              <text x="44" y="176" fontSize="15">Convenience fee</text>
              <text x="516" y="176" fontSize="15" textAnchor="end">₹49</text>
              <text x="44" y="204" fontSize="15">Platform fee</text>
              <text x="516" y="204" fontSize="15" textAnchor="end">₹19</text>

              <line x1="44" y1="232" x2="516" y2="232" stroke="#e5e7eb" />
              <text x="44" y="266" fontSize="17" fontWeight="700">Total</text>
              <text x="516" y="266" fontSize="17" fontWeight="700" textAnchor="end">₹2,216</text>

              <text x="44" y="314" fontSize="10" fill="#b6bcc6">MegaDeal Plus trial included. ₹299/month after 30 days,</text>
              <text x="44" y="328" fontSize="10" fill="#b6bcc6">renews automatically unless cancelled 48 hours before renewal.</text>

              <rect x="44" y="352" width="472" height="40" rx="8" fill="#e4572e" />
              <text x="280" y="377" fontSize="15" fill="white" textAnchor="middle" fontWeight="600">Continue to payment</text>
            </g>
          </svg>
        </RedPen>
        <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-md" aria-hidden>
          <span key={`beam-${run}`} className="xray-beam once" />
        </span>
      </div>
      <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm text-steel">
        <span>A checkout after an X-Ray: four tricks in one order summary.</span>
        <button type="button" onClick={() => setRun((n) => n + 1)} className="font-pen text-lg font-bold text-pen hover:underline">
          run it again
        </button>
      </figcaption>
    </figure>
  );
}

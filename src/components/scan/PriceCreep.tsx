"use client";

import { useState } from "react";
import { money } from "@/lib/format";
import { CountUp } from "@/components/CountUp";
import type { StepSnapshot, TrueCost } from "@/lib/types";

function niceMax(v: number) {
  const pow = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * pow >= v) return m * pow;
  return 10 * pow;
}

/**
 * What the shopper would pay at each page, against the price they were first
 * shown. Bars start at zero so the increase is shown at its true size.
 */
export function PriceCreep({ steps, trueCost, stepName }: { steps: StepSnapshot[]; trueCost: TrueCost; stepName: (s: StepSnapshot) => string }) {
  const [hover, setHover] = useState<number | null>(null);
  const cur = trueCost.currency;
  const points = steps.map((s) => ({
    index: s.index,
    name: stepName(s),
    value: s.index === 0 ? (s.price?.total ?? s.price?.headline ?? trueCost.advertised) : (s.price?.total ?? null),
  }));
  const max = niceMax(Math.max(trueCost.payable, trueCost.advertised) * 1.08);
  const extra = trueCost.payable - trueCost.advertised;
  const pct = Math.round((extra / trueCost.advertised) * 100);

  const W = 320;
  const H = 150;
  const top = 18;
  const bottom = 22;
  const plotH = H - top - bottom;
  const gutter = 66;
  const plotW = W - gutter;
  const band = plotW / Math.max(points.length, 1);
  const barW = Math.min(24, band * 0.5);
  const y = (v: number) => top + plotH - (v / max) * plotH;
  const lastWithValue = [...points].reverse().find((p) => p.value != null)?.index;
  // Name each run of same-named pages once ("Product … Cart"), and skip a name with no room beside the last one.
  const LABEL_ROOM = 46;
  const labelled: { p: (typeof points)[number]; i: number }[] = [];
  points.forEach((p, i) => {
    if (i > 0 && p.name === points[i - 1].name) return;
    const prev = labelled[labelled.length - 1];
    if (prev && band * (i - prev.i) < LABEL_ROOM) return;
    labelled.push({ p, i });
  });

  return (
    <div>
      <p className="text-sm text-steel">The price you were shown</p>
      <p className="mt-1 text-[1.65rem] leading-tight font-bold tracking-tight">
        {money(trueCost.advertised, cur)} <span className="font-normal text-steel">became</span>{" "}
        <CountUp className="text-pen" value={trueCost.payable} currency={cur} duration={1200} />
      </p>
      <p className="mt-1 text-sm">
        {money(extra, cur)} more, <span className="font-semibold">{pct}% above</span> the advertised price.
      </p>

      <div className="relative mt-4">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible" role="img" aria-label={`Total price by page, from ${money(trueCost.advertised, cur)} to ${money(trueCost.payable, cur)}`}>
          {[0, max / 2, max].map((g) => (
            <line key={g} x1={0} x2={plotW} y1={y(g)} y2={y(g)} stroke="var(--rule)" strokeWidth={1} />
          ))}
          {points.map((p, i) => {
            if (p.value == null) return null;
            const x = band * i + band / 2 - barW / 2;
            const yy = y(p.value);
            const h = top + plotH - yy;
            const r = Math.min(4, h);
            const isLast = p.index === lastWithValue;
            return (
              <path
                key={p.index}
                d={`M ${x} ${top + plotH} L ${x} ${yy + r} Q ${x} ${yy} ${x + r} ${yy} L ${x + barW - r} ${yy} Q ${x + barW} ${yy} ${x + barW} ${yy + r} L ${x + barW} ${top + plotH} Z`}
                fill={isLast ? "var(--pen)" : "var(--ink)"}
                opacity={hover === null || hover === i ? 1 : 0.45}
                className="bar-grow"
                style={{ animationDelay: `${150 + i * 140}ms`, transition: "opacity .15s" }}
              />
            );
          })}
          {/* Advertised price reference: dashed, secondary colour, named at its end. */}
          <line className="fade-late" style={{ animationDelay: "100ms" }} x1={0} x2={plotW + 4} y1={y(trueCost.advertised)} y2={y(trueCost.advertised)} stroke="var(--steel)" strokeWidth={1.5} strokeDasharray="6 4" />
          <text x={plotW + 8} y={y(trueCost.advertised) - 2} fontSize={10.5} fill="var(--steel)">
            Advertised
          </text>
          <text x={plotW + 8} y={y(trueCost.advertised) + 11} fontSize={10.5} fontWeight={600} fill="var(--steel)">
            {money(trueCost.advertised, cur)}
          </text>
          {lastWithValue != null && (
            <text
              x={band * points.findIndex((p) => p.index === lastWithValue) + band / 2}
              y={y(trueCost.payable) - 6}
              textAnchor="middle"
              fontSize={11}
              fontWeight={700}
              fill="var(--ink)"
              className="fade-late"
              style={{ animationDelay: `${300 + points.length * 140}ms` }}
            >
              {money(trueCost.payable, cur)}
            </text>
          )}
          {labelled.map(({ p, i }) => (
            <text key={`l${p.index}`} x={band * i + band / 2} y={H - 6} textAnchor="middle" fontSize={10.5} fill="var(--steel)" className="capitalize">
              {p.name.length > 10 ? `${p.name.slice(0, 9)}…` : p.name}
            </text>
          ))}
          {/* Hit targets bigger than the bars. */}
          {points.map((p, i) => (
            <rect
              key={`h${p.index}`}
              x={band * i}
              y={0}
              width={band}
              height={H}
              fill="transparent"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            />
          ))}
        </svg>
        {hover !== null && (
          <div
            className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full rounded-md bg-ink px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-lg"
            style={{ left: `${((band * hover + band / 2) / W) * 100}%` }}
          >
            <span className="capitalize">
              Page {hover + 1}, {points[hover].name}
            </span>
            <br />
            <span className="font-semibold">{points[hover].value != null ? money(points[hover].value!, cur) : "No total shown"}</span>
          </div>
        )}
      </div>

      <table className="sr-only">
        <caption>Total price at each page</caption>
        <tbody>
          {points.map((p) => (
            <tr key={p.index}>
              <th scope="row">
                Page {p.index + 1}, {p.name}
              </th>
              <td>{p.value != null ? money(p.value, cur) : "not shown"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

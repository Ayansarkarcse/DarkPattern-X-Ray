"use client";

import type { Box } from "@/lib/types";

export interface Mark {
  key: string;
  number: number;
  label: string;
  box: Box;
  active?: boolean;
  /** Where to put the label, in content pixels. Defaults to just above the box. */
  labelAt?: { x: number; y: number };
  /** Milliseconds before the pen starts drawing this mark. */
  delay?: number;
}

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h;
}

/** A hand-drawn loop around a box: an ellipse that overshoots its start, like a real pen. */
function loopPath(b: Box, seed: number) {
  const r = rng(seed);
  const wide = b.w > 520 || b.w / Math.max(b.h, 1) > 9;
  if (wide) {
    // Long banners get a rough bracket box instead of a giant oval.
    const p = 6;
    const j = () => (r() - 0.5) * 6;
    const x0 = b.x - p, y0 = b.y - p, x1 = b.x + b.w + p, y1 = b.y + b.h + p;
    return `M ${x0 + 14 + j()} ${y0 + j()} L ${x1 + j()} ${y0 + j()} L ${x1 + j()} ${y1 + j()} L ${x0 + j()} ${y1 + j()} L ${x0 + j()} ${y0 + 10 + j()} L ${x0 + 30 + j()} ${y0 - 3 + j()}`;
  }
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const rx = b.w / 2 + Math.min(Math.max(12, b.w * 0.08), 22);
  const ry = b.h / 2 + Math.max(10, b.h * 0.25);
  const start = r() * Math.PI * 2;
  const sweep = Math.PI * 2 + 0.45;
  const tilt = (r() - 0.5) * 0.08;
  const n = 48;
  let d = "";
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = start + sweep * t;
    const wob = 1 + (r() - 0.5) * 0.035 + t * 0.06;
    const x = cx + Math.cos(a) * rx * wob;
    const y = cy + Math.sin(a) * ry * wob + Math.cos(a) * rx * tilt;
    d += `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return d;
}

/** Puts each label above its mark, nudging it down when it would land on an earlier label. */
function placeLabels(marks: Mark[], width: number) {
  const LINE = Math.max(26, width * 0.028);
  const placed: { m: Mark; left: number; top: number }[] = [];
  for (const m of marks) {
    const left = m.labelAt?.x ?? Math.min(Math.max(m.box.x - 10, 0), width * 0.78);
    let top = m.labelAt?.y ?? (m.box.y > 44 ? m.box.y - 40 : m.box.y + m.box.h + 10);
    if (!m.labelAt) {
      const span = m.label ? width * 0.22 : width * 0.03;
      for (let tries = 0; tries < 8; tries++) {
        const hit = placed.some((p) => Math.abs(p.top - top) < LINE && left < p.left + width * 0.22 && p.left < left + span);
        if (!hit) break;
        top += LINE;
      }
    }
    placed.push({ m, left, top });
  }
  return placed;
}

/**
 * Draws red-pen markup over a picture (a screenshot) or any content laid out
 * in the same coordinate space. Coordinates are in content pixels.
 */
export interface Click {
  key: string;
  box: Box;
  label: string;
}

export function RedPen({
  width,
  height,
  marks,
  clicks = [],
  src,
  alt,
  children,
  onMarkClick,
}: {
  width: number;
  height: number;
  marks: Mark[];
  /** Where the agent clicked on this page, drawn in ink so they never read as findings. */
  clicks?: Click[];
  src?: string;
  alt?: string;
  children?: React.ReactNode;
  onMarkClick?: (key: string) => void;
}) {
  return (
    <div className="@container relative w-full" style={{ aspectRatio: `${width} / ${height}` }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt ?? ""} className="absolute inset-0 h-full w-full select-none" draggable={false} />
      ) : (
        <div className="absolute inset-0">{children}</div>
      )}
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        {marks.map((m) => (
          <path
            key={m.key}
            d={loopPath(m.box, hash(m.key))}
            pathLength={1}
            fill="none"
            stroke="var(--pen)"
            strokeWidth={m.active ? 4 : 2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            className="pen-stroke"
            style={m.delay ? { animationDelay: `${m.delay}ms` } : undefined}
            opacity={m.active === false ? 0.35 : 1}
          />
        ))}
      </svg>
      {clicks.map((c) => {
        const cx = c.box.x + c.box.w / 2;
        const cy = c.box.y + c.box.h / 2;
        return (
          <div
            key={c.key}
            className="pointer-events-none absolute"
            style={{ left: `${(cx / width) * 100}%`, top: `${(cy / height) * 100}%` }}
            title={c.label}
          >
            <span className="absolute -left-4 -top-4 block h-8 w-8 rounded-full border-2 border-dashed border-ink bg-ink/10" />
            <svg viewBox="0 0 16 20" className="absolute left-1 top-1 h-5 w-4 drop-shadow" aria-hidden>
              <path d="M1 1 L1 16 L5 12 L8 19 L11 18 L8 11 L14 11 Z" fill="var(--ink)" stroke="white" strokeWidth="1.2" strokeLinejoin="round" />
            </svg>
            <span className="absolute top-6 left-5 rounded bg-ink px-1.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-white @max-[520px]:hidden">{c.label}</span>
          </div>
        );
      })}
      {placeLabels(marks, width).map(({ m, left, top }) => {
        return (
          <button
            key={m.key}
            type="button"
            onClick={() => onMarkClick?.(m.key)}
            className="pen-label absolute flex items-center gap-1.5 whitespace-nowrap text-left"
            style={{ left: `${(left / width) * 100}%`, top: `${(top / height) * 100}%`, animationDelay: `${(m.delay ?? 0) + 550}ms` }}
            aria-label={`Finding ${m.number}: ${m.label}`}
          >
            <span
              className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold text-white @min-[520px]:h-6 @min-[520px]:min-w-6 @min-[520px]:text-xs ${m.active ? "ring-4 ring-hi" : ""}`}
              style={{ background: "var(--pen)" }}
            >
              {m.number}
            </span>
            {m.label && <span className="rounded-sm bg-white/85 px-1 font-pen text-[clamp(11px,3.1cqw,22px)] leading-none font-bold text-pen">{m.label}</span>}
          </button>
        );
      })}
    </div>
  );
}

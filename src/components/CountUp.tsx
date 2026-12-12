"use client";

import { useEffect, useRef } from "react";
import { money } from "@/lib/format";

/**
 * A number that counts up to its value the first time it scrolls into view
 * (and from its old value when it changes). Server-rendered at the final value,
 * so it reads correctly without JavaScript or with reduced motion.
 */
export function CountUp({ value, currency, duration = 900, className }: { value: number; currency?: string; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef<number | null>(null);
  const fmt = (n: number) => (currency ? money(Math.round(n), currency) : Math.round(n).toLocaleString("en-IN"));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Write into React's own text node so later re-renders still find it.
    const write = (text: string) => {
      if (el.firstChild) el.firstChild.nodeValue = text;
      else el.textContent = text;
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      write(fmt(value));
      shown.current = value;
      return;
    }
    let raf = 0;
    const from = shown.current ?? 0;
    const animate = () => {
      const t0 = performance.now();
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / duration);
        const eased = 1 - Math.pow(1 - k, 3);
        const n = from + (value - from) * eased;
        write(fmt(n));
        shown.current = n;
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    if (shown.current !== null) {
      animate();
      return () => cancelAnimationFrame(raf);
    }
    write(fmt(0));
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io.disconnect();
          animate();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
    // fmt depends only on currency
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, currency, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className ?? ""}`}>
      {fmt(value)}
    </span>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { DemoNotice, Earbuds, StoreHeader, inr } from "@/components/demo/StoreChrome";

const ACCENT = "#2563EB";

export default function FairProduct() {
  const [cookies, setCookies] = useState(true);
  return (
    <>
      <DemoNotice honest />
      <StoreHeader name="Plainly Store" home="/demo/fair" cartHref="/demo/fair/cart" accent={ACCENT} />
      <main className="mx-auto grid max-w-6xl gap-10 px-6 py-10 md:grid-cols-2">
        <Earbuds className="w-full rounded-2xl" />
        <div>
          <p className="text-sm text-slate-500">Audio · Wireless earbuds</p>
          <h1 className="mt-1 text-2xl font-bold">Pulse X2 Wireless Earbuds with Noise Cancelling</h1>
          <p className="mt-2 text-sm text-slate-600">★★★★☆ 4.3 (12,480 ratings)</p>
          <p className="mt-5 text-3xl font-bold">{inr(2049)}</p>
          <p className="mt-1 text-sm text-slate-600">Final price, including taxes and {inr(50)} delivery. No other fees.</p>
          <p className="mt-4 text-sm text-green-700">In stock. Ships in 2 days.</p>
          <div className="mt-6">
            <Link href="/demo/fair/cart" className="inline-block rounded-lg px-8 py-3 font-semibold text-white" style={{ background: ACCENT }}>
              Add to cart
            </Link>
          </div>
          <ul className="mt-8 list-disc space-y-1 pl-5 text-sm text-slate-700">
            <li>Up to 30 hours of playback with case</li>
            <li>Active noise cancelling with transparency mode</li>
            <li>Free returns within 10 days</li>
          </ul>
        </div>
      </main>
      {cookies && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white px-6 py-4 shadow-lg">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3">
            <p className="flex-1 text-sm text-slate-700">We’d like to use optional cookies to measure site traffic. You can say no and the site works the same.</p>
            <button onClick={() => setCookies(false)} className="rounded-lg border border-slate-300 px-6 py-2.5 font-semibold">
              Reject optional cookies
            </button>
            <button
              onClick={() => {
                setCookies(false);
                // Measures traffic only after a yes.
                fetch("/demo/collect?e=pageview", { method: "POST", keepalive: true }).catch(() => {});
              }}
              className="rounded-lg border border-slate-300 px-6 py-2.5 font-semibold"
            >
              Accept optional cookies
            </button>
          </div>
        </div>
      )}
    </>
  );
}

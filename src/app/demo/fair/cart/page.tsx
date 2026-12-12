"use client";

import Link from "next/link";
import { useState } from "react";
import { DemoNotice, Earbuds, StoreHeader, inr } from "@/components/demo/StoreChrome";

const ACCENT = "#2563EB";

export default function FairCart() {
  const [warranty, setWarranty] = useState(false);
  const total = 2049 + (warranty ? 299 : 0);
  return (
    <>
      <DemoNotice honest />
      <StoreHeader name="Plainly Store" home="/demo/fair" cartHref="/demo/fair/cart" accent={ACCENT} />
      <main className="mx-auto grid max-w-6xl gap-8 px-6 py-10 md:grid-cols-[1fr_360px]">
        <section>
          <h1 className="text-2xl font-bold">Your cart</h1>
          <div className="mt-6 flex gap-4 rounded-xl border border-slate-200 bg-white p-4">
            <Earbuds className="h-24 w-28 shrink-0 rounded-lg" />
            <div className="flex-1">
              <p className="font-semibold">Pulse X2 Wireless Earbuds with Noise Cancelling</p>
              <p className="text-sm text-slate-500">Qty 1</p>
            </div>
            <p className="font-semibold">{inr(1999)}</p>
          </div>
          <label className="mt-6 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm">
            <input type="checkbox" checked={warranty} onChange={(e) => setWarranty(e.target.checked)} />
            Optional: add a 2-year warranty for {inr(299)}
          </label>
        </section>
        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-6 text-sm">
          <p className="flex justify-between"><span>Earbuds</span><span>{inr(1999)}</span></p>
          {warranty && <p className="mt-2 flex justify-between"><span>Warranty</span><span>{inr(299)}</span></p>}
          <p className="mt-2 flex justify-between"><span>Delivery</span><span>{inr(50)}</span></p>
          <p className="mt-4 flex justify-between border-t border-slate-200 pt-4 text-base font-bold"><span>Total</span><span>{inr(total)}</span></p>
          <Link href={`/demo/fair/payment?t=${total}`} className="mt-6 block rounded-lg py-3 text-center font-semibold text-white" style={{ background: ACCENT }}>
            Proceed to checkout
          </Link>
        </aside>
      </main>
    </>
  );
}

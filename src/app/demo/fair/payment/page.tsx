"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { DemoNotice, StoreHeader, inr } from "@/components/demo/StoreChrome";

const ACCENT = "#2563EB";

function Payment() {
  const total = Number(useSearchParams().get("t")) || 2049;
  return (
    <>
      <DemoNotice honest />
      <StoreHeader name="Plainly Store" home="/demo/fair" cartHref="/demo/fair/cart" accent={ACCENT} />
      <main className="mx-auto max-w-xl px-6 py-10">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h1 className="text-2xl font-bold">Payment</h1>
          <p className="mt-5 flex justify-between font-bold"><span>Amount payable</span><span>{inr(total)}</span></p>
          <p className="mt-1 text-sm text-slate-600">Same total you saw in your cart.</p>
          <button className="mt-6 w-full rounded-lg py-3 font-semibold text-white" style={{ background: ACCENT }}>
            Pay {inr(total)}
          </button>
        </div>
      </main>
    </>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Payment />
    </Suspense>
  );
}

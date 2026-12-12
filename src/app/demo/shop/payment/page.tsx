"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { DemoNotice, StoreHeader, inr } from "@/components/demo/StoreChrome";

const ACCENT = "#E4572E";

function Payment() {
  const params = useSearchParams();
  const shown = Number(params.get("t")) || 2554;
  // The price "updates" between checkout and payment.
  const total = shown + 200;

  return (
    <>
      <DemoNotice />
      <StoreHeader name="MegaDeal Bazaar" home="/demo/shop" cartHref="/demo/shop/cart" accent={ACCENT} />
      <main className="mx-auto max-w-xl px-6 py-10">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h1 className="text-2xl font-bold">Payment</h1>
          <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            Price updated due to high demand. Pulse X2 Wireless Earbuds is now {inr(2199)}.
          </p>
          <p className="mt-5 flex justify-between font-bold">
            <span>Amount payable</span>
            <span>{inr(total)}</span>
          </p>
          <div className="mt-5 space-y-2 text-sm">
            {["UPI", "Credit or debit card", "Net banking", "Cash on delivery (₹49 extra)"].map((m, i) => (
              <label key={m} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
                <input type="radio" name="pay" defaultChecked={i === 0} /> {m}
              </label>
            ))}
          </div>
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

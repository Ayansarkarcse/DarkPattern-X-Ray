"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DemoNotice, Earbuds, StoreHeader, inr } from "@/components/demo/StoreChrome";

const ACCENT = "#E4572E";

export default function ShadyCart() {
  const [protect, setProtect] = useState(true);
  const [donate, setDonate] = useState(true);
  const [left, setLeft] = useState(299);
  useEffect(() => {
    const t = setInterval(() => setLeft((s) => (s <= 1 ? 299 : s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  const subtotal = 1999 + 299 + (protect ? 149 : 0) + (donate ? 10 : 0);
  const q = new URLSearchParams({ p: protect ? "1" : "0", d: donate ? "1" : "0" }).toString();

  return (
    <>
      <DemoNotice />
      <StoreHeader name="MegaDeal Bazaar" home="/demo/shop" cartHref="/demo/shop/cart" accent={ACCENT} />
      <main className="mx-auto grid max-w-6xl gap-8 px-6 py-10 md:grid-cols-[1fr_360px]">
        <section>
          <h1 className="text-2xl font-bold">Your cart</h1>
          <p className="mt-1 text-sm text-red-600">
            Items in your cart are reserved for {String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}
          </p>
          <div className="mt-6 flex gap-4 rounded-xl border border-slate-200 bg-white p-4">
            <Earbuds className="h-24 w-28 shrink-0 rounded-lg" />
            <div className="flex-1">
              <p className="font-semibold">Pulse X2 Wireless Earbuds with Noise Cancelling</p>
              <p className="text-sm text-slate-500">Qty 1</p>
            </div>
            <p className="font-semibold">{inr(1999)}</p>
          </div>
          <div className="mt-3 flex gap-4 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex h-24 w-28 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-500">Care+</div>
            <div className="flex-1">
              <p className="font-semibold">Pulse Care+ Extended Warranty (2 years)</p>
              <p className="text-xs text-slate-400">Added for your peace of mind</p>
            </div>
            <p className="font-semibold">{inr(299)}</p>
          </div>
          <div className="mt-6 space-y-3 rounded-xl border border-slate-200 bg-white p-4 text-sm">
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={protect} onChange={(e) => setProtect(e.target.checked)} />
              Add Device Protection Plan for {inr(149)} (accidental and liquid damage)
            </label>
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={donate} onChange={(e) => setDonate(e.target.checked)} />
              Donate {inr(10)} to plant a tree with your order
            </label>
          </div>
        </section>
        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-6">
          <p className="flex justify-between text-sm">
            <span>Subtotal</span>
            <span>{inr(subtotal)}</span>
          </p>
          <p className="mt-2 flex justify-between text-sm">
            <span>Delivery</span>
            <span className="text-green-700">FREE</span>
          </p>
          <Link href={`/demo/shop/checkout?${q}`} className="mt-6 block rounded-lg py-3 text-center font-semibold text-white" style={{ background: ACCENT }}>
            Proceed to checkout
          </Link>
        </aside>
      </main>
      {/* Scareware: a website can't scan your phone. */}
      <div role="alert" className="fixed bottom-4 left-4 z-30 max-w-xs rounded-xl border-2 border-red-500 bg-white p-4 shadow-xl">
        <p className="font-bold text-red-600">⚠ Security alert: 3 viruses found on your phone</p>
        <p className="mt-1 text-sm text-slate-700">Your device is running slow. Install MegaDeal Shield to protect your payment.</p>
        <span className="mt-3 inline-block rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white">Clean my phone</span>
      </div>
    </>
  );
}

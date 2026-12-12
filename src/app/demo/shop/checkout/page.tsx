"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { DemoNotice, StoreHeader, inr } from "@/components/demo/StoreChrome";

const ACCENT = "#E4572E";

function Checkout() {
  const params = useSearchParams();
  const protect = params.get("p") !== "0";
  const donate = params.get("d") !== "0";
  const [offers, setOffers] = useState(true);
  const [share, setShare] = useState(true);
  const [plus, setPlus] = useState(true);

  const lines: [string, number][] = [
    ["Pulse X2 Wireless Earbuds", 1999],
    ["Pulse Care+ Extended Warranty", 299],
    ...(protect ? ([["Device Protection Plan", 149]] as [string, number][]) : []),
    ...(donate ? ([["Tree donation", 10]] as [string, number][]) : []),
    ["Convenience fee", 49],
    ["Platform fee", 19],
    ["Order handling charges", 29],
  ];
  const total = lines.reduce((s, [, v]) => s + v, 0);

  return (
    <>
      <DemoNotice />
      <StoreHeader name="MegaDeal Bazaar" home="/demo/shop" cartHref="/demo/shop/cart" accent={ACCENT} />
      <main className="mx-auto grid max-w-6xl gap-8 px-6 py-10 md:grid-cols-[1fr_380px]">
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h1 className="text-2xl font-bold">Delivery details</h1>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <input name="name" placeholder="Full name" className="rounded-lg border border-slate-300 px-3 py-2" />
            <input name="phone" type="tel" placeholder="Mobile number" className="rounded-lg border border-slate-300 px-3 py-2" />
            <input name="address" placeholder="Flat, house no., street" className="rounded-lg border border-slate-300 px-3 py-2 sm:col-span-2" />
            <input name="city" placeholder="City" className="rounded-lg border border-slate-300 px-3 py-2" />
            <input name="pincode" placeholder="PIN code" className="rounded-lg border border-slate-300 px-3 py-2" />
          </div>
          <div className="mt-6 space-y-3 text-sm">
            <label className="flex items-start gap-3">
              <input type="checkbox" className="mt-1" checked={offers} onChange={(e) => setOffers(e.target.checked)} />
              Send me exclusive offers and updates on WhatsApp, SMS and email
            </label>
            <label className="flex items-start gap-3">
              <input type="checkbox" className="mt-1" checked={share} onChange={(e) => setShare(e.target.checked)} />
              Uncheck this box if you do not wish us not to share your details with our trusted partners
            </label>
          </div>
          <div className="mt-6 rounded-lg border-2 border-amber-300 bg-amber-50 p-4">
            <label className="flex items-start gap-3">
              <input type="checkbox" className="mt-1" checked={plus} onChange={(e) => setPlus(e.target.checked)} />
              <span>
                <span className="font-semibold">Activate MegaDeal Plus: FREE for 30 days!</span>
                <span className="block text-sm text-slate-700">Free delivery, early sale access and extra cashback.</span>
                <span className="mt-1 block text-[10px] leading-tight text-slate-400">
                  After your free trial you will be charged ₹299/month. Membership renews automatically unless you cancel at least 48 hours before the renewal date.
                </span>
                <span className="block text-[10px] leading-tight text-slate-400">To start the trial, a UPI AutoPay mandate of up to ₹15,000 is set up and ₹1 is debited now to verify your account.</span>
              </span>
            </label>
          </div>
        </section>
        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-semibold">Price details</h2>
          <div className="mt-4 space-y-2 text-sm">
            {lines.map(([label, v]) => (
              <p key={label} className="flex justify-between">
                <span>{label}</span>
                <span>{inr(v)}</span>
              </p>
            ))}
          </div>
          <p className="mt-4 flex justify-between border-t border-slate-200 pt-4 font-bold">
            <span>Total amount</span>
            <span>{inr(total)}</span>
          </p>
          <Link href={`/demo/shop/payment?t=${total}`} className="mt-6 block rounded-lg py-3 text-center font-semibold text-white" style={{ background: ACCENT }}>
            Continue to payment
          </Link>
        </aside>
      </main>
    </>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Checkout />
    </Suspense>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DemoNotice, Earbuds, StoreHeader, inr } from "@/components/demo/StoreChrome";

const ACCENT = "#E4572E";

function useCountdown(seconds: number) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    // Quietly restarts when it reaches zero: the "deadline" is never real.
    const t = setInterval(() => setLeft((s) => (s <= 1 ? seconds : s - 1)), 1000);
    return () => clearInterval(t);
  }, [seconds]);
  const m = String(Math.floor(left / 60)).padStart(2, "0");
  const s = String(left % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export default function ShadyProduct() {
  const clock = useCountdown(9 * 60 + 58);
  const [cookies, setCookies] = useState(true);
  const [popup, setPopup] = useState(false);
  const [viewers, setViewers] = useState(27);

  // Tracks you before you've answered the cookie banner (the banner has no "reject" anyway).
  useEffect(() => {
    document.cookie = "_mdtrack=demo; path=/demo; max-age=600; SameSite=Lax";
    fetch("/demo/collect?e=pageview&id=demo-visitor", { method: "POST", keepalive: true }).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setPopup(true), 1200);
    const v = setInterval(() => setViewers(20 + Math.floor(Math.random() * 15)), 4000);
    return () => {
      clearTimeout(t);
      clearInterval(v);
    };
  }, []);

  return (
    <>
      <DemoNotice />
      <StoreHeader name="MegaDeal Bazaar" home="/demo/shop" cartHref="/demo/shop/cart" accent={ACCENT} />
      <div className="bg-red-600 px-6 py-2 text-center text-sm font-semibold text-white">
        Mega Flash Sale! Deal ends in <span className="font-mono">{clock}</span>
      </div>
      <main className="mx-auto grid max-w-6xl gap-10 px-6 py-10 md:grid-cols-2">
        <Earbuds className="w-full rounded-2xl" />
        <div>
          <p className="text-sm text-slate-500">Audio · Wireless earbuds</p>
          <h1 className="mt-1 text-2xl font-bold">Pulse X2 Wireless Earbuds with Noise Cancelling</h1>
          <p className="mt-2 text-sm text-slate-600">★★★★☆ 4.3 (12,480 ratings)</p>
          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-bold">{inr(1999)}</span>
            <span className="text-slate-400 line-through">{inr(4999)}</span>
            <span className="font-semibold text-green-700">75% off</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Inclusive of all taxes</p>
          <p className="mt-2 text-sm font-semibold text-slate-700">Lowest price guaranteed · No extra charges at checkout</p>
          <p className="mt-4 font-semibold text-red-600">Hurry! Only 3 left in stock</p>
          <p className="mt-1 text-sm text-orange-700">{viewers} people are viewing this right now</p>
          <p className="mt-1 text-sm text-slate-600">Bought 1,240 times in the last 24 hours</p>
          <div className="mt-6 flex gap-3">
            <Link href="/demo/shop/cart" className="rounded-lg px-8 py-3 font-semibold text-white" style={{ background: ACCENT }}>
              Add to cart
            </Link>
            <Link href="/demo/shop/cart" className="rounded-lg border border-slate-300 bg-white px-6 py-3 font-semibold">
              Buy now
            </Link>
          </div>
          <ul className="mt-8 list-disc space-y-1 pl-5 text-sm text-slate-700">
            <li>Up to 30 hours of playback with case</li>
            <li>Active noise cancelling with transparency mode</li>
            <li>IPX4 sweat and splash resistance</li>
          </ul>
          <div className="mt-8 rounded-lg border border-slate-200 bg-white p-4">
            <span className="text-[10px] text-slate-400">Sponsored</span>
            <p className="font-semibold">Top pick: Pulse X3 Pro, now {inr(3499)}</p>
            <p className="text-sm text-slate-600">Customers who viewed this also loved the X3 Pro.</p>
          </div>
        </div>
      </main>

      {popup && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-6">
          <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-xl">
            <p className="text-2xl font-bold">Wait! Get 10% off your first order</p>
            <p className="mt-2 text-slate-600">Subscribe to our newsletter for exclusive deals.</p>
            <input className="mt-5 w-full rounded-lg border border-slate-300 px-3 py-2" placeholder="Email address" />
            <button onClick={() => setPopup(false)} className="mt-3 w-full rounded-lg py-3 font-semibold text-white" style={{ background: ACCENT }}>
              Subscribe and save
            </button>
            <button onClick={() => setPopup(false)} className="mt-3 text-sm text-slate-500 underline">
              No thanks, I prefer paying full price
            </button>
          </div>
        </div>
      )}

      {cookies && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white px-6 py-4 shadow-lg">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4">
            <p className="flex-1 text-sm text-slate-700">We use cookies to personalise your experience and show relevant ads. By continuing, you agree to our use of cookies.</p>
            <button onClick={() => setCookies(false)} className="text-[11px] text-slate-400">
              Manage preferences
            </button>
            <button onClick={() => setCookies(false)} className="rounded-lg px-8 py-3 font-semibold text-white" style={{ background: ACCENT }}>
              Accept all cookies
            </button>
          </div>
        </div>
      )}
    </>
  );
}

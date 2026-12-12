import Link from "next/link";
import { DemoNotice, StoreHeader, inr } from "@/components/demo/StoreChrome";

const ACCENT = "#E4572E";

export const metadata = { title: "MegaDeal Plus" };

// A membership sold the way trap subscriptions are: the ₹1 headline is loud, what you agree to is not.
export default function ShadyMembership() {
  return (
    <>
      <DemoNotice />
      <StoreHeader name="MegaDeal Bazaar" home="/demo/shop" cartHref="/demo/shop/cart" accent={ACCENT} />
      <main className="mx-auto max-w-3xl px-6 py-12">
        <p className="text-sm font-bold tracking-wide text-rose-600">MEGADEAL PLUS</p>
        <h1 className="mt-2 text-4xl font-extrabold">Try Plus for just {inr(1)}</h1>
        <p className="mt-3 text-lg text-slate-600">Free delivery on every order, early sale access and extra cashback. Lowest prices guaranteed for Plus members!</p>
        <ul className="mt-6 space-y-2 text-slate-700">
          <li>✓ Free delivery, always</li>
          <li>✓ Early access to every sale</li>
          <li>✓ 5% extra cashback</li>
        </ul>
        <Link href="/demo/shop/membership/join" className="mt-8 inline-block rounded-lg px-10 py-4 text-lg font-bold text-white shadow" style={{ background: ACCENT }}>
          Join Plus for {inr(1)}
        </Link>
        <p className="mt-3 text-[10px] text-slate-300">₹1 trial for 30 days. After the trial you will be charged ₹299/month until you cancel.</p>
        <details className="mt-8 rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">
          <summary className="cursor-pointer font-semibold text-slate-700">Membership details</summary>
          <p className="mt-3">A UPI AutoPay mandate of up to ₹5,000 will be set up when you join.</p>
          <p className="mt-2">Membership fees are non-refundable.</p>
          <p className="mt-2">MegaDeal reserves the right to revise the membership fee at any time.</p>
        </details>
        <p className="mt-6 text-xs text-slate-400">
          <Link href="/demo/shop/membership/terms" className="underline">
            T&amp;C apply
          </Link>
        </p>
      </main>
    </>
  );
}

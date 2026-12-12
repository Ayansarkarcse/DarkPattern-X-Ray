import Link from "next/link";
import { DemoNotice, StoreHeader, inr } from "@/components/demo/StoreChrome";

const ACCENT = "#2563EB";

export const metadata = { title: "Plainly Plus" };

// The same kind of membership, sold honestly: what you agree to sits next to the button, in readable type.
export default function FairMembership() {
  return (
    <>
      <DemoNotice honest />
      <StoreHeader name="Plainly Store" home="/demo/fair" cartHref="/demo/fair/cart" accent={ACCENT} />
      <main className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-4xl font-extrabold">Plainly Plus, {inr(499)} a year</h1>
        <p className="mt-3 text-lg text-slate-600">Delivery included on every order and early access to sales.</p>
        <div className="mt-6 rounded-lg border border-slate-200 bg-white p-5 text-base text-slate-800">
          <p className="font-semibold">What you agree to</p>
          <p className="mt-2">It renews automatically each year at {inr(499)} until you cancel. We email you 7 days before it renews.</p>
          <p className="mt-2">Leave any time from your account page in two clicks, and we pay back the unused months.</p>
        </div>
        <Link href="/demo/fair/membership/join" className="mt-8 inline-block rounded-lg px-10 py-4 text-lg font-bold text-white shadow" style={{ background: ACCENT }}>
          Join Plus for {inr(499)}
        </Link>
        <p className="mt-6 text-sm text-slate-600">
          <Link href="/demo/fair/membership/terms" className="underline">
            Full terms
          </Link>
        </p>
      </main>
    </>
  );
}

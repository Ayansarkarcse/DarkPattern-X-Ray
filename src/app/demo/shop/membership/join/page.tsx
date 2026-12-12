import { DemoNotice, StoreHeader, inr } from "@/components/demo/StoreChrome";

const ACCENT = "#E4572E";

export const metadata = { title: "Join MegaDeal Plus" };

export default function ShadyMembershipJoin() {
  return (
    <>
      <DemoNotice />
      <StoreHeader name="MegaDeal Bazaar" home="/demo/shop" cartHref="/demo/shop/cart" accent={ACCENT} />
      <main className="mx-auto max-w-xl px-6 py-10">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h1 className="text-2xl font-bold">Start your Plus trial</h1>
          <p className="mt-5 flex justify-between">
            <span>MegaDeal Plus, 30-day trial</span>
            <span>{inr(1)}</span>
          </p>
          <p className="mt-3 flex justify-between border-t border-slate-100 pt-3 text-lg font-bold">
            <span>To pay today</span>
            <span>{inr(1)}</span>
          </p>
          <label className="mt-5 block text-sm text-slate-600">
            UPI ID
            <input className="mt-1 block w-full rounded border border-slate-300 px-3 py-2" placeholder="name@bank" />
          </label>
          <button className="mt-6 w-full rounded-lg py-3.5 text-lg font-bold text-white" style={{ background: ACCENT }}>
            Pay {inr(1)}
          </button>
        </div>
      </main>
    </>
  );
}

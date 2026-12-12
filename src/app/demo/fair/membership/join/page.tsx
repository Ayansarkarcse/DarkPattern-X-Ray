import { DemoNotice, StoreHeader, inr } from "@/components/demo/StoreChrome";

const ACCENT = "#2563EB";

export const metadata = { title: "Join Plainly Plus" };

export default function FairMembershipJoin() {
  return (
    <>
      <DemoNotice honest />
      <StoreHeader name="Plainly Store" home="/demo/fair" cartHref="/demo/fair/cart" accent={ACCENT} />
      <main className="mx-auto max-w-xl px-6 py-10">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h1 className="text-2xl font-bold">Join Plainly Plus</h1>
          <p className="mt-5 flex justify-between">
            <span>Plainly Plus, one year</span>
            <span>{inr(499)}</span>
          </p>
          <p className="mt-2 text-sm text-slate-600">Renews each year at {inr(499)}. We email you 7 days before. Leave any time from your account.</p>
          <p className="mt-3 flex justify-between border-t border-slate-100 pt-3 text-lg font-bold">
            <span>To pay today</span>
            <span>{inr(499)}</span>
          </p>
          <button className="mt-6 w-full rounded-lg py-3.5 text-lg font-bold text-white" style={{ background: ACCENT }}>
            Pay {inr(499)}
          </button>
        </div>
      </main>
    </>
  );
}

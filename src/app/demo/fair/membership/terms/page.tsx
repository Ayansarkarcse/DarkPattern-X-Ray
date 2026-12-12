import { DemoNotice, StoreHeader, inr } from "@/components/demo/StoreChrome";

export const metadata = { title: "Plainly Plus terms" };

export default function FairMembershipTerms() {
  return (
    <>
      <DemoNotice honest />
      <StoreHeader name="Plainly Store" home="/demo/fair" cartHref="/demo/fair/cart" accent="#2563EB" />
      <main className="mx-auto max-w-3xl space-y-3 px-6 py-12 text-base leading-relaxed text-slate-800">
        <h1 className="text-2xl font-bold">Plainly Plus: full terms</h1>
        <p>Plainly Plus costs {inr(499)} a year. It renews automatically each year until you cancel, and we email you 7 days before it does.</p>
        <p>You can leave any time from your account page. We pay back the months you haven’t used.</p>
      </main>
    </>
  );
}

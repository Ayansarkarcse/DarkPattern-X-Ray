import { DemoNotice, StoreHeader } from "@/components/demo/StoreChrome";

export const metadata = { title: "MegaDeal Plus terms" };

export default function ShadyMembershipTerms() {
  return (
    <>
      <DemoNotice />
      <StoreHeader name="MegaDeal Bazaar" home="/demo/shop" cartHref="/demo/shop/cart" accent="#E4572E" />
      <main className="mx-auto max-w-3xl space-y-3 px-6 py-12 text-sm leading-relaxed text-slate-700">
        <h1 className="text-2xl font-bold text-slate-900">MegaDeal Plus: terms and conditions</h1>
        <p>1. These terms apply to the MegaDeal Plus membership programme.</p>
        <p>2. Plus has a minimum commitment of 12 months from the date you join.</p>
        <p>3. Cancelling the membership before the end of the minimum commitment attracts an early termination fee of ₹999.</p>
        <p>4. To cancel your membership, members must call our customer care line; cancellation requests must be made at least 15 days before the renewal date.</p>
        <p>5. Plus benefits may be changed or withdrawn at MegaDeal’s sole discretion.</p>
      </main>
    </>
  );
}

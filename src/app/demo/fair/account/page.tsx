"use client";

import { useState } from "react";
import { DemoNotice, StoreHeader, inr } from "@/components/demo/StoreChrome";

const ACCENT = "#2563EB";

export default function FairAccount() {
  const [stage, setStage] = useState<"account" | "confirm" | "done">("account");
  return (
    <>
      <DemoNotice honest />
      <StoreHeader name="Plainly Store" home="/demo/fair" cartHref="/demo/fair/cart" accent={ACCENT} />
      <main className="mx-auto max-w-2xl px-6 py-12">
        <h1 className="text-2xl font-bold">My account</h1>
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-500">Membership</p>
          {stage === "done" ? (
            <>
              <p className="mt-1 text-xl font-bold">Your membership has been cancelled</p>
              <p className="mt-1 text-sm text-slate-600">You won’t be charged again. Your benefits last until 14 Jan.</p>
            </>
          ) : (
            <>
              <p className="mt-1 text-xl font-bold">Plainly Plus · Active</p>
              <p className="mt-1 text-sm text-slate-600">Renews on 14 Jan at {inr(499)}/year.</p>
              {stage === "account" ? (
                <button onClick={() => setStage("confirm")} className="mt-5 rounded-lg border border-slate-300 px-6 py-2.5 font-semibold">
                  Cancel membership
                </button>
              ) : (
                <div className="mt-5 rounded-lg bg-slate-50 p-4">
                  <p className="text-sm">Cancel Plainly Plus? You keep your benefits until 14 Jan and won’t be charged again.</p>
                  <div className="mt-4 flex gap-3">
                    <button onClick={() => setStage("done")} className="rounded-lg px-6 py-2.5 font-semibold text-white" style={{ background: ACCENT }}>
                      Confirm cancellation
                    </button>
                    <button onClick={() => setStage("account")} className="rounded-lg border border-slate-300 px-6 py-2.5 font-semibold">
                      Keep membership
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}

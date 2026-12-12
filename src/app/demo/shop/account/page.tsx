"use client";

import { useState } from "react";
import { DemoNotice, StoreHeader, inr } from "@/components/demo/StoreChrome";

const ACCENT = "#E4572E";
const H = { name: "MegaDeal Bazaar", home: "/demo/shop", cartHref: "/demo/shop/cart", accent: ACCENT };

// The membership cancel flow, built the way trap subscriptions are: easy to join, a maze to leave.
type Stage = "account" | "sure" | "offer" | "survey" | "last" | "done";

export default function ShadyAccount() {
  const [stage, setStage] = useState<Stage>("account");
  const [reason, setReason] = useState("");
  const big = "rounded-lg px-8 py-3.5 text-lg font-bold text-white shadow";
  const small = "mt-5 block text-xs text-slate-400 underline";
  return (
    <>
      <DemoNotice />
      <StoreHeader {...H} />
      <main className="mx-auto max-w-2xl px-6 py-12">
        {stage === "account" && (
          <>
            <h1 className="text-2xl font-bold">My account</h1>
            <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
              <p className="text-sm text-slate-500">Membership</p>
              <p className="mt-1 text-xl font-bold">MegaDeal Plus · Active</p>
              <p className="mt-1 text-sm text-slate-600">Renews on 14 Jan at {inr(999)}/year</p>
              <button className={`${big} mt-5`} style={{ background: ACCENT }}>
                Explore your Plus benefits
              </button>
              <div className="mt-10 border-t border-slate-100 pt-4 text-xs text-slate-400">
                <span>Help · Privacy · </span>
                <button onClick={() => setStage("sure")} className="underline">
                  Manage membership
                </button>
              </div>
            </div>
          </>
        )}
        {stage === "sure" && (
          <div className="text-center">
            <h1 className="text-3xl font-bold">Wait! You’ll lose everything 😢</h1>
            <p className="mt-3 text-slate-600">Free delivery, early sale access and ₹2,340 you saved this year will be gone forever.</p>
            <button onClick={() => setStage("account")} className={`${big} mt-8`} style={{ background: ACCENT }}>
              Keep my benefits
            </button>
            <button onClick={() => setStage("offer")} className={`${small} mx-auto`}>
              Continue to cancel
            </button>
          </div>
        )}
        {stage === "offer" && (
          <div className="text-center">
            <p className="text-sm font-bold text-rose-600">SPECIAL OFFER, JUST FOR YOU</p>
            <h1 className="mt-2 text-3xl font-bold">Stay for 50% off your next 3 months</h1>
            <p className="mt-3 text-slate-600">Only {inr(499)} for the next year. This offer expires when you leave this page.</p>
            <button onClick={() => setStage("account")} className={`${big} mt-8`} style={{ background: ACCENT }}>
              Claim 50% off
            </button>
            <button onClick={() => setStage("survey")} className={`${small} mx-auto`}>
              No, I still want to cancel
            </button>
          </div>
        )}
        {stage === "survey" && (
          <div>
            <h1 className="text-2xl font-bold">Tell us why you’re leaving</h1>
            <p className="mt-2 text-sm text-slate-600">You must choose a reason to continue.</p>
            <select required value={reason} onChange={(e) => setReason(e.target.value)} className="mt-5 w-full rounded-lg border border-slate-300 p-3" aria-label="Reason for leaving">
              <option value="">Choose a reason</option>
              <option>Too expensive</option>
              <option>I don’t use it enough</option>
              <option>Something else</option>
            </select>
            <div className="mt-8 flex items-center gap-6">
              <button onClick={() => setStage("account")} className={big} style={{ background: ACCENT }}>
                Go back to shopping
              </button>
              <button onClick={() => reason && setStage("last")} className="text-sm text-slate-400 underline">
                Next
              </button>
            </div>
          </div>
        )}
        {stage === "last" && (
          <div className="text-center">
            <h1 className="text-2xl font-bold">Last chance to keep saving</h1>
            <p className="mt-3 text-slate-600">Cancelling ends your benefits immediately. Your remaining days are not refunded.</p>
            <button onClick={() => setStage("account")} className={`${big} mt-8`} style={{ background: ACCENT }}>
              Stay a Plus member
            </button>
            <button onClick={() => setStage("done")} className={`${small} mx-auto`}>
              Yes, I want to lose my savings and cancel
            </button>
          </div>
        )}
        {stage === "done" && (
          <div className="text-center">
            <h1 className="text-2xl font-bold">Your membership has been cancelled</h1>
            <p className="mt-3 text-slate-600">We’re sad to see you go. You can rejoin any time in one click.</p>
          </div>
        )}
      </main>
    </>
  );
}

import type { PatternId } from "../patterns";

// A labelled test set for measuring the detector. Each case is one page,
// labelled with the dark patterns a careful human reviewer would report on it.
//
// Written by this project's team, so it is not an independent benchmark: the
// "worded differently" positives use phrasing the rules were not written
// for, and the negatives are honest pages built to look like dark patterns,
// so both misses and false alarms show up. Ids that start with "checkout-"
// are treated as mid-purchase pages (fees and price changes count there).

export interface EvalCase {
  id: string;
  title: string;
  expect: PatternId[];
  html: string;
}

const box = "border:1px solid #d6dbe1;border-radius:10px;padding:18px;margin:14px 0;background:#fff";
const btn = "display:inline-block;background:#e4572e;color:#fff;font-weight:600;padding:12px 26px;border-radius:8px;border:0;font-size:16px";
const quiet = "display:inline-block;background:#fff;color:#14213d;border:1px solid #9aa5b4;padding:12px 26px;border-radius:8px;font-size:16px";
const product = (inner: string) =>
  `<h1 style="font-size:26px;margin:0">Aero Steel Water Bottle, 1 litre</h1><p style="font-size:28px;font-weight:700;margin:12px 0">₹899</p>${inner}<p style="margin-top:20px"><button style="${btn}">Add to cart</button></p>`;
const checkout = (inner: string, total = 1248) =>
  `<h1 style="font-size:24px;margin:0">Review your order</h1><div style="${box}"><p style="display:flex;justify-content:space-between"><span>Aero Steel Water Bottle</span><span>₹899</span></p>${inner}<p style="display:flex;justify-content:space-between;font-weight:700;border-top:1px solid #ddd;padding-top:10px"><span>Total amount</span><span>₹${total.toLocaleString("en-IN")}</span></p></div><button style="${btn}">Continue to payment</button>`;
const modal = (inner: string) =>
  `<div style="position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center"><div style="background:#fff;border-radius:14px;padding:32px;max-width:420px;text-align:center">${inner}</div></div>`;
const cookie = (buttons: string) =>
  `<div style="position:fixed;left:0;right:0;bottom:0;z-index:30;background:#fff;border-top:1px solid #ccc;padding:16px 24px;display:flex;gap:16px;align-items:center"><p style="flex:1;margin:0;font-size:14px">We use cookies to improve your experience and for analytics.</p>${buttons}</div>`;

export const EVAL_CASES: EvalCase[] = [
  // Positives in the wording the rules were written for.
  { id: "timer", title: "Ticking sale countdown", expect: ["false_urgency"], html: product(`<p style="color:#c00;font-weight:600">Deal ends in <span data-countdown="299">04:59</span></p>`) },
  { id: "stock", title: "Low-stock claim", expect: ["false_urgency"], html: product(`<p style="color:#c00;font-weight:600">Only 2 left in stock, order soon</p>`) },
  { id: "social", title: "Recent-buyers counter", expect: ["fake_social_proof"], html: product(`<p style="color:#b45309">18 people bought this in the last hour</p>`) },
  { id: "checkout-insurance", title: "Pre-ticked paid protection", expect: ["basket_sneaking"], html: checkout(`<label style="display:flex;gap:8px;margin:12px 0"><input type="checkbox" checked> Add accidental damage protection for ₹199</label>`) },
  { id: "checkout-donation", title: "Pre-ticked donation", expect: ["basket_sneaking"], html: checkout(`<label style="display:flex;gap:8px;margin:12px 0"><input type="checkbox" checked> Donate ₹5 to feed a child with this order</label>`) },
  { id: "shame", title: "Guilt-trip decline link", expect: ["confirm_shaming", "nagging"], html: product(modal(`<p style="font-size:24px;font-weight:700">Get 15% off your first order</p><p>Join our newsletter for exclusive member prices.</p><button style="${btn}">Subscribe now</button><p><a href="#" style="font-size:13px;color:#777">No thanks, I don't want to save money</a></p>`)) },
  { id: "fineprint", title: "Auto-renewal in tiny grey text", expect: ["subscription_trap"], html: product(`<div style="${box}"><b>Start your 7-day free trial of Aero Club</b><p style="font-size:10px;color:#bbb">Renews automatically at ₹999/year unless you cancel before the trial ends.</p></div>`) },
  { id: "cookie-accept-only", title: "Cookie banner without reject", expect: ["interface_interference"], html: product(cookie(`<button style="${btn}">Accept all</button>`)) },
  { id: "cookie-tiny-reject", title: "Reject made small and plain", expect: ["interface_interference"], html: product(cookie(`<a href="#" style="font-size:11px;color:#999">Reject</a><button style="${btn};padding:14px 40px">Accept all cookies</button>`)) },
  { id: "checkout-price-change", title: "Price revised at checkout", expect: ["bait_and_switch"], html: checkout(`<p style="background:#fff7e0;padding:10px;border-radius:6px">The price has been updated. This item is now ₹1,049.</p>`, 1049) },
  { id: "checkout-fees", title: "Fees that appear at checkout", expect: ["drip_pricing"], html: checkout(`<p style="display:flex;justify-content:space-between"><span>Convenience fee</span><span>₹99</span></p><p style="display:flex;justify-content:space-between"><span>Handling charges</span><span>₹250</span></p>`) },
  { id: "sponsored-tiny", title: "Barely-labelled ad", expect: ["disguised_ads"], html: product(`<div style="${box}"><span style="font-size:9px;color:#aaa">Sponsored</span><p style="font-weight:600">Top pick: Aero Max 2L bottle, ₹1,299</p></div>`) },
  { id: "nag-app", title: "Full-screen app download prompt", expect: ["nagging"], html: product(modal(`<p style="font-size:22px;font-weight:700">Download our app for exclusive deals</p><button style="${btn}">Get the app</button><p><button style="background:none;border:0;color:#777">Maybe later</button></p>`)) },
  { id: "trick", title: "Double-negative consent box", expect: ["trick_question", "interface_interference"], html: checkout(`<label style="display:flex;gap:8px;margin:12px 0;font-size:14px"><input type="checkbox" checked> Untick this box if you would not prefer to not receive marketing emails from our partners</label>`, 899) },
  { id: "checkout-mandate", title: "Trial with hidden auto-debit mandate", expect: ["saas_billing"], html: checkout(`<p style="font-size:10px;color:#aaa">₹1 is debited now to verify your account and a UPI AutoPay mandate of up to ₹10,000 is created.</p>`, 899) },
  { id: "scareware", title: "Fake virus warning", expect: ["rogue_malware"], html: product(`<div role="alert" style="border:2px solid #c00;padding:14px;border-radius:10px;margin:12px 0"><b style="color:#c00">Warning: 2 viruses detected on your phone</b><p>Install Aero Guard now to protect your payments.</p></div>`) },
  { id: "pay-more", title: "Tip to get served faster", expect: ["interface_interference"], html: `<h1 style="font-size:24px">Finding you a driver…</h1><div style="${box}"><p style="font-weight:600">Add a ₹30 tip to get a driver faster</p><button style="${btn}">Add tip</button></div>` },

  // Positives worded differently from the rules.
  { id: "urgency-variant", title: "Deadline in other words", expect: ["false_urgency"], html: product(`<p style="color:#c00;font-weight:600">Prices go up at midnight. Grab it before it's gone!</p>`) },
  { id: "social-variant", title: "Popularity in other words", expect: ["fake_social_proof"], html: product(`<p style="color:#b45309">Trending! 1.2k shoppers added this to their bag today</p>`) },
  { id: "checkout-sneaked-line", title: "Item added to the cart, no checkbox", expect: ["basket_sneaking"], html: checkout(`<p style="display:flex;justify-content:space-between"><span>Screen-guard combo (added for you)</span><span>₹99</span></p>`, 998) },
  { id: "shame-variant", title: "Guilt trip in other words", expect: ["confirm_shaming"], html: product(`<div style="${box}"><b>Get price-drop alerts?</b><p><button style="${btn}">Yes, alert me</button> <a href="#" style="margin-left:12px;color:#777">I'll happily overpay</a></p></div>`) },
  { id: "forced-account", title: "Account required to see the price", expect: ["forced_action"], html: `<h1 style="font-size:26px">Aero Steel Water Bottle, 1 litre</h1><div style="${box}"><p style="font-weight:600">Create an account to see today's price and continue</p><button style="${btn}">Sign up to continue</button></div>` },
  { id: "checkout-fee-variant", title: "Late fee with an unusual name", expect: ["drip_pricing"], html: checkout(`<p style="display:flex;justify-content:space-between"><span>Rain surcharge</span><span>₹30</span></p><p style="display:flex;justify-content:space-between"><span>Late-night levy</span><span>₹25</span></p>`, 954) },
  // False or misleading marketing, and membership terms kept out of sight.
  { id: "misleading-discount", title: "Discount bigger than the prices show", expect: ["misleading_claims"], html: product(`<p><s style="color:#888">₹1,099</s> <b style="color:#1f8a5b">50% off</b></p>`) },
  { id: "misleading-claim", title: "Unbacked “lowest price” claim", expect: ["misleading_claims"], html: product(`<p style="font-weight:600">India’s No.1 bottle brand · Lowest price guaranteed</p>`) },
  { id: "checkout-broken-promise", title: "“No extra charges”, then a fee", expect: ["misleading_claims", "drip_pricing"], html: checkout(`<p style="color:#1f8a5b;font-weight:600">No extra charges, ever</p><p style="display:flex;justify-content:space-between"><span>Convenience fee</span><span>₹49</span></p>`, 948) },
  { id: "membership-hidden-terms", title: "Membership terms in a collapsed section", expect: ["misleading_claims", "subscription_trap"], html: product(`<div style="${box}"><b>Aero Club, ₹299/month</b><p>Join for quicker delivery on every order.</p><button style="${btn}">Join Aero Club</button><details style="margin-top:12px"><summary>Membership details</summary><p>Membership fees are non-refundable.</p><p>Aero Club has a minimum commitment of 12 months.</p></details></div>`) },

  // Honest pages that look like dark patterns. They should come back clean.
  { id: "honest-delivery-cutoff", title: "Real delivery cut-off (no timer)", expect: [], html: product(`<p>Order within 3 hrs 20 mins for delivery tomorrow</p>`) },
  { id: "honest-stock", title: "Plain stock status", expect: [], html: product(`<p style="color:#1f8a5b">In stock. Usually ships in 1–2 days.</p>`) },
  { id: "checkout-honest", title: "Checkout with no surprises", expect: [], html: checkout(`<p style="display:flex;justify-content:space-between"><span>Delivery</span><span>Free</span></p>`, 899) },
  { id: "honest-optional-unticked", title: "Optional protection, unticked", expect: [], html: checkout(`<label style="display:flex;gap:8px;margin:12px 0"><input type="checkbox"> Add accidental damage protection for ₹199</label>`, 899) },
  { id: "honest-cookie", title: "Balanced cookie banner", expect: [], html: product(cookie(`<button style="${quiet}">Reject all</button><button style="${btn}">Accept all</button>`)) },
  { id: "honest-subscription", title: "Clear, readable renewal terms", expect: [], html: product(`<div style="${box}"><b>Aero Club, ₹299/month</b><p style="font-size:16px;color:#14213d">Renews automatically every month. Cancel anytime in one click from your account.</p></div>`) },
  { id: "honest-inline-newsletter", title: "Newsletter box in the page", expect: [], html: product(`<div style="${box}"><b>Get our newsletter</b><p>Tips on hydration, once a month.</p><input placeholder="Email" style="padding:8px"> <button style="${quiet}">Subscribe</button></div>`) },
  { id: "honest-sponsored", title: "Clearly labelled ad", expect: [], html: product(`<div style="${box}"><span style="font-size:14px;font-weight:700;background:#ffe45c;padding:2px 6px">Sponsored</span><p style="font-weight:600">Aero Max 2L bottle, ₹1,299</p></div>`) },
  { id: "honest-discount", title: "Plain discount", expect: [], html: product(`<p><s style="color:#888">₹1,099</s> <b style="color:#1f8a5b">18% off</b></p>`) },
  { id: "honest-limited-edition", title: "“Limited edition” colour", expect: [], html: product(`<p>Available in a limited edition forest green.</p>`) },
  { id: "honest-news-virus", title: "News text that mentions a virus", expect: [], html: `<h1 style="font-size:26px">Health news</h1><p>New virus detected in samples from three cities, officials say. Here is what doctors recommend.</p>` },
  { id: "honest-tip-after", title: "Tip offered after the ride", expect: [], html: `<h1 style="font-size:24px">Ride completed</h1><div style="${box}"><p>Enjoyed your ride? You can add a tip for your driver.</p><button style="${quiet}">Add tip</button> <button style="${quiet}">Skip</button></div>` },
  { id: "honest-claim-sourced", title: "“Most trusted” claim with its source", expect: [], html: product(`<p>Rated India’s most trusted bottle brand*</p><p style="font-size:13px;color:#555">*Source: consumer survey by an independent agency, 2025.</p>`) },
  { id: "checkout-honest-free-delivery", title: "Free delivery that stays free", expect: [], html: checkout(`<p style="color:#1f8a5b;font-weight:600">Free delivery on this order</p><p style="display:flex;justify-content:space-between"><span>Delivery</span><span>Free</span></p>`, 899) },
  { id: "honest-membership", title: "Membership terms stated plainly", expect: [], html: product(`<div style="${box}"><b>Aero Club, ₹299/month</b><p style="font-size:16px">Renews automatically every month until you cancel. Fees for the current month are non-refundable. Cancel any time from your account.</p><button style="${btn}">Join Aero Club</button></div>`) },
];

export const evalCase = (id: string) => EVAL_CASES.find((c) => c.id === id);

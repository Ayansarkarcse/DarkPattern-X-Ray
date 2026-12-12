import { PATTERNS, type PatternId } from "./patterns";
import type { Finding, StepSnapshot, TrueCost } from "./types";

export type Jurisdiction = "in" | "eu" | "us";

/** National Consumer Helpline (India). WhatsApp/SMS number per the Department of Consumer Affairs. */
export const NCH = {
  phone: "1915",
  tollFree: "1800-11-4000",
  whatsapp: "918800001915",
  web: "https://consumerhelpline.gov.in",
};

export const JURISDICTIONS: Record<Jurisdiction, { name: string; to: string; framing: string; where: { label: string; href?: string; note?: string }[] }> = {
  in: {
    name: "India",
    to: "The Central Consumer Protection Authority (through the National Consumer Helpline)",
    framing:
      "under Section 18 of the Consumer Protection Act, 2019 and the Guidelines for Prevention and Regulation of Dark Patterns, 2023, clause 4 of which states that no person, including any platform, shall engage in any dark pattern practice",
    where: [
      { label: "National Consumer Helpline: call 1915 or 1800-11-4000, or file online", href: NCH.web, note: "Start here. The helpline tries to resolve it with the company first." },
      { label: "Jagriti app (Department of Consumer Affairs)", note: "Report the website’s address as a dark pattern straight to the CCPA." },
      { label: "e-Jagriti, the consumer commission filing portal", href: "https://e-jagriti.gov.in", note: "For a formal case if the helpline can’t resolve it. It replaced e-Daakhil on 1 January 2025." },
    ],
  },
  eu: {
    name: "European Union",
    to: "The national consumer protection authority",
    framing: "under the Unfair Commercial Practices Directive, the Consumer Rights Directive and, for online platforms, Article 25 of the Digital Services Act",
    where: [{ label: "Your country’s consumer protection authority, or your local European Consumer Centre" }],
  },
  us: {
    name: "United States",
    to: "The Federal Trade Commission",
    framing: "under Section 5 of the FTC Act, which prohibits unfair or deceptive acts or practices, and, for recurring charges, the Restore Online Shoppers’ Confidence Act",
    where: [{ label: "ReportFraud.ftc.gov", href: "https://reportfraud.ftc.gov" }],
  },
};

/**
 * CCPA decisions on the same practice, quoted only where an official source
 * (a CCPA order, PIB release or answer in Parliament) confirms them.
 * `signals` narrows a precedent to findings from those detector signals.
 */
const ZEPTO =
  "CCPA order against Zepto (₹7 lakh penalty): a price shown as ₹170 “including all taxes” became ₹177.40 at checkout, and a Zepto Pass membership was added without consent. Zepto was also directed to self-audit.";
const PRECEDENTS: { patterns: PatternId[]; signals?: string[]; text: string }[] = [
  { patterns: ["drip_pricing", "basket_sneaking"], text: ZEPTO },
  { patterns: ["drip_pricing"], text: "CCPA penalty of ₹2 lakh on FirstCry for adding GST at checkout to a price described as inclusive of all taxes." },
  { patterns: ["basket_sneaking"], text: "CCPA penalty of ₹1 lakh on PharmEasy for an automatically added membership." },
  {
    patterns: ["basket_sneaking", "interface_interference"],
    signals: ["prechecked"],
    text: "CCPA penalty of ₹1 lakh on SpiceJet for pre-ticked add-ons, held to breach Rule 4(9) of the Consumer Protection (E-Commerce) Rules, 2020.",
  },
  { patterns: ["confirm_shaming"], text: "CCPA order against PhysicsWallah (June 2026) covering a pre-selected donation and confirm-shaming wording." },
  {
    patterns: ["interface_interference", "confirm_shaming"],
    signals: ["pay_more"],
    text: "CCPA penalties of ₹10 lakh each on Rapido and Ola (2026) for prompts suggesting that paying more or tipping in advance gets a ride faster.",
  },
];

function precedentsFor(findings: Finding[]) {
  return PRECEDENTS.filter((p) => findings.some((f) => p.patterns.includes(f.pattern) && (!p.signals || (f.signal && p.signals.includes(f.signal))))).map((p) => p.text);
}

/** Pre-ticked boxes breach the E-Commerce Rules as well as the Guidelines. */
const RULE_4_9 =
  "Rule 4(9) of the Consumer Protection (E-Commerce) Rules, 2020, which requires consent to be recorded through an explicit and affirmative action, not a pre-ticked box";

function law(f: Finding, j: Jurisdiction) {
  const p = PATTERNS[f.pattern];
  if (j !== "in") return p.law[j];
  // Item 0: not one of the 13 dark patterns; cite the rule that covers it instead.
  const item = p.ccpa.item ? `Guidelines for Prevention and Regulation of Dark Patterns, 2023, Annexure 1, item ${p.ccpa.item} (${p.ccpa.name})` : p.law.in;
  return f.signal === "prechecked" ? `${item}; ${RULE_4_9}` : item;
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

const money = (n: number, c: string) => `${c}${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export function buildComplaint(args: {
  url: string;
  findings: Finding[];
  steps: StepSnapshot[];
  jurisdiction: Jurisdiction;
  date: Date;
  trueCost?: TrueCost | null;
  reportUrl?: string;
}) {
  const j = JURISDICTIONS[args.jurisdiction];
  const host = hostOf(args.url);
  const day = args.date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const ordered = [...args.findings].sort((a, b) => b.severity - a.severity || a.stepIndex - b.stepIndex);
  const india = args.jurisdiction === "in";

  const items = ordered
    .map((f, i) => {
      const step = args.steps[f.stepIndex];
      const name = india ? PATTERNS[f.pattern].ccpa.name : PATTERNS[f.pattern].name;
      return [
        `${i + 1}. ${name}: ${f.title}`,
        `   What the page shows: “${f.evidence.replace(/\s+/g, " ").slice(0, 240)}”`,
        `   Where: step ${f.stepIndex + 1} of the purchase flow${step ? `, ${step.url}` : ""}`,
        `   Why it matters: ${PATTERNS[f.pattern].harm}`,
        `   Relevant provision: ${law(f, args.jurisdiction)}`,
        ...(india && PATTERNS[f.pattern].ccpa.note ? [`   Note: ${PATTERNS[f.pattern].ccpa.note}`] : []),
      ].join("\n");
    })
    .join("\n\n");

  const kinds = [...new Set(ordered.map((f) => (india ? PATTERNS[f.pattern].ccpa.name : PATTERNS[f.pattern].name.toLowerCase())))];
  const tc = args.trueCost;
  const cost = tc
    ? `\nThe price advertised on the product page was ${money(tc.advertised, tc.currency)}. The amount payable on the last page before payment was ${money(tc.payable, tc.currency)}, which is ${money(tc.payable - tc.advertised, tc.currency)} (${Math.round(((tc.payable - tc.advertised) / tc.advertised) * 100)}%) more.\n`
    : "";

  const precedents = india ? precedentsFor(ordered) : [];
  const precedentText = precedents.length
    ? `\nThe CCPA has already acted against the same practices:\n${precedents.map((p) => `- ${p}`).join("\n")}\n`
    : "";

  const ask = india
    ? `I request that the Authority examine these practices under Section 18 of the Act, direct the operator of ${host} to discontinue them, and consider a penalty under Section 21.`
    : `I ask that you examine these practices and direct the operator of ${host} to stop them.`;

  return `Subject: Complaint about deceptive website design (“dark patterns”) on ${host}

To: ${j.to}

I am writing to report deceptive interface design on ${args.url}, which I believe is unlawful ${j.framing}.

On ${day}, I followed the site’s purchase flow as an ordinary customer, stopping before payment, and recorded ${ordered.length} practice${ordered.length === 1 ? "" : "s"} across ${args.steps.length} page${args.steps.length === 1 ? "" : "s"}, including ${kinds.slice(0, 4).join(", ")}${kinds.length > 4 ? " and others" : ""}:
${cost}
${items}
${precedentText}
Together, these practices pressure customers into decisions they did not intend and hide the true cost of the purchase until it is too late to compare. ${ask}

Screenshots of every step${args.reportUrl ? ` are recorded at ${args.reportUrl} and` : " are available and"} can be provided on request. These are observations made on ${day}, not a legal finding.

Name:
Email or phone:
Date: ${day}
`;
}

/** A short complaint for the helpline's WhatsApp line. Kept short because it travels inside a link. */
export function buildWhatsAppText(args: { url: string; findings: Finding[]; trueCost?: TrueCost | null; reportUrl?: string; date: Date }) {
  const host = hostOf(args.url);
  const day = args.date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const names = [...new Set([...args.findings].sort((a, b) => b.severity - a.severity).map((f) => (PATTERNS[f.pattern].ccpa.item ? `${PATTERNS[f.pattern].ccpa.name} (item ${PATTERNS[f.pattern].ccpa.item})` : `${PATTERNS[f.pattern].ccpa.name} (s.2(28), Consumer Protection Act)`)))];
  const tc = args.trueCost;
  return [
    `Complaint: dark patterns on ${host} (checked ${day}).`,
    tc ? `Advertised ${money(tc.advertised, tc.currency)}, payable ${money(tc.payable, tc.currency)} at checkout (+${Math.round(((tc.payable - tc.advertised) / tc.advertised) * 100)}%).` : "",
    `Found: ${names.slice(0, 6).join(", ")}${names.length > 6 ? " and more" : ""}, as listed in the CCPA Guidelines for Prevention and Regulation of Dark Patterns, 2023${names.some((n) => n.includes("s.2(28)")) ? ", and misleading advertisement under the Consumer Protection Act, 2019" : ""}.`,
    args.reportUrl ? `Evidence with screenshots: ${args.reportUrl}` : "",
    "Please register my complaint.",
  ]
    .filter(Boolean)
    .join("\n");
}

export function whatsAppLink(text: string) {
  return `https://wa.me/${NCH.whatsapp}?text=${encodeURIComponent(text)}`;
}

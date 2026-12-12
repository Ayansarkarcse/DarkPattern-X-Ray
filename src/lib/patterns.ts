// The taxonomy covers all 13 patterns in Annexure 1 of India's CCPA "Guidelines
// for Prevention and Regulation of Dark Patterns, 2023" (notified 30 Nov 2023
// under s.18 of the Consumer Protection Act, 2019), using the Gazette names,
// plus fake social proof (mapped to item 1, False Urgency) and false or misleading claims
// (covered by the Consumer Protection Act's rules on misleading advertisement). Each pattern also
// cross-references the EU and US rules that cover the same behaviour.

export type Severity = 1 | 2 | 3; // 1 low, 2 medium, 3 high

export type PatternId =
  | "false_urgency"
  | "fake_social_proof"
  | "basket_sneaking"
  | "confirm_shaming"
  | "forced_action"
  | "subscription_trap"
  | "interface_interference"
  | "bait_and_switch"
  | "drip_pricing"
  | "disguised_ads"
  | "nagging"
  | "trick_question"
  | "saas_billing"
  | "rogue_malware"
  | "misleading_claims";

export interface PatternInfo {
  id: PatternId;
  name: string;
  /** One line: what the site does. */
  what: string;
  /** One line: what it costs the visitor. */
  harm: string;
  severity: Severity;
  law: { in: string; eu: string; us: string };
  /**
   * Where it sits in Annexure 1 of India's 2023 Guidelines (exact Gazette name). Item 0 means it is not one
   * of the 13 dark patterns and is covered by another Indian rule, named in `name` and explained in `note`.
   */
  ccpa: { item: number; name: string; note?: string };
}

const CCPA = "CCPA Dark Patterns Guidelines 2023, Annexure 1";

export const PATTERNS: Record<PatternId, PatternInfo> = {
  false_urgency: {
    id: "false_urgency",
    name: "False urgency",
    what: "Countdown timers or scarcity claims that pressure you to decide now.",
    harm: "You buy in a hurry, without comparing prices or reading terms.",
    severity: 2,
    law: {
      in: `${CCPA}, item 1 (False Urgency)`,
      eu: "Unfair Commercial Practices Directive 2005/29/EC, Annex I point 7",
      us: "FTC Act §5 (deceptive practices)",
    },
    ccpa: { item: 1, name: "False Urgency" },
  },
  fake_social_proof: {
    id: "fake_social_proof",
    name: "Pressure from other shoppers",
    what: "Claims like “23 people are viewing this” that can’t be checked.",
    harm: "Invented demand makes a product look scarcer and more popular than it is.",
    severity: 2,
    law: {
      in: `${CCPA}, item 1 (False Urgency)`,
      eu: "Unfair Commercial Practices Directive 2005/29/EC, Art. 6",
      us: "FTC Act §5; FTC Rule on Consumer Reviews and Testimonials, 16 CFR 465",
    },
    ccpa: { item: 1, name: "False Urgency", note: "India’s list has no separate social-proof item; Annexure 1’s illustration of False Urgency includes “30 others are looking at this right now”." },
  },
  basket_sneaking: {
    id: "basket_sneaking",
    name: "Basket sneaking",
    what: "Extra items, insurance or donations added to your order without asking.",
    harm: "You pay for things you never chose.",
    severity: 3,
    law: {
      in: `${CCPA}, item 2 (Basket Sneaking)`,
      eu: "Consumer Rights Directive 2011/83/EU, Art. 22 (no pre-ticked paid extras)",
      us: "FTC Act §5 (unfair practices)",
    },
    ccpa: { item: 2, name: "Basket Sneaking" },
  },
  confirm_shaming: {
    id: "confirm_shaming",
    name: "Confirm shaming",
    what: "The “no” option is worded to make you feel foolish for declining.",
    harm: "Guilt pushes you into offers, sign-ups or add-ons you didn’t want.",
    severity: 2,
    law: {
      in: `${CCPA}, item 3 (Confirm Shaming)`,
      eu: "Digital Services Act, Art. 25 (online interface design)",
      us: "FTC Act §5 (unfair practices)",
    },
    ccpa: { item: 3, name: "Confirm Shaming" },
  },
  forced_action: {
    id: "forced_action",
    name: "Forced action",
    what: "You must sign up, share data or buy something else to continue.",
    harm: "You hand over data or money that the task didn’t need.",
    severity: 2,
    law: {
      in: `${CCPA}, item 4 (Forced Action)`,
      eu: "GDPR Art. 7(4) and Digital Services Act Art. 25",
      us: "FTC Act §5 (unfair practices)",
    },
    ccpa: { item: 4, name: "Forced Action" },
  },
  subscription_trap: {
    id: "subscription_trap",
    name: "Subscription trap",
    what: "Auto-renewal or recurring charges hidden in small print.",
    harm: "A “free trial” quietly turns into charges you didn’t agree to.",
    severity: 3,
    law: {
      in: `${CCPA}, item 5 (Subscription Trap)`,
      eu: "Consumer Rights Directive 2011/83/EU, Art. 8(2)",
      us: "Restore Online Shoppers’ Confidence Act (ROSCA)",
    },
    ccpa: { item: 5, name: "Subscription Trap" },
  },
  interface_interference: {
    id: "interface_interference",
    name: "Interface interference",
    what: "The option the site wants is big and bright; the one you want is hidden.",
    harm: "You “agree” to tracking or offers because refusing was made hard to find.",
    severity: 2,
    law: {
      in: `${CCPA}, item 6 (Interface Interference)`,
      eu: "Digital Services Act Art. 25; GDPR Art. 7 (consent as easy to refuse)",
      us: "FTC Act §5 (unfair practices)",
    },
    ccpa: { item: 6, name: "Interface Interference" },
  },
  bait_and_switch: {
    id: "bait_and_switch",
    name: "Bait and switch",
    what: "The price or product advertised is not what you get at checkout.",
    harm: "You commit to one deal and are handed a worse one.",
    severity: 3,
    law: {
      in: `${CCPA}, item 7 (Bait and Switch)`,
      eu: "Unfair Commercial Practices Directive 2005/29/EC, Annex I point 6",
      us: "FTC Guides Against Bait Advertising, 16 CFR 238",
    },
    ccpa: { item: 7, name: "Bait and Switch" },
  },
  drip_pricing: {
    id: "drip_pricing",
    name: "Drip pricing",
    what: "Fees appear only at the last step, after the advertised price drew you in.",
    harm: "The real price is higher than the one you compared.",
    severity: 3,
    law: {
      in: `${CCPA}, item 8 (Drip Pricing)`,
      eu: "Consumer Rights Directive 2011/83/EU, Art. 6(1)(e)",
      us: "FTC Act §5 (deceptive practices); FTC Rule on Unfair or Deceptive Fees, 16 CFR 464 (live-event tickets and short-term lodging)",
    },
    ccpa: { item: 8, name: "Drip Pricing" },
  },
  disguised_ads: {
    id: "disguised_ads",
    name: "Disguised advertisement",
    what: "Ads styled to look like content or search results, barely labelled.",
    harm: "You click paid placements believing they are neutral.",
    severity: 1,
    law: {
      in: `${CCPA}, item 9 (Disguised Advertisement)`,
      eu: "Digital Services Act, Art. 26",
      us: "FTC Act §5; FTC Endorsement Guides",
    },
    ccpa: { item: 9, name: "Disguised Advertisement" },
  },
  nagging: {
    id: "nagging",
    name: "Nagging",
    what: "Repeated pop-ups and prompts that interrupt what you came to do.",
    harm: "You give in just to make the interruptions stop.",
    severity: 1,
    law: {
      in: `${CCPA}, item 10 (Nagging)`,
      eu: "Digital Services Act, Art. 25(3)(b)",
      us: "FTC Act §5 (unfair practices)",
    },
    ccpa: { item: 10, name: "Nagging" },
  },
  trick_question: {
    id: "trick_question",
    name: "Trick question",
    what: "Confusing wording, like double negatives, on consent checkboxes.",
    harm: "You agree to the opposite of what you meant.",
    severity: 2,
    law: {
      in: `${CCPA}, item 11 (Trick Question)`,
      eu: "GDPR Art. 4(11) (unambiguous consent)",
      us: "FTC Act §5 (deceptive practices)",
    },
    ccpa: { item: 11, name: "Trick Question" },
  },
  saas_billing: {
    id: "saas_billing",
    name: "SaaS billing",
    what: "A free trial or token charge that quietly sets up recurring debits or a large auto-pay mandate.",
    harm: "Money leaves your account on a schedule you never clearly agreed to.",
    severity: 3,
    law: {
      in: `${CCPA}, item 12 (SaaS Billing)`,
      eu: "Consumer Rights Directive 2011/83/EU, Art. 8(2) (clear acknowledgement of an obligation to pay)",
      us: "Restore Online Shoppers’ Confidence Act (ROSCA)",
    },
    ccpa: { item: 12, name: "SaaS Billing" },
  },
  rogue_malware: {
    id: "rogue_malware",
    name: "Scareware",
    what: "Fake virus, security or “device slow” warnings that push you to install or pay for something.",
    harm: "Fear makes you install software or pay for fixes you never needed.",
    severity: 3,
    law: {
      in: `${CCPA}, item 13 (Rogue Malwares)`,
      eu: "Unfair Commercial Practices Directive 2005/29/EC, Annex I point 12 (false claims about risk to personal security)",
      us: "FTC Act §5 (deceptive practices)",
    },
    ccpa: { item: 13, name: "Rogue Malwares" },
  },
  misleading_claims: {
    id: "misleading_claims",
    name: "False or misleading claim",
    what: "A discount bigger than the prices show, a promise the checkout breaks, photos of a different product from the one sold, or a claim like “lowest price guaranteed” that nothing backs up.",
    harm: "You decide on the strength of a claim that isn’t true.",
    severity: 2,
    law: {
      in: "Consumer Protection Act 2019, s.2(28) (misleading advertisement) and s.21; CCPA Guidelines for Prevention of Misleading Advertisements, 2022",
      eu: "Unfair Commercial Practices Directive 2005/29/EC, Art. 6; Price Indication Directive 98/6/EC, Art. 6a (the prior price behind a discount)",
      us: "FTC Act §5; FTC Guides Against Deceptive Pricing, 16 CFR 233",
    },
    ccpa: {
      item: 0,
      name: "Misleading Advertisement",
      note: "Not one of the 13 dark patterns: false or misleading claims are covered by s.2(28) of the Consumer Protection Act, 2019 and the CCPA’s Guidelines for Prevention of Misleading Advertisements, 2022.",
    },
  },
};

/** How to cite a pattern under Indian rules: its Annexure 1 item, or the other rule that covers it. */
export function ccpaRef(id: PatternId): string {
  const c = PATTERNS[id].ccpa;
  return c.item ? `CCPA Annexure 1, item ${c.item} (${c.name})` : `${c.name} (Consumer Protection Act, 2019, s.2(28))`;
}

export const PATTERN_IDS = Object.keys(PATTERNS) as PatternId[];

export function scoreFindings(findings: { pattern: PatternId; severity: Severity }[]) {
  const byPattern = new Map<PatternId, { sev: Severity; count: number }>();
  for (const f of findings) {
    const cur = byPattern.get(f.pattern);
    if (cur) {
      cur.count += 1;
      cur.sev = Math.max(cur.sev, f.severity) as Severity;
    } else byPattern.set(f.pattern, { sev: f.severity, count: 1 });
  }
  const weight = { 1: 7, 2: 14, 3: 22 } as const;
  let score = 0;
  for (const { sev, count } of byPattern.values()) {
    score += weight[sev] * (1 + 0.25 * Math.min(count - 1, 3));
  }
  score = Math.min(100, Math.round(score));
  return { score, grade: gradeFor(score), patternsFound: byPattern.size };
}

export function gradeFor(score: number) {
  if (score < 15) return { label: "Fair dealing", tone: "clean" as const };
  if (score < 40) return { label: "Pushy", tone: "warn" as const };
  if (score < 70) return { label: "Manipulative", tone: "bad" as const };
  return { label: "Predatory", tone: "bad" as const };
}

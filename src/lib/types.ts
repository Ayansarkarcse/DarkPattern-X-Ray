import type { PatternId, Severity } from "./patterns";

export interface PricePoint {
  /** The headline price shown on this page (biggest, not struck through). */
  headline?: number;
  /** The total the shopper would pay at this point, if shown. */
  total?: number;
  currency: string;
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Finding {
  id: string;
  pattern: PatternId;
  severity: Severity;
  title: string;
  /** Exact text or observation from the page. */
  evidence: string;
  /** Why this is manipulative, in plain words. */
  explanation: string;
  stepIndex: number;
  boxes: Box[];
  source: "rules" | "ai";
  /** The page element the rule fired on (its data-xray id), when there is one. */
  elementId?: number;
  /** Which detector signal produced it, e.g. "prechecked" or "fineprint". */
  signal?: string;
}

export interface StepSnapshot {
  index: number;
  url: string;
  title: string;
  /** data: URL of a JPEG screenshot. */
  screenshot: string;
  width: number;
  height: number;
  /** data: URL of the same page with the dark patterns fixed in place, when there was something to fix. */
  fairScreenshot?: string;
  /** What the agent did to reach this page. */
  arrivedBy: string;
  price?: PricePoint;
}

export interface AgentAction {
  stepIndex: number;
  description: string;
  /** "type" when the agent typed a test location or a search, to reach something it could buy. */
  kind: "click" | "dismiss" | "type";
  /** Where on that step's screenshot the agent clicked. */
  box?: Box;
}

export interface TrueCost {
  advertised: number;
  payable: number;
  currency: string;
}

export interface ScanReport {
  /** Set once the scan is saved; the report then lives at /r/{id}. */
  id?: string;
  url: string;
  score: number;
  grade: { label: string; tone: "clean" | "warn" | "bad" };
  patternsFound: number;
  findingCount: number;
  steps: number;
  durationMs: number;
  aiUsed: boolean;
  trueCost?: TrueCost | null;
  /** "cancel" when the agent tried to cancel a membership instead of buying. */
  mode?: "checkout" | "cancel" | "membership";
  cancel?: CancelResult;
  /** What a membership or subscription on the scanned pages commits you to, and how plainly each term was shown. */
  membership?: MembershipTerms;
  privacy?: PrivacyResult;
  /** What the agent typed before it found something to buy. */
  setup?: { location?: string; search?: string };
}

/** Consent checks on the first page, before the agent clicks anything (DPDP readiness). */
export interface PrivacyResult {
  /** A cookie or consent banner was shown. */
  bannerSeen: boolean;
  /** How the "reject" option compared with "accept". */
  reject: "equal" | "smaller" | "missing" | null;
  /** Tracking requests sent before any answer (host and path). */
  trackersBeforeConsent: string[];
  /** Tracking cookies set before any answer. */
  cookiesBeforeConsent: string[];
  /** Marketing or data-sharing boxes ticked in advance, across the whole walk. */
  preTickedConsent: string[];
}

export interface MembershipClause {
  kind: "trial_converts" | "auto_debit" | "auto_renew" | "lock_in" | "cancel_fee" | "notice" | "cancel_channel" | "no_refund" | "price_change" | "benefits_change";
  /** Plain words: what you agree to. */
  label: string;
  /** The site's own words. */
  quote: string;
  /** The plainest place it was shown: readable on the page, small print, collapsed or in a pop-up, or only on a separate terms page. */
  where: "plain" | "small" | "hidden" | "terms";
  stepIndex: number;
  box?: Box;
  fontSize?: number;
  /** The terms page it came from, when `where` is "terms". */
  url?: string;
}

export interface MembershipTerms {
  clauses: MembershipClause[];
  /** Terms pages the agent read. */
  termsPages: string[];
}

export interface CancelResult {
  /** Whether the agent reached a "your membership has been cancelled" page. */
  reached: boolean;
  /** Clicks from the start page to the end, not counting closed pop-ups. */
  clicks: number;
  /** Pages (or screens) on the way. */
  pages: number;
  /** Discounts or "are you sure" screens put in the way. */
  offers: string[];
  /** Questions that had to be answered before going on. */
  requiredQuestions: number;
}

export interface ScanRecord {
  id: string;
  url: string;
  host: string;
  createdAt: string;
  demo: boolean;
  report: ScanReport;
  steps: StepSnapshot[];
  findings: Finding[];
  actions: AgentAction[];
}

export interface ScanSummary {
  id: string;
  url: string;
  host: string;
  createdAt: string;
  demo: boolean;
  score: number;
  grade: ScanReport["grade"];
  patterns: PatternId[];
  findingCount: number;
  steps: number;
  trueCost?: TrueCost | null;
}

export type ScanEvent =
  | { type: "status"; message: string }
  | { type: "step"; step: StepSnapshot }
  | { type: "finding"; finding: Finding }
  | ({ type: "action" } & AgentAction)
  | { type: "price"; stepIndex: number; price: PricePoint }
  | { type: "fair"; stepIndex: number; screenshot: string; fixes: number }
  | { type: "done"; report: ScanReport }
  | { type: "error"; message: string };

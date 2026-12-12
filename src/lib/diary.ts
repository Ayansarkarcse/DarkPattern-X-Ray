import { stepName } from "./format";
import type { PatternId } from "./patterns";
import type { AgentAction, Finding, StepSnapshot } from "./types";

// "What the shopper went through": the scan retold as a short diary, one entry
// per page, so a reader sees the pressure build up in the order a person meets it.

const PRESSURE: PatternId[] = ["false_urgency", "fake_social_proof", "nagging", "confirm_shaming", "rogue_malware"];
const TRAPS: PatternId[] = ["basket_sneaking", "subscription_trap", "saas_billing", "trick_question", "forced_action", "interface_interference"];
const COST: PatternId[] = ["drip_pricing", "bait_and_switch"];

export interface DiaryEntry {
  stepIndex: number;
  page: string;
  lines: { text: string; tone: "neutral" | "pressure" | "trap" | "cost" }[];
}

const money = (n: number, c: string) => `${c}${Math.round(n).toLocaleString("en-IN")}`;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function buildDiary(steps: StepSnapshot[], findings: Finding[], actions: AgentAction[]): DiaryEntry[] {
  let lastTotal: number | undefined;
  return steps.map((s, i) => {
    const here = findings.filter((f) => f.stepIndex === i);
    const lines: DiaryEntry["lines"] = [];
    if (i > 0) lines.push({ text: `Got here by ${s.arrivedBy.replace(/^./, (c) => c.toLowerCase()).replace(/\.$/, "")}.`, tone: "neutral" });

    for (const a of actions.filter((x) => x.stepIndex === i && x.kind === "type")) {
      lines.push({ text: `Before going on: ${a.description.replace(/^./, (c) => c.toLowerCase())}.`, tone: "neutral" });
    }
    for (const a of actions.filter((x) => x.stepIndex === i && x.kind === "dismiss")) {
      const via = /“(.+)”/.exec(a.description)?.[1];
      const shamed = via && here.some((f) => f.pattern === "confirm_shaming" && f.evidence.includes(via.slice(0, 20)));
      lines.push({
        text: shamed ? `A pop-up blocked the way. The only way past it was to click “${via}”.` : `A pop-up blocked the way${via ? `; closed it with “${via}”` : ""}.`,
        tone: "pressure",
      });
    }

    const pressure = here.filter((f) => PRESSURE.includes(f.pattern) && f.pattern !== "confirm_shaming");
    if (pressure.length) lines.push({ text: `Pushed to hurry or follow the crowd ${plural(pressure.length, "time", "times")}: ${[...new Set(pressure.map((f) => f.title.toLowerCase()))].slice(0, 3).join("; ")}.`, tone: "pressure" });

    const shame = here.filter((f) => f.pattern === "confirm_shaming");
    if (shame.length && !lines.some((l) => l.text.includes("only way past"))) lines.push({ text: `Made to feel bad for saying no: “${shame[0].evidence.replace(/^“|”$/g, "").slice(0, 70)}”.`, tone: "pressure" });

    const ticked = here.filter((f) => f.signal === "prechecked");
    if (ticked.length) lines.push({ text: `Found ${plural(ticked.length, "box", "boxes")} already ticked for extras. The shopper left them as the site set them, which is what most people do.`, tone: "trap" });

    const traps = here.filter((f) => TRAPS.includes(f.pattern) && f.signal !== "prechecked");
    if (traps.length) lines.push({ text: `${plural(traps.length, "trap", "traps")} in the small print or the buttons: ${[...new Set(traps.map((f) => f.title.toLowerCase()))].slice(0, 3).join("; ")}.`, tone: "trap" });

    const cost = here.filter((f) => COST.includes(f.pattern));
    if (cost.length) lines.push({ text: `New costs appeared: ${[...new Set(cost.map((f) => f.title.toLowerCase()))].slice(0, 3).join("; ")}.`, tone: "cost" });

    // Only totals on cart, checkout and payment pages are compared: elsewhere a "total" may belong to another product.
    const inFlow = /cart|bag|basket|checkout|payment|\/pay\b|shipping|review/i.test(`${s.url} ${s.title}`);
    const total = inFlow ? s.price?.total : undefined;
    if (lastTotal === undefined && !inFlow && s.price?.headline && i === 0) lines.push({ text: `Price on screen: ${money(s.price.headline, s.price.currency)}.`, tone: "neutral" });
    if (total !== undefined && s.price) {
      if (lastTotal !== undefined && total > lastTotal) lines.push({ text: `The total went up from ${money(lastTotal, s.price.currency)} to ${money(total, s.price.currency)}.`, tone: "cost" });
      else if (lastTotal === undefined) lines.push({ text: `Total so far: ${money(total, s.price.currency)}.`, tone: "neutral" });
      lastTotal = total;
    }
    if (lines.length === (i > 0 ? 1 : 0)) lines.push({ text: "Nothing tried on this page.", tone: "neutral" });
    return { stepIndex: i, page: stepName(s), lines };
  });
}

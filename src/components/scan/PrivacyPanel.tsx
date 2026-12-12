import type { PrivacyResult } from "@/lib/types";

type Tone = "pass" | "warn" | "fail";
const CHIP: Record<Tone, { label: string; cls: string }> = {
  pass: { label: "OK", cls: "border-clean text-clean" },
  warn: { label: "Check", cls: "border-amber-600 text-amber-700" },
  fail: { label: "Problem", cls: "border-pen text-pen" },
};

function rows(p: PrivacyResult): { title: string; tone: Tone; body: string; list?: string[] }[] {
  const tracked = p.trackersBeforeConsent.length + p.cookiesBeforeConsent.length > 0;
  return [
    p.bannerSeen
      ? {
          title: "Saying no to cookies",
          tone: p.reject === "equal" ? "pass" : p.reject === "smaller" ? "warn" : "fail",
          body:
            p.reject === "equal"
              ? "The banner offers “reject” as plainly as “accept”."
              : p.reject === "smaller"
                ? "The banner has a “reject” option, but it is smaller or plainer than “accept”."
                : "The banner has no way to say no: only “accept” or more options.",
        }
      : {
          title: "Saying no to cookies",
          tone: tracked ? "fail" : "pass",
          body: tracked ? "No consent banner was shown, yet tracking started anyway." : "No consent banner, and no tracking was seen, so none was needed.",
        },
    {
      title: "Tracking before you answered",
      tone: p.trackersBeforeConsent.length ? "fail" : "pass",
      body: p.trackersBeforeConsent.length ? `${p.trackersBeforeConsent.length} tracking request${p.trackersBeforeConsent.length === 1 ? " was" : "s were"} sent before the visitor clicked anything:` : "No tracking requests were seen before the first click.",
      list: p.trackersBeforeConsent,
    },
    {
      title: "Tracking cookies before you answered",
      tone: p.cookiesBeforeConsent.length ? "fail" : "pass",
      body: p.cookiesBeforeConsent.length ? "These tracking cookies were stored before any answer:" : "No known tracking cookies were stored before the first click.",
      list: p.cookiesBeforeConsent,
    },
    {
      title: "Consent ticked for you",
      tone: p.preTickedConsent.length ? "fail" : "pass",
      body: p.preTickedConsent.length ? "Marketing or data-sharing boxes that came already ticked:" : "No marketing or data-sharing boxes were ticked in advance.",
      list: p.preTickedConsent,
    },
  ];
}

/** Consent checks: a readiness check against India's data protection law, not a legal opinion. */
export function PrivacyPanel({ privacy }: { privacy: PrivacyResult }) {
  const r = rows(privacy);
  const problems = r.filter((x) => x.tone !== "pass").length;
  return (
    <section className="mt-16 border-t border-rule pt-10" aria-labelledby="privacy-heading">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 id="privacy-heading" className="text-2xl font-bold">
          Consent and tracking
        </h2>
        <p className="text-sm text-steel">{problems ? `${problems} of ${r.length} checks need attention` : `All ${r.length} checks passed`}. DPDP readiness, not counted in the score.</p>
      </div>
      <ul className="mt-6 grid max-w-5xl gap-x-10 gap-y-6 md:grid-cols-2">
        {r.map((x) => (
          <li key={x.title} className="flex gap-3">
            <span className={`mt-0.5 h-fit shrink-0 rounded border-2 px-1.5 py-0.5 text-xs font-bold ${CHIP[x.tone].cls}`}>{CHIP[x.tone].label}</span>
            <div className="min-w-0">
              <p className="font-semibold">{x.title}</p>
              <p className="mt-0.5 text-sm text-steel">{x.body}</p>
              {x.list && x.list.length > 0 && (
                <ul className="mt-1.5 space-y-0.5 text-sm">
                  {x.list.map((t) => (
                    <li key={t} className="font-medium break-words">
                      {t}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 max-w-[72ch] text-xs leading-relaxed text-steel">
        India’s Digital Personal Data Protection Act, 2023 asks for consent that is free, specific, informed, unconditional and unambiguous, given by a clear affirmative action. Tracking before an answer, or a box
        ticked for you, is not that. Tracking is checked on a logged-out visit before the agent clicks anything (it never accepts cookies); ticked boxes are checked on every page it visits.
      </p>
    </section>
  );
}

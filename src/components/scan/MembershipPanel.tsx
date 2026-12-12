import type { MembershipClause, MembershipTerms } from "@/lib/types";

const WHERE: Record<MembershipClause["where"], { label: string; cls: string; body: string }> = {
  plain: { label: "Shown clearly", cls: "border-clean text-clean", body: "Stated plainly on the page." },
  small: { label: "Small print", cls: "border-amber-600 text-amber-700", body: "Only in small or faint text." },
  hidden: { label: "Hidden", cls: "border-pen text-pen", body: "Only inside a collapsed section or pop-up." },
  terms: { label: "Terms page only", cls: "border-pen text-pen", body: "Only on a separate terms page." },
};

// Most consequential first.
const ORDER: MembershipClause["kind"][] = ["trial_converts", "auto_debit", "lock_in", "cancel_fee", "no_refund", "auto_renew", "notice", "cancel_channel", "price_change", "benefits_change"];

/** What buying the membership commits you to, and how plainly the site said so before payment. */
export function MembershipPanel({ terms, onPick }: { terms: MembershipTerms; onPick: (stepIndex: number) => void }) {
  const clauses = [...terms.clauses].sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));
  const unclear = clauses.filter((c) => c.where !== "plain").length;
  return (
    <section className="mt-16 border-t border-rule pt-10" aria-labelledby="membership-heading">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 id="membership-heading" className="text-2xl font-bold">
          What joining commits you to
        </h2>
        <p className="text-sm text-steel">
          {clauses.length === 0
            ? "A membership was offered, but no binding terms were found on the pages or the linked terms."
            : unclear
              ? `${unclear} of ${clauses.length} terms weren’t shown plainly before payment.`
              : clauses.length === 1 ? "The one term found was shown plainly." : `All ${clauses.length} terms were shown plainly.`}
        </p>
      </div>
      {clauses.length > 0 && (
        <ul className="mt-6 grid max-w-5xl gap-x-10 gap-y-6 md:grid-cols-2">
          {clauses.map((c) => (
            <li key={c.kind} className="flex gap-3">
              <span className={`mt-0.5 h-fit shrink-0 rounded border-2 px-1.5 py-0.5 text-center text-xs font-bold whitespace-nowrap sm:w-[7.5rem] ${WHERE[c.where].cls}`}>{WHERE[c.where].label}</span>
              <div className="min-w-0">
                <p className="font-semibold">{c.label}</p>
                <p className="mt-1 border-l-2 border-rule pl-3 text-sm break-words text-steel">“{c.quote}”</p>
                <p className="mt-1 text-xs text-steel">
                  {WHERE[c.where].body}{" "}
                  {c.where === "terms" && c.url ? (
                    <a href={c.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
                      Open the terms page
                    </a>
                  ) : (
                    <button className="underline underline-offset-2 hover:text-ink" onClick={() => onPick(c.stepIndex)}>
                      See page {c.stepIndex + 1}
                    </button>
                  )}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-6 max-w-[72ch] text-xs leading-relaxed text-steel">
        Read from the pages the agent visited, including small print and collapsed sections, and from up to two terms pages they link to. Terms that change what you pay or how you leave and aren’t shown plainly
        count as findings. Terms written differently, or only on pages behind a login, can be missed.
      </p>
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { VerdictChip } from "@/components/VerdictChip";
import { gradeColor, money, siteLabel, whenAgo } from "@/lib/format";
import { PATTERN_IDS, PATTERNS } from "@/lib/patterns";
import { leaderboard } from "@/lib/store";
import type { ScanSummary } from "@/lib/types";

export const metadata: Metadata = { title: "Scanned sites, DarkPattern X-Ray" };

function Row({ s, rank, now }: { s: ScanSummary; rank: number; now: number }) {
  const t = s.trueCost;
  const pct = t ? Math.round(((t.payable - t.advertised) / t.advertised) * 100) : null;
  return (
    <li className="border-b border-rule last:border-b-0">
      <Link href={`/r/${s.id}`} className="group grid grid-cols-[1.75rem_minmax(0,1fr)_auto] items-center gap-x-3 md:gap-x-4 gap-y-2 px-4 py-4 hover:bg-paper/70 md:grid-cols-[2.5rem_minmax(0,1.6fr)_8rem_minmax(0,1fr)_7rem_6.5rem] md:px-5">
        <span className="font-pen text-2xl font-bold text-steel tabular-nums">{rank}</span>
        <span className="min-w-0">
          <span className="block text-lg leading-tight font-bold group-hover:underline md:truncate">{siteLabel(s.url, s.demo)}</span>
          <span className="mt-0.5 line-clamp-2 block text-sm text-steel md:truncate">
            {s.patterns.slice(0, 3).map((p) => PATTERNS[p].name.toLowerCase()).join(", ")}
            {s.patterns.length > 3 && `, +${s.patterns.length - 3} more`}
            {s.patterns.length === 0 && "no tricks found"}
          </span>
          {t && pct !== null && <span className="mt-0.5 block text-sm font-semibold text-pen md:hidden">+{pct}% at checkout</span>}
        </span>
        <span className="justify-self-end md:justify-self-start">
          <VerdictChip grade={s.grade} score={s.score} />
        </span>
        <span className="col-span-3 md:col-span-1">
          <span className="flex items-center gap-2 text-sm">
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-rule/60" aria-hidden>
              <span className="block h-full rounded-full" style={{ width: `${Math.max(s.score, 2)}%`, background: gradeColor(s.grade.tone) }} />
            </span>
            <span className="w-24 text-steel tabular-nums">{s.patterns.length} of {PATTERN_IDS.length} tricks</span>
          </span>
        </span>
        <span className="hidden text-sm md:block">
          {t && pct !== null ? (
            <>
              <span className="font-semibold text-pen tabular-nums">+{pct}%</span>
              <span className="block text-steel tabular-nums">{money(t.payable - t.advertised, t.currency)} added</span>
            </>
          ) : (
            <span className="text-steel">Price held</span>
          )}
        </span>
        <span className="hidden text-sm text-steel md:block">{whenAgo(s.createdAt, now)}</span>
      </Link>
    </li>
  );
}

function Table({ rows, now }: { rows: ScanSummary[]; now: number }) {
  return (
    <div className="mt-6 overflow-hidden rounded-md border border-rule bg-sheet">
      <div className="hidden grid-cols-[2.5rem_minmax(0,1.6fr)_8rem_minmax(0,1fr)_7rem_6.5rem] gap-x-4 border-b border-rule bg-paper/60 px-5 py-2 text-xs font-semibold text-steel md:grid" aria-hidden>
        <span>Rank</span>
        <span>Site</span>
        <span>Verdict</span>
        <span>Tricks used</span>
        <span>Price creep</span>
        <span>Scanned</span>
      </div>
      <ol>
        {rows.map((s, i) => (
          <Row key={s.id} s={s} rank={i + 1} now={now} />
        ))}
      </ol>
    </div>
  );
}

async function load() {
  await connection();
  return { all: await leaderboard(), now: Date.now() };
}

export default async function SitesPage() {
  const { all, now } = await load();
  const real = all.filter((s) => !s.demo);
  const demos = all.filter((s) => s.demo);

  return (
    <main className="mx-auto max-w-7xl px-5 pt-12 pb-20 md:px-8">
      <h1 className="text-[clamp(2.2rem,7vw,3.6rem)] leading-none font-extrabold tracking-[-0.03em]">Scanned sites</h1>
      <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-steel">
        Every site X-Rayed on this server, most manipulative first. Each row is the latest scan of that site, with its evidence one click away.
      </p>

      {real.length > 0 ? (
        <Table rows={real} now={now} />
      ) : (
        <div className="mt-8 rounded-md border border-dashed border-rule bg-sheet p-8">
          <p className="font-pen text-2xl font-bold text-pen">a clean sheet, for now</p>
          <p className="mt-1 max-w-[52ch] text-steel">No real sites have been scanned on this server yet. Scan a shopping or travel site and it will appear here.</p>
          <Link href="/" className="mt-5 inline-block rounded-md bg-ink px-5 py-2.5 font-semibold text-white">
            Scan a site
          </Link>
        </div>
      )}

      {demos.length > 0 && (
        <section className="mt-14">
          <h2 className="text-xl font-bold">Demo stores</h2>
          <p className="mt-1 text-sm text-steel">Built into this app to show what the scanner catches, and what it leaves alone.</p>
          <Table rows={demos} now={now} />
        </section>
      )}
    </main>
  );
}

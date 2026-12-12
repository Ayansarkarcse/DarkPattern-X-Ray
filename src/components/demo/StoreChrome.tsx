import Link from "next/link";

export function Earbuds({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 200" className={className} aria-hidden>
      <rect x="0" y="0" width="240" height="200" rx="16" fill="#EEF1F6" />
      <ellipse cx="120" cy="150" rx="70" ry="14" fill="#D9DEE8" />
      <rect x="62" y="86" width="116" height="60" rx="30" fill="#2B3445" />
      <rect x="70" y="92" width="100" height="10" rx="5" fill="#3D4860" />
      <g>
        <circle cx="92" cy="64" r="20" fill="#F7F8FA" stroke="#C9CFDB" strokeWidth="3" />
        <rect x="86" y="72" width="12" height="38" rx="6" fill="#F7F8FA" stroke="#C9CFDB" strokeWidth="3" />
        <circle cx="148" cy="64" r="20" fill="#F7F8FA" stroke="#C9CFDB" strokeWidth="3" />
        <rect x="142" y="72" width="12" height="38" rx="6" fill="#F7F8FA" stroke="#C9CFDB" strokeWidth="3" />
      </g>
    </svg>
  );
}

export function StoreHeader({ name, home, cartHref, accent }: { name: string; home: string; cartHref: string; accent: string }) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-4">
        <Link href={home} className="text-xl font-extrabold tracking-tight" style={{ color: accent }}>
          {name}
        </Link>
        <div className="hidden flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-400 md:block">Search for products, brands and more</div>
        <Link href={cartHref} className="text-sm font-semibold text-slate-700">
          Cart
        </Link>
      </div>
    </header>
  );
}

export function DemoNotice({ honest }: { honest?: boolean }) {
  return (
    <div className="bg-slate-800 px-6 py-1.5 text-center text-xs text-slate-200">
      {honest
        ? "Demo store for DarkPattern X-Ray: built to be fair. Nothing here is for sale."
        : "Demo store for DarkPattern X-Ray: built with deliberate dark patterns. Nothing here is for sale."}
    </div>
  );
}

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

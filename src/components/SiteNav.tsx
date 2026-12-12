"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Scan a site" },
  { href: "/sites", label: "Scanned sites" },
  { href: "/india", label: "India Index" },
  { href: "/extension", label: "Browser extension" },
  { href: "/accuracy", label: "Accuracy" },
];

export function SiteNav() {
  const path = usePathname();
  return (
    <header className="no-print border-b border-rule bg-paper/85 backdrop-blur supports-[backdrop-filter]:bg-paper/70">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-2 px-5 py-3 md:px-8" aria-label="Main">
        <Link href="/" className="flex items-baseline gap-1.5 font-pen text-[1.7rem] leading-none font-bold text-pen">
          DarkPattern X-Ray
        </Link>
        <ul className="-mx-3 flex w-[calc(100%+1.5rem)] items-center gap-x-1 overflow-x-auto text-sm whitespace-nowrap sm:mx-0 sm:w-auto">
          {LINKS.map((l) => {
            const on = l.href === "/" ? path === "/" || path.startsWith("/r/") : path.startsWith(l.href);
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={on ? "page" : undefined}
                  className={`relative inline-block rounded-md px-3 py-1.5 font-semibold transition-colors after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:origin-left after:rounded-full after:bg-pen after:transition-transform after:duration-300 ${on ? "text-ink after:scale-x-100" : "text-steel after:scale-x-0 hover:text-ink hover:after:scale-x-100"}`}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}

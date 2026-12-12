import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="drafting min-h-screen">
      <SiteNav />
      {children}
      <footer className="no-print border-t border-rule">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 px-5 py-8 text-sm text-steel md:px-8">
          <p>
            DarkPattern X-Ray flags designs for a person to review. A finding is evidence, not a legal ruling.{" "}
            <Link href="/privacy" className="underline decoration-rule underline-offset-4 hover:text-ink">
              Privacy
            </Link>
          </p>
          <p>
            Built on India’s 2023 dark patterns guidelines, the EU’s consumer rules and the FTC Act.
          </p>
        </div>
      </footer>
    </div>
  );
}

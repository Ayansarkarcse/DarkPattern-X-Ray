import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Demo store",
  robots: { index: false },
};

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-slate-50 text-slate-900" style={{ fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif" }}>{children}</div>;
}

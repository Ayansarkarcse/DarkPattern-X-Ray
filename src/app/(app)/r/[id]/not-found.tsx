import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-24 md:px-8">
      <p className="font-pen text-3xl font-bold text-pen">no such report</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight">This report doesn’t exist</h1>
      <p className="mt-4 text-steel">The link may be mistyped, or the report was removed from this server.</p>
      <Link href="/" className="mt-8 inline-block rounded-md bg-ink px-5 py-3 font-semibold text-white">
        Scan a site
      </Link>
    </main>
  );
}

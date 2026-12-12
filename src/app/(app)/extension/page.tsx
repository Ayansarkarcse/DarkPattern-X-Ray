import type { Metadata } from "next";
import Image from "next/image";
import { ExtensionDemos } from "@/components/ExtensionDemos";
import page from "../../../../public/extension-preview.png";
import popup from "../../../../public/extension-popup.png";

export const metadata: Metadata = { title: "Browser extension, DarkPattern X-Ray" };

const STEPS = [
  ["Download and unzip", "You get a folder called darkpattern-xray, already set up to use this scanner."],
  ["Open your extensions page", "Go to chrome://extensions (or edge://extensions) and switch on Developer mode, top right."],
  ["Load the folder", "Click “Load unpacked” and choose the darkpattern-xray folder. Pin the icon to your toolbar."],
  ["X-Ray any page", "On a product, cart or checkout page, click the icon or press Alt+Shift+X. The check starts by itself."],
];

const MORE = [
  ["Right-click a link", "and send it to the full agent scan, without opening it first."],
  ["History", "of every page you checked, with its verdict, kept on your computer."],
  ["Works offline", "too: if the scanner can’t be reached, a quick check runs in the browser."],
  ["Show me", "jumps to any finding on the page and flashes it, so nothing is hard to find."],
  ["Fake “was” prices", "caught from your own price history: a “was ₹4,999” the product hasn’t cost in 30 days, or a sale that never ends."],
  ["Complain on WhatsApp", "opens a ready-written message to the National Consumer Helpline, listing what it found."],
];

export default function ExtensionPage() {
  return (
    <main>
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 pt-12 pb-16 md:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:pt-16">
        <div>
          <h1 className="max-w-[13ch] text-[clamp(2.4rem,5.4vw,4.2rem)] leading-[0.98] font-extrabold tracking-[-0.03em]">Your second pair of eyes at checkout.</h1>
          <p className="mt-6 max-w-[50ch] text-lg leading-relaxed text-steel">
            The extension circles the tricks on the page you’re on, unticks the extras you never chose, and remembers what it saw, so a countdown that restarts or a price
            that creeps up can’t fool you twice.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a href="/api/extension" download className="press rounded-md border-2 border-ink bg-pen px-6 py-3 text-lg font-bold text-white shadow-[4px_4px_0_var(--ink)]">
              Download the extension
            </a>
            <p className="text-sm text-steel">
              Free, for Chrome, Edge, Brave and other Chromium browsers.
              <br />
              Version 2.1, about 90 KB.
            </p>
          </div>
        </div>
        <figure>
          <div className="relative pt-6 pr-2 pb-20 sm:pr-6 sm:pb-24 lg:pb-28">
            <div className="overflow-hidden rounded-lg border border-rule bg-sheet shadow-[0_24px_50px_-30px_rgb(20_33_61/0.55)]">
              <div className="flex items-center gap-2 border-b border-rule bg-paper px-4 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rule" />
                <span className="h-2.5 w-2.5 rounded-full bg-rule" />
                <span className="ml-3 flex-1 truncate rounded bg-sheet px-3 py-1 text-xs text-steel">megadeal-bazaar.demo/checkout</span>
                <span className="grid h-6 w-6 place-items-center rounded bg-pen font-pen text-sm font-bold text-white ring-2 ring-pen/30">X</span>
              </div>
              <Image src={page} alt="A checkout page with eight manipulative details circled and numbered in red" className="h-auto w-full" sizes="(min-width: 1024px) 680px, 100vw" priority />
            </div>
            <Image
              src={popup}
              alt="The extension popup: a Predatory verdict, the price that rose from ₹1,999 to ₹2,554, buttons to untick extras and make the small print readable, and a trial reminder"
              className="drop-in absolute top-14 right-0 h-auto w-[44%] max-w-[300px] rounded-lg border-2 border-ink shadow-[5px_5px_0_var(--ink)] sm:right-2"
              sizes="300px"
            />
          </div>
          <figcaption className="mt-4 text-sm text-steel">The demo store’s checkout: eight tricks circled on the page, and in the popup, the fixes it offers.</figcaption>
        </figure>
      </section>

      <section className="border-t border-rule bg-sheet/60" aria-labelledby="does-heading">
        <div className="mx-auto max-w-7xl px-5 py-14 md:px-8">
          <h2 id="does-heading" className="text-3xl font-extrabold tracking-tight">
            Not just a warning. It does something about it.
          </h2>
          <p className="mt-3 max-w-[62ch] leading-relaxed text-steel">Eight things it handles for you on any shopping, travel or subscription site.</p>
          <div className="mt-8">
            <ExtensionDemos />
          </div>
          <dl className="mt-10 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {MORE.map(([k, v]) => (
              <div key={k} className="border-t border-rule pt-3">
                <dt className="inline font-bold">{k} </dt>
                <dd className="inline text-steel">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-rule" aria-labelledby="install-heading">
        <div className="mx-auto max-w-7xl px-5 py-14 md:px-8">
          <h2 id="install-heading" className="text-3xl font-extrabold tracking-tight">
            Install it in a minute
          </h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-4">
            {STEPS.map(([title, body], i) => (
              <li key={title}>
                <span className="font-pen text-4xl font-bold text-pen">{i + 1}</span>
                <p className="mt-1 font-bold">{title}</p>
                <p className="mt-2 text-sm leading-relaxed text-steel">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-rule bg-ink text-white" aria-labelledby="privacy-heading">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-3 md:px-8">
          <h2 id="privacy-heading" className="text-2xl font-extrabold tracking-tight">
            What leaves your browser
          </h2>
          <div>
            <h3 className="font-bold text-hi">Stays on your computer</h3>
            <p className="mt-2 leading-relaxed text-white/75">
              Watch mode, the prices and timers it remembers, your trial reminders and your history. None of it is uploaded.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-hi">Sent when you X-Ray a page</h3>
            <p className="mt-2 leading-relaxed text-white/75">
              The page’s visible text, button labels and prices go to the scanner for the rule checks, and are not kept. Never what you typed into a field, your cookies or passwords.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

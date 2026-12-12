// Small looping before-and-after demos of what the extension does.
// Pure CSS (see the v-* classes in globals.css); with reduced motion each shows its "after".

const L = "v-loop";

function Check({ on }: { on: boolean }) {
  return on ? (
    <span className="grid h-4 w-4 place-items-center rounded-[3px] bg-[#2563eb]">
      <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden>
        <path d="M2.5 6.5 5 9l4.5-6" stroke="white" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </svg>
    </span>
  ) : (
    <span className="block h-4 w-4 rounded-[3px] border-2 border-steel/50 bg-white" />
  );
}

function Loop({ className = "", delay = 0 }: { className?: string; delay?: number }) {
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" className={`pointer-events-none absolute overflow-visible ${className}`} aria-hidden>
      <path
        d="M 60 3 C 88 2 99 12 97 22 C 95 33 72 39 48 38 C 22 37 2 31 3 20 C 4 9 25 2 52 3 C 64 3 72 5 78 8"
        pathLength={1}
        fill="none"
        stroke="var(--pen)"
        strokeWidth="2.4"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        className={`${L} v-draw`}
        style={{ animationDelay: `${delay}ms` }}
      />
    </svg>
  );
}

function Stage({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`relative h-40 overflow-hidden rounded-md border border-rule bg-paper/70 ${className}`}>{children}</div>;
}

const DEMOS: { title: string; body: string; stage: React.ReactNode }[] = [
  {
    title: "Unticks what you never chose",
    body: "One click switches off pre-ticked insurance, donations and marketing consent. The page updates its own total, so you see what you saved.",
    stage: (
      <Stage className="px-5 pt-6 text-sm">
        <div className="flex items-center gap-2.5">
          <span className="relative h-4 w-4">
            <span className={`${L} v-before absolute inset-0`}>
              <Check on />
            </span>
            <span className={`${L} v-after absolute inset-0`}>
              <Check on={false} />
            </span>
          </span>
          <span>Device Protection Plan</span>
          <span className="ml-auto">₹149</span>
        </div>
        <div className="mt-1.5 ml-6 flex items-center gap-2">
          <span className={`${L} v-pop inline-block rounded bg-clean px-1.5 text-[11px] font-semibold text-white`}>Unticked by X-Ray</span>
          <span className={`${L} v-pop inline-block font-pen text-lg leading-none font-bold text-clean`} style={{ animationDelay: "250ms" }}>
            saved ₹159
          </span>
        </div>
        <div className="mt-3 flex items-baseline border-t border-rule pt-3 font-bold">
          Total
          <span className="relative ml-auto inline-block h-5 w-16 text-right">
            <span className={`${L} v-before absolute right-0`}>₹2,457</span>
            <span className={`${L} v-after absolute right-0 text-clean`}>₹2,298</span>
          </span>
        </div>
      </Stage>
    ),
  },
  {
    title: "Catches countdowns that start over",
    body: "It remembers every timer it sees. Come back later and a real deadline has moved on; a fake one has quietly reset.",
    stage: (
      <Stage className="grid grid-cols-2 items-center gap-2 px-4 text-center">
        <div>
          <p className="text-xs text-steel">First visit</p>
          <p className="mt-1 font-mono text-2xl font-bold">09:57</p>
        </div>
        <div className="relative">
          <p className="text-xs text-steel">20 seconds later</p>
          <p className="relative mx-auto mt-1 h-8 w-24 font-mono text-2xl font-bold">
            <span className={`${L} v-before absolute inset-x-0 text-steel`}>09:37</span>
            <span className={`${L} v-after absolute inset-x-0 text-pen`}>09:58</span>
            <Loop className="-inset-x-3 -inset-y-2 h-[calc(100%+1rem)] w-[calc(100%+1.5rem)]" delay={150} />
          </p>
        </div>
        <span className={`${L} v-pop absolute bottom-3 left-1/2 -translate-x-1/2 font-pen text-xl font-bold whitespace-nowrap text-pen`} style={{ animationDelay: "300ms" }}>
          it started over
        </span>
      </Stage>
    ),
  },
  {
    title: "Remembers the price you first saw",
    body: "It notes the price on the product page. When checkout asks for more, it tells you exactly how much more, even pages later.",
    stage: (
      <Stage className="flex items-center justify-center gap-3 px-4">
        <div className="rounded-md border border-rule bg-sheet px-3 py-2 text-center shadow-sm">
          <p className="text-[11px] text-steel">Product page</p>
          <p className="text-xl font-bold">₹1,999</p>
        </div>
        <svg viewBox="0 0 40 12" className="w-8 text-steel" aria-hidden>
          <path d="M1 6h34m-5-5 6 5-6 5" stroke="currentColor" strokeWidth="1.6" fill="none" />
        </svg>
        <div className="relative rounded-md border border-rule bg-sheet px-3 py-2 text-center shadow-sm">
          <p className="text-[11px] text-steel">Checkout</p>
          <p className="relative h-7 w-20 text-xl font-bold">
            <span className={`${L} v-before absolute inset-x-0`}>…</span>
            <span className={`${L} v-after absolute inset-x-0 text-pen`}>₹2,754</span>
          </p>
          <span className={`${L} v-pop absolute -top-4 -right-5 rotate-[-8deg] rounded border-2 border-pen bg-sheet px-1.5 text-sm font-extrabold text-pen`}>+38%</span>
        </div>
      </Stage>
    ),
  },
  {
    title: "Reminds you before a trial charges",
    body: "Spot a free trial that turns paid? One click sets a reminder for two days before it renews, with the price it will charge.",
    stage: (
      <Stage className="px-4 pt-4">
        <div className={`${L} v-slide flex gap-3 rounded-lg border border-rule bg-sheet p-3 shadow-[0_10px_24px_-14px_rgb(20_33_61/0.5)]`}>
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-pen font-pen text-lg font-bold text-white">X</span>
          <div className="min-w-0 text-sm">
            <p className="font-bold">MegaDeal Plus renews in 2 days</p>
            <p className="text-steel">Then ₹299/month. Cancel now to avoid it.</p>
          </div>
        </div>
      </Stage>
    ),
  },
  {
    title: "Watches every page, quietly",
    body: "Turn on watch mode and the icon shows a count on any page with likely tricks. That quick look runs in your browser and sends nothing.",
    stage: (
      <Stage className="px-4 pt-5">
        <div className="flex items-center gap-2 rounded-md border border-rule bg-sheet px-2 py-1.5">
          <span className="h-2 w-2 rounded-full bg-rule" />
          <span className="flex-1 truncate rounded bg-paper px-2 py-0.5 text-xs text-steel">megadeal.example/product</span>
          <span className="relative grid h-6 w-6 place-items-center rounded bg-pen font-pen text-sm font-bold text-white">
            X
            <span className={`${L} v-pop absolute -top-2 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 font-sans text-[10px] text-white ring-2 ring-white`}>5</span>
          </span>
        </div>
        <div className={`${L} v-drop mt-2 ml-auto max-w-[85%] rounded-md bg-ink px-2.5 py-1.5 text-xs leading-snug text-white`} style={{ animationDelay: "150ms" }}>
          5 possible tricks on this page. Click to X-Ray it.
        </div>
      </Stage>
    ),
  },
  {
    title: "Makes the small print readable",
    body: "Grey, 9-pixel renewal terms are enlarged and highlighted right where they sit, so you read them before you agree.",
    stage: (
      <Stage className="px-5 pt-6 text-sm">
        <p className="font-bold">Activate MegaDeal Plus: FREE for 30 days!</p>
        <p className="mt-0.5 text-steel">Free delivery and early sale access</p>
        <p className={`${L} v-grow mt-2 inline-block rounded bg-hi px-1 text-[13px] leading-snug text-ink`}>₹299/month after the trial. Renews automatically.</p>
      </Stage>
    ),
  },
  {
    title: "Quiets the pressure",
    body: "Viewer counts, “only 3 left” and ticking timers are greyed out and labelled for what they are: claims nobody can check.",
    stage: (
      <Stage className="space-y-2.5 px-5 pt-6 text-sm">
        <p className={`${L} v-strike font-semibold text-pen line-through decoration-2`}>Hurry! Only 3 left in stock</p>
        <p className={`${L} v-strike text-[#b45309] line-through decoration-2`} style={{ animationDelay: "120ms" }}>
          27 people are viewing this right now
        </p>
        <span className={`${L} v-pop inline-block rounded bg-clean px-1.5 text-[11px] font-semibold text-white`} style={{ animationDelay: "200ms" }}>
          X-Ray: can’t be verified, ignore it
        </span>
      </Stage>
    ),
  },
  {
    title: "Saves evidence for a complaint",
    body: "A screenshot with the marks plus a text record of the page, the time and every quote, saved straight to your Downloads.",
    stage: (
      <Stage className="flex items-center gap-4 px-5">
        <div className="relative h-28 w-24 shrink-0 rounded border border-rule bg-sheet p-2">
          <span className="block h-1.5 w-12 rounded bg-ink/80" />
          <span className="mt-2 block h-1 w-16 rounded bg-rule" />
          <span className="mt-1.5 block h-1 w-14 rounded bg-rule" />
          <span className="relative mt-3 block h-1 w-10 rounded bg-rule">
            <span className="absolute -inset-x-2 -inset-y-2 rounded-[50%] border-2 border-pen" />
          </span>
          <span className="mt-4 block h-1 w-16 rounded bg-rule" />
          <span className={`${L} v-flash absolute inset-0 rounded bg-white`} />
        </div>
        <div className="space-y-1.5 text-xs whitespace-nowrap">
          <p className={`${L} v-drop rounded border border-rule bg-sheet px-2 py-1 font-semibold`}>megadeal.png</p>
          <p className={`${L} v-drop rounded border border-rule bg-sheet px-2 py-1 font-semibold`} style={{ animationDelay: "160ms" }}>
            megadeal.txt
          </p>
        </div>
      </Stage>
    ),
  },
];

export function ExtensionDemos() {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {DEMOS.map((d) => (
        <li key={d.title} className="flex flex-col rounded-lg border border-rule bg-sheet p-4 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_var(--ink)]">
          {d.stage}
          <h3 className="mt-4 font-bold">{d.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-steel">{d.body}</p>
        </li>
      ))}
    </ul>
  );
}

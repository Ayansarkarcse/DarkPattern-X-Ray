# DarkPattern X-Ray

See the tricks a website plays on you.

Paste a shopping, travel or subscription site. An agent opens it in a clean browser, shops like a real customer (add to cart, checkout, fill forms with fake details), stops before paying, and marks up every manipulative design it finds in red pen on the real screenshots. Each finding cites the rule it breaks in India, the EU and the US, and the app writes a complaint letter you can send.

## Run it

```bash
npm install
npx playwright install chromium   # the browser the agent drives
cp .env.example .env.local        # add GEMINI_API_KEY to turn on Gemini's review (free key: aistudio.google.com/apikey)
npm run dev                       # http://localhost:3000
```

Without an API key, scans run on rule checks only. They still catch 13 kinds of pattern in the demo store. With a free Gemini API key, Gemini also reads each screenshot, catches what rules can't (an item sneaked into the basket, a price that changed between steps), and chooses where to click next.

Try it on the built-in stores:

- `/demo/shop`: **MegaDeal Bazaar**, built with deliberate dark patterns (expected verdict: Predatory, 100 of 100)
- `/demo/fair`: **Plainly Store**, the same product sold honestly (expected verdict: Fair dealing, 0)

## What you get

- **Live scan view.** Watch the agent move through the site. Red-pen circles appear as findings arrive, with markers showing where it clicked, a running score, and a checklist of 15 tricks (India's 13, plus fake social proof and false or misleading claims) that fills in.
- **Gets past the front door.** When a site asks where to deliver, the agent gives a fixed test location (Koramangala, Bengaluru 560034) by pincode, area search or "detect my location". When the start page has nothing to buy, it searches (a term you pass, or one guessed from the site: earphones, milk, Dettol, biryani) and opens the first result that isn't an ad. Both show up in the report as "Agent typed here". Set `XRAY_DEBUG_SETUP=1` to log each click these steps make.
- **Three modes.** "Buying something" walks to the payment page. "Buying a membership" joins a membership or trial up to the payment page (try `/demo/shop/membership` against `/demo/fair/membership`). "Cancelling a membership" walks the cancel flow and counts clicks, retention screens and required questions against a fair exit (try `/demo/shop/account` against `/demo/fair/account`). Links can start any of them: `/?scan=<url>&mode=membership` or `&mode=cancel`.
- **False or misleading marketing.** A "% off" bigger than the crossed-out and current prices show; a promise the checkout breaks ("No extra charges", "Free delivery", then a fee); claims like "Lowest price guaranteed" or "India's No.1" with no source on the page; and, with Gemini, product photos that show a different item from the one sold (a phone on a phone-case listing). Cited under s.2(28) of the Consumer Protection Act, 2019 and the CCPA's 2022 guidelines on misleading advertisements, not as one of the 13 dark patterns.
- **What joining commits you to.** On any membership or subscription offer, the agent reads the terms on the page (including small print and collapsed sections) and up to two linked terms pages, and lists each binding term: a trial that turns paid, auto-debit mandates, automatic renewal, lock-ins, cancellation fees, notice periods, phone-only cancelling, no refunds, prices or benefits that can change. Each is marked "Shown clearly", "Small print", "Hidden" or "Terms page only"; the ones that change what you pay or how you leave and aren't shown plainly count as findings.
- **Fair version.** On each page with findings, an "As found / Fair version" switch shows the same page with the tricks taken out: fake timers and pop-ups hidden, sneaked extras unticked, small print made readable.
- **What the shopper went through.** The scan retold as a diary, page by page.
- **Consent and tracking (DPDP readiness).** Tracking requests and cookies sent before the visitor answered the cookie banner, whether "reject" is as easy as "accept", and consent boxes ticked in advance. Shown separately, not counted in the score.
- **In plain words, in Hindi too.** A short summary that switches between English and Hindi and can be read aloud (Web Speech API, using the device's own voices).
- **True cost.** The price at every step, charted against the advertised price: "₹1,999 became ₹2,754, 38% above the advertised price."
- **Shareable reports.** Every scan is saved at `/r/<id>`, with a link-preview image showing the verdict stamp. Save as PDF prints a clean report.
- **Scanned sites.** `/sites` ranks every site scanned on this server, most manipulative first.
- **Browser extension.** `/extension` downloads a Chrome/Edge extension, already set up to use this server. On the page you're on it:
  - circles the tricks (and jumps to any of them on request);
  - fixes the page: unticks extras you never chose (leaving double-negative boxes for you to read), enlarges hidden small print, greys out pressure claims, closes nag pop-ups;
  - remembers across visits: countdowns that restart, "only 3 left" claims that never change, and the product-page price compared with the checkout total;
  - keeps 60 days of the prices you saw on each product page, and flags a "was ₹X" price higher than the lowest price you saw in the 30 days before (the EU's rule for "was" prices), or a "sale" that never ends;
  - on a membership or subscription offer, lists what joining commits you to (auto-renewal, auto-debit, lock-ins, cancellation fees, notice periods, no refunds, prices that can change), marks each term "Shown clearly", "Small print", "Hidden" or "Terms page only", and reads the terms page it links to from your own tab, so terms behind your sign-in count too;
  - offers a reminder two days before a free trial renews (a Chrome notification);
  - saves evidence (screenshot plus a text record) and copies a summary;
  - watch mode (opt-in) puts a count on the toolbar icon for any page you open, checked locally;
  - "Complain on WhatsApp" opens a ready-written message to the National Consumer Helpline;
  - Alt+Shift+X shortcut, right-click menu, history, and a local fallback when the server is offline.
- **Complaint letter.** For India, the EU or the US, citing the rule each practice breaks (for India: the CCPA Annexure 1 item, s.18 and s.21 of the Consumer Protection Act, and Rule 4(9) of the E-Commerce Rules for pre-ticked boxes), with matching CCPA orders as precedents, the price rise, and a link to the evidence. For India there is also a one-tap WhatsApp message to the National Consumer Helpline (8800001915), a "Call 1915" button, and e-Jagriti for formal cases.
- **Self-audit for businesses.** Each report offers a Markdown self-audit laid out by the 13 Annexure 1 items, with what to change. `npm run audit -- <url>` does the same from the command line and exits with code 1 when something is found, so it can fail a build; `examples/dark-pattern-audit.yml` is a GitHub Actions example. A pre-audit aid, not a certificate.
- **Accuracy.** `/accuracy` publishes precision and recall on 42 labelled test pages (`/demo/eval`), including honest pages built to look suspicious, with every miss and false alarm listed. Run `npm run eval` (rules only) or `npm run eval -- --ai`.
- **India Dark Pattern Index.** `npm run batch -- <list>` scans a list of sites one at a time (obeying robots.txt, pausing between sites, rule checks only unless `--ai`) and publishes `/india`: share of sites with each pattern, median price rise, by sector. `scripts/india-sites.example.txt` is a starting list; read the notes in it first. `scripts/demo-sites.txt` runs it on the demo stores.
- **Telegram bot.** `TELEGRAM_BOT_TOKEN=… npm run bot`: send it a link, get the verdict, the top findings and the report link. `/cancel <link>` checks a cancel flow. Uses long polling, so it needs no public address. Report links use this machine's Wi-Fi address, so they open on phones on the same network; set `XRAY_PUBLIC_URL` to a deployed or tunnelled address for phones elsewhere (and add a tunnel's host to `XRAY_DEV_ORIGINS` when running `next dev`).
- **Privacy page.** `/privacy` lists everything that leaves the visitor's device and where it goes.
- Keyboard: ← → move between pages, J / K move between findings.

## How it works

| Part | File |
| --- | --- |
| In-page detector: pre-ticked boxes, ticking timers, tiny or low-contrast renewal terms, late fees, guilt-trip buttons, cookie banners without a reject option, nag pop-ups, double-negative consent | `src/lib/scanner/probe.ts` |
| Turns detector signals into findings | `src/lib/scanner/rules.ts` |
| Gemini's review of each page (screenshot + element list), with JSON-schema output, automatic model choice and fallback to the next model when one is busy or slow | `src/lib/scanner/ai.ts` |
| The browsing agent: step loop, pop-up handling, form filling, the never-pay rule | `src/lib/scanner/agent.ts` |
| Streaming API (NDJSON); saves each finished scan | `src/app/api/scan/route.ts` |
| Single-page check used by the extension | `src/app/api/inspect/route.ts` |
| Extension download (zipped on the fly with this server's address) | `src/app/api/extension/route.ts`, `extension/` |
| Extension: popup, page fixes, memory, reminders, watch mode | `extension/popup.js`, `extension/lib.js`, `extension/background.js` |
| Saved scans (JSON files in `XRAY_DATA_DIR`, default `./data`) | `src/lib/store.ts` |
| Report page, price chart | `src/components/scan/ScanView.tsx`, `PriceCreep.tsx` |
| Pattern taxonomy, legal references, scoring | `src/lib/patterns.ts` |
| Complaint letter | `src/lib/complaint.ts` |
| Red-pen markup | `src/components/RedPen.tsx` |
| Cancel mode, fair-version screenshots, consent checks | `src/lib/scanner/agent.ts` |
| Accuracy test pages and scoring | `src/lib/eval/`, `src/app/demo/eval/`, `src/app/api/eval/route.ts` |
| Self-audit by CCPA item | `src/lib/selfaudit.ts`, `src/app/api/audit/[id]/route.ts`, `scripts/audit.mjs` |
| India Dark Pattern Index | `src/lib/india.ts`, `scripts/batch.mjs`, `src/app/api/india/route.ts` |
| Shopper's diary, Hindi summary | `src/lib/diary.ts`, `src/lib/i18n.ts` |
| Telegram bot | `scripts/telegram-bot.mjs` |

To install the extension, download it from the site's Browser extension page (or `/api/extension`). Don't load the `extension/` folder directly: the download adds `config.js` (this server's address), `probe.js` and `terms.js` (built from `src/lib/scanner/probe.ts` and `terms.ts`), which the extension needs.

Safety rules built into the agent: it never clicks pay or place-order buttons (in cancel mode it does click "confirm cancellation", which only matters on a site where it is logged in, and it never logs in); it never fills card, UPI, OTP or password fields; it stays on the scanned site; and it refuses private-network addresses (except this app's own demo stores).

## Deploy

The `Dockerfile` uses Playwright's official image, which bundles the matching Chromium. On Railway: create a service from this repo, set `GEMINI_API_KEY` and `XRAY_ADMIN_TOKEN` (needed to run the accuracy test or save an index on a deployed server), attach a volume and set `XRAY_DATA_DIR` to its mount path so saved reports survive redeploys, then deploy. Any Docker host works the same way. Serverless hosts (such as Vercel functions) can't run a full browser, so use a container host.

## Pitch (3 minutes)

**0:00 The problem.** “Picture earbuds advertised at ₹1,999. By the payment page you owe ₹2,754: a protection plan you never chose, three fees you never saw, a price ‘updated due to demand’, and a membership hidden in grey 10-pixel text.” That is exactly the demo store you’re about to see, and every trick in it is common on real sites. India’s consumer authority named 13 dark patterns in 2023 and made them illegal, the EU and US have similar rules, but nobody checks sites at scale. Complaints depend on shoppers noticing tricks designed not to be noticed.

**0:40 Live demo.** Paste MegaDeal Bazaar. The audience watches the agent shop: it closes the pop-up by clicking “No thanks, I prefer paying full price” (and records that as evidence), adds to cart, checks out with fake details, and stops at the Pay button. Red-pen circles appear on each page as findings arrive. The verdict stamp lands: Predatory.

**1:40 The contrast.** Scan Plainly Store, the same product sold honestly: Fair dealing, zero findings. It doesn’t flag everything.

**2:00 Real site.** Ask a judge to name a shopping site and scan it live. (Rehearse two or three real sites beforehand in case a site blocks automated browsers.)

**2:10 The output.** Point at the price chart: ₹1,999 became ₹2,754. Click any finding: it jumps to the evidence. Open “Report it”: a complaint letter citing the exact clause for each practice, ready for the National Consumer Helpline. Copy the share link and paste it in the team chat: the preview shows the verdict stamp.

**2:30 While you shop.** Open the demo checkout with the extension installed, click X-Ray this page: eight tricks circled in a second. Then show Scanned sites, the leaderboard every scan feeds.

**2:50 Where it goes.** A monitoring service that regulators and compliance teams run across thousands of sites a day.

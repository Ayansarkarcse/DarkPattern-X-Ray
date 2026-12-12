import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacy, DarkPattern X-Ray" };

const ROWS: { what: string; sent: string; kept: string }[] = [
  {
    what: "Scanning a site on this website",
    sent: "The address you type. Our server’s browser visits it as a new shopper with no account, adds one item to the cart and stops at the payment page.",
    kept: "The report: the address, screenshots of the pages it saw, the findings and the prices. Reports are public at their link so they can be shared as evidence. You aren’t part of it: no name, account, IP address or cookie is stored with it.",
  },
  {
    what: "Gemini review (when the server has a key)",
    sent: "Each screenshot and the visible text of each page the agent visits are sent to Google’s Gemini API.",
    kept: "Nothing extra by us. Google’s free tier may use what it is sent to improve its products, which is why the agent only ever visits pages as a logged-out shopper.",
  },
  {
    what: "Checking a page with the browser extension",
    sent: "Only when you press Check: the text and button labels of the page, the position of each element, and prices. Never what you typed into a field, your passwords, cookies or browsing history.",
    kept: "Nothing on the server: the check is answered and forgotten. If the server can’t be reached, the extension checks the page by itself.",
  },
  {
    what: "Price history, watched sites and reminders in the extension",
    sent: "Nothing.",
    kept: "On your computer only, in the extension’s own storage. Removing the extension deletes it.",
  },
  {
    what: "Complaint letters and WhatsApp",
    sent: "Nothing, until you send it. The letter is written in your browser; the WhatsApp button opens a message to the National Consumer Helpline that you can read and edit first.",
    kept: "Nothing.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 pt-12 pb-20 md:px-8">
      <h1 className="text-[clamp(2.2rem,7vw,3.6rem)] leading-none font-extrabold tracking-[-0.03em]">Privacy</h1>
      <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-steel">
        A tool that catches sites taking more than they should has to take as little as it can. Here is everything that leaves your device, and where it goes.
      </p>

      <div className="mt-10 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm leading-relaxed">
          <thead className="text-steel">
            <tr className="border-b-2 border-ink">
              <th className="w-[22%] py-2 pr-6 font-semibold">Feature</th>
              <th className="w-[39%] py-2 pr-6 font-semibold">What is sent</th>
              <th className="py-2 font-semibold">What is kept</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.what} className="border-b border-rule align-top">
                <th scope="row" className="py-4 pr-6 font-semibold">
                  {r.what}
                </th>
                <td className="py-4 pr-6">{r.sent}</td>
                <td className="py-4">{r.kept}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="mt-12 grid max-w-5xl gap-10 md:grid-cols-2">
        <div>
          <h2 className="text-xl font-bold">What the agent never does</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-steel">
            <li>Log in, create an account or enter personal details.</li>
            <li>Press a final “Pay” or “Place order” button.</li>
            <li>Visit private or local network addresses.</li>
            <li>Untick boxes or change choices for you: it records what the site set.</li>
            <li>
              Use your location. When a site asks where to deliver, it gives the same test location every time (Koramangala, Bengaluru 560034), and the browser reports that place if asked.
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-xl font-bold">No tracking here</h2>
          <p className="mt-3 text-steel">
            This website sets no cookies and runs no analytics or advertising scripts. The one exception is the deliberately shady demo store, which sets a harmless test cookie so the consent check has something to catch. The extension asks for access to a site only when you switch on watching for it, and you can take that
            back from Chrome’s extension settings.
          </p>
        </div>
      </section>

      <p className="mt-12 max-w-[62ch] text-sm text-steel">
        Want a report taken down, for example because it shows something it shouldn’t? Contact whoever runs this server. If you run it, delete the scan’s file from the data folder. See also{" "}
        <Link href="/accuracy" className="font-semibold text-ink underline decoration-pen underline-offset-4">
          how accurate the checks are
        </Link>
        .
      </p>
    </main>
  );
}

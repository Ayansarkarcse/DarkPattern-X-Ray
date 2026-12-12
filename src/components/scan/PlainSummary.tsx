"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { plainSummary, UI, type Lang } from "@/lib/i18n";
import { PATTERNS, type PatternId } from "@/lib/patterns";
import type { Finding, ScanReport } from "@/lib/types";

const LOCALE: Record<Lang, string> = { en: "en-IN", hi: "hi-IN" };

// The browser's list of voices loads late, so subscribe to it rather than reading it once.
const subscribeVoices = (cb: () => void) => {
  if (typeof speechSynthesis === "undefined") return () => {};
  speechSynthesis.addEventListener("voiceschanged", cb);
  return () => speechSynthesis.removeEventListener("voiceschanged", cb);
};
const voiceKey = () => (typeof speechSynthesis === "undefined" ? "" : speechSynthesis.getVoices().map((v) => v.lang).join(","));

function pickVoice(lang: Lang) {
  const voices = speechSynthesis.getVoices();
  const want = LOCALE[lang].toLowerCase();
  return voices.find((v) => v.lang.toLowerCase() === want) ?? voices.find((v) => v.lang.toLowerCase().startsWith(lang));
}

/** The result in a few short sentences, in English or Hindi, with read-aloud. */
export function PlainSummary({ report, findings }: { report: ScanReport; findings: Finding[] }) {
  const [lang, setLang] = useState<Lang>("en");
  const [speaking, setSpeaking] = useState(false);
  const voices = useSyncExternalStore(subscribeVoices, voiceKey, () => "");
  const canSpeak = voices !== "" && voices.toLowerCase().split(",").some((l) => l.startsWith(lang));

  const lines = useMemo(() => {
    const ids = [...new Set(findings.map((f) => f.pattern))] as PatternId[];
    ids.sort((a, b) => PATTERNS[b].severity - PATTERNS[a].severity);
    return plainSummary({ lang, score: report.score, grade: report.grade.label, trueCost: report.trueCost, patterns: ids.map((id) => ({ id, name: PATTERNS[id].name, harm: PATTERNS[id].harm })) });
  }, [lang, report, findings]);

  useEffect(() => () => {
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
  }, []);

  const speak = () => {
    speechSynthesis.cancel();
    if (speaking) return setSpeaking(false);
    const voice = pickVoice(lang);
    const parts = lines.map((l) => (l.sub ? `${l.text}. ${l.sub}` : l.text));
    parts.forEach((text, i) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = LOCALE[lang];
      if (voice) u.voice = voice;
      u.rate = 0.95;
      if (i === parts.length - 1) u.onend = u.onerror = () => setSpeaking(false);
      speechSynthesis.speak(u);
    });
    setSpeaking(true);
  };

  const switchLang = () => {
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    setSpeaking(false);
    setLang(lang === "en" ? "hi" : "en");
  };

  const t = UI[lang];
  return (
    <section className="no-print mt-16 border-t border-rule pt-10" aria-labelledby="plain-heading" lang={LOCALE[lang]}>
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="plain-heading" className="mr-auto text-2xl font-bold">
          {t.heading}
        </h2>
        <button type="button" onClick={switchLang} className="rounded-md border border-rule bg-sheet px-4 py-2 text-sm font-semibold hover:border-ink" lang={lang === "en" ? "hi-IN" : "en-IN"}>
          {t.switchTo}
        </button>
        <button
          type="button"
          onClick={speak}
          disabled={!canSpeak}
          aria-pressed={speaking}
          className="inline-flex items-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
          title={canSpeak ? undefined : t.noVoice}
        >
          <svg aria-hidden viewBox="0 0 20 20" className="h-4 w-4 fill-current">
            {speaking ? <rect x="5" y="5" width="10" height="10" rx="1" /> : <path d="M3 8v4h3l4 3V5L6 8H3zm10.5 2a3.5 3.5 0 0 0-2-3.2v6.4a3.5 3.5 0 0 0 2-3.2zm-2-6.8v1.6a5.5 5.5 0 0 1 0 10.4v1.6a7 7 0 0 0 0-13.6z" />}
          </svg>
          {speaking ? t.stop : t.listen}
        </button>
      </div>
      {!canSpeak && voices !== "" && <p className="mt-2 text-xs text-steel">{t.noVoice}</p>}
      <ul className="mt-5 max-w-[68ch] space-y-3 text-[1.05rem] leading-relaxed">
        {lines.map((l, i) => (
          <li key={i} className={l.sub ? "border-l-2 border-pen pl-4" : ""}>
            <span className={l.sub ? "font-semibold" : ""}>{l.text}</span>
            {l.sub && <span className="block text-steel">{l.sub}</span>}
          </li>
        ))}
      </ul>
      {lang === "hi" && <p className="mt-4 text-xs text-steel">हिंदी अनुवाद मशीन की मदद से बना है; किसी शब्द पर संदेह हो तो अंग्रेज़ी रिपोर्ट देखें।</p>}
    </section>
  );
}

import type { PatternId } from "./patterns";

// Plain-language summaries in English and Hindi. Kept short and concrete so
// they read well aloud. A native speaker should review the Hindi before a
// public launch.

export type Lang = "en" | "hi";

export const PATTERN_HI: Record<PatternId, { name: string; harm: string }> = {
  false_urgency: { name: "झूठी जल्दबाज़ी", harm: "जल्दबाज़ी में आप बिना दाम मिलाए या शर्तें पढ़े ख़रीद लेते हैं।" },
  fake_social_proof: { name: "दूसरे ख़रीदारों का झूठा दबाव", harm: "बनावटी माँग से सामान ज़्यादा लोकप्रिय और कम उपलब्ध लगता है।" },
  basket_sneaking: { name: "चुपके से कार्ट में सामान जोड़ना", harm: "आप उन चीज़ों के पैसे देते हैं जो आपने चुनी ही नहीं।" },
  confirm_shaming: { name: "शर्मिंदा करके हाँ कहलवाना", harm: "अपराधबोध के कारण आप ऐसे ऑफ़र ले लेते हैं जो आप नहीं चाहते थे।" },
  forced_action: { name: "ज़बरदस्ती की शर्त", harm: "जिस काम के लिए ज़रूरत नहीं, उसके लिए आपसे खाता, ऐप या जानकारी माँगी जाती है।" },
  subscription_trap: { name: "सब्सक्रिप्शन का जाल", harm: "“मुफ़्त ट्रायल” चुपचाप ऐसे चार्ज में बदल जाता है जिसके लिए आपने हाँ नहीं कहा।" },
  interface_interference: { name: "डिज़ाइन से गुमराह करना", harm: "मना करने का विकल्प छिपा होने से आप अनचाही चीज़ के लिए हाँ कर देते हैं।" },
  bait_and_switch: { name: "दाम दिखाकर बदल देना", harm: "आप एक सौदा चुनते हैं और आख़िर में आपको उससे महँगा सौदा मिलता है।" },
  drip_pricing: { name: "बाद में जुड़ने वाले छिपे शुल्क", harm: "असली क़ीमत उस क़ीमत से ज़्यादा है जिसे देखकर आपने फ़ैसला किया था।" },
  disguised_ads: { name: "छिपा हुआ विज्ञापन", harm: "आप पैसे देकर दिखाए गए विज्ञापन को निष्पक्ष जानकारी समझ लेते हैं।" },
  nagging: { name: "बार-बार परेशान करना", harm: "रुकावटें बंद कराने के लिए आप हार मानकर हाँ कह देते हैं।" },
  trick_question: { name: "उलझाने वाला सवाल", harm: "आप जो चाहते थे, उसके उलट बात पर सहमति दे देते हैं।" },
  saas_billing: { name: "छिपी ऑटो-डेबिट बिलिंग", harm: "आपके खाते से ऐसे पैसे कटते हैं जिनके लिए आपने साफ़ सहमति नहीं दी।" },
  misleading_claims: { name: "झूठा या भ्रामक दावा", harm: "आप ऐसे दावे के भरोसे फ़ैसला करते हैं जो सच नहीं है।" },
  rogue_malware: { name: "डराने वाली नकली चेतावनी", harm: "डर के कारण आप ऐसा ऐप इंस्टॉल करते हैं या ऐसे पैसे देते हैं जिनकी ज़रूरत नहीं थी।" },
};

const GRADE_HI: Record<string, string> = {
  "Fair dealing": "ईमानदार",
  Pushy: "दबाव डालने वाली",
  Manipulative: "गुमराह करने वाली",
  Predatory: "शोषण करने वाली",
};

const money = (n: number, c: string) => `${c}${Math.round(n).toLocaleString("en-IN")}`;

export const UI: Record<Lang, { heading: string; listen: string; stop: string; noVoice: string; switchTo: string }> = {
  en: { heading: "In plain words", listen: "Listen", stop: "Stop", noVoice: "This device has no voice for this language.", switchTo: "हिंदी में पढ़ें" },
  hi: { heading: "सरल भाषा में", listen: "सुनें", stop: "रोकें", noVoice: "इस डिवाइस में हिंदी आवाज़ उपलब्ध नहीं है।", switchTo: "Read in English" },
};

/** The summary as separate sentences, so it can be shown as a list and read aloud in order. */
export function plainSummary(args: {
  lang: Lang;
  score: number;
  grade: string;
  trueCost?: { advertised: number; payable: number; currency: string } | null;
  patterns: { id: PatternId; name: string; harm: string }[];
}) {
  const { lang, score, grade, trueCost: t, patterns } = args;
  const hi = lang === "hi";
  const lines: { text: string; sub?: string }[] = [];
  lines.push({ text: hi ? `इस साइट को 100 में से ${score} अंक मिले: ${GRADE_HI[grade] ?? grade}। अंक जितने ज़्यादा, तरकीबें उतनी ज़्यादा।` : `This site scored ${score} out of 100: ${grade}. The higher the score, the more tricks it used.` });
  if (t) {
    const extra = money(t.payable - t.advertised, t.currency);
    lines.push({
      text: hi
        ? `आपको ${money(t.advertised, t.currency)} दाम दिखाया गया था। भुगतान के समय यह ${money(t.payable, t.currency)} हो गया, यानी ${extra} ज़्यादा।`
        : `You were shown ${money(t.advertised, t.currency)}. At payment it was ${money(t.payable, t.currency)}, which is ${extra} more.`,
    });
  }
  if (patterns.length) {
    lines.push({ text: hi ? `इसमें ${patterns.length} तरह की तरकीबें मिलीं:` : `It used ${patterns.length} kind${patterns.length === 1 ? "" : "s"} of trick:` });
    for (const p of patterns) {
      lines.push(hi ? { text: PATTERN_HI[p.id].name, sub: PATTERN_HI[p.id].harm } : { text: p.name, sub: p.harm });
    }
    lines.push({
      text: hi
        ? "जल्दबाज़ी न करें। भुगतान से पहले कुल रक़म जाँचें, जो आपने नहीं चुना उसका निशान हटा दें, और शिकायत के लिए राष्ट्रीय उपभोक्ता हेल्पलाइन 1915 पर कॉल करें।"
        : "Don’t rush. Check the final total before you pay, untick anything you didn’t choose, and you can complain to the National Consumer Helpline on 1915.",
    });
  } else {
    lines.push({ text: hi ? "जाँचे गए पन्नों पर कोई तरकीब नहीं मिली।" : "No tricks were found on the pages checked." });
  }
  return lines;
}

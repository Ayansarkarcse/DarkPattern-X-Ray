# Finish DarkPattern X-Ray by proving it works

DarkPattern X-Ray is a complete product. It runs end to end, and the research found no consumer tool in India that combines its parts. The gaps are in proof and fit, not in features. Three things are missing. The detector covers **11 of India's 13 legally specified dark patterns**: it lacks SaaS Billing and Rogue Malwares, and its "fake social proof" category is not on India's list. The team has **no measured accuracy figure**, although the government's own Dark Patterns Buster Hackathon judged on accuracy. And it has **no findings from real Indian sites**: every result so far comes from the two built-in demo stores. The research also shows that detection on its own is now common. The 172 finalists of the 2023 government hackathon all showed working detectors for the 13 patterns, and at least ten Chrome extensions flag fake timers and pre-ticked boxes. Two things set X-Ray apart. One is the **rupee price-creep number** taken from a real walk through checkout. The other is a **complaint built from captured evidence** that a consumer can file in India. Only business-to-business auditors such as darkpattern.in, CareVerification and Total Price do similar walks, and they report to the companies, not to the public. The best use of the remaining hours is therefore proof, reach and action, not more detectors:
- align the categories with India's 13,
- sharpen the Indian legal letter and send it to NCH in one tap,
- run a small accuracy test,
- batch-scan about 25 Indian sites into a dated "India Dark Pattern Index",
- add Hindi with read-aloud.

These five fit in roughly **20 to 35 hours** of work, and each answers a criterion that judges publish.

## The product is complete; the evidence around it is not

**Evidence.** Most published rubrics reward a main path that works end to end, and X-Ray has one. Devfolio, the main Indian hackathon platform, scores five things: Technicality ("Is the project functional?"), Originality, Practicality, Aesthetics and Wow Factor ([Devfolio](https://guide.devfolio.co/docs/guide/judging)). The closest precedent is the Dark Patterns Buster Hackathon (DPBH-2023), run by the Department of Consumer Affairs and IIT (BHU). It scored six things ([BestMediaInfo](https://bestmediainfo.com/2023/12/govt-initiates-hackathon-to-find-solution-to-tackle-dark-patterns-on-online-platforms)):
- innovation,
- a "turn-key" demonstration,
- user experience,
- **accuracy and reliability**,
- **privacy and compliance**,
- performance.

It also asked for crowdsourced pattern identification. In that event, **172+ finalist teams each presented "real-time working models capable of detecting 13 different types of illegal dark patterns"** ([PIB, Feb 2024](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2006886)). Judges' accounts agree on what decides close calls:
- whether the demo ran live,
- showing one "oh, this is possible now" moment rather than a tour of features,
- using realistic demo content,
- admitting limitations, which "raised scores in my sheets".

Sources: [JetBrains, Jun 2026](https://blog.jetbrains.com/ai/2026/06/how-to-win-a-hackathon-notes-from-the-judging-table/); [DEV Community, Jul 2026](https://dev.to/kurbaitaev/what-judges-actually-score-notes-from-a-year-of-hackathon-judging-3p4l); [Devpost](https://info.devpost.com/blog/6-tips-for-making-a-hackathon-demo-video). One former judge disqualified teams that "made up some facts" ([kipply](https://kipp.ly/p/hackathon-tips)).

**Judgement.** X-Ray already scores well on Technicality, Aesthetics and Wow: the live agent, the red-pen marks and the price-creep chart. Compared with the research, seven gaps remain:
1. **Taxonomy fit.** The detector covers 11 of India's 13 patterns.
2. **No accuracy measurement.** DPBH scored this explicitly, and few student teams do it.
3. **No real-site data.** Only the demo stores have been scanned.
4. **English only**, in a market where Indic-language use dominates.
5. **The complaint letter stops at the letter.** It does not route into NCH, the Jagriti app or e-Jagriti.
6. **Subscription traps are checked only through renewal small print.** The detector never walks a cancellation flow.
7. **No business self-audit mode**, even though the regulator has explicitly asked platforms to self-audit.

Two gaps should be stated, not fixed:
- **Mobile apps are out of reach** for a Playwright web walker, and much Indian quick commerce happens in apps. darkpattern.in covers apps with real-device screenshots ([darkpattern.in](https://www.darkpattern.in/)).
- **The Gemini-driven agent can itself be manipulated.** At ICLR 2026, DECEPTICON found that dark patterns steered frontier agents to the malicious outcome in **over 70% of tasks, against 31% for humans** ([ICLR 2026](https://proceedings.iclr.cc/paper_files/paper/2026/file/9afca5107064eb89546fabb4abc379a7-Paper-Conference.pdf)). Logging the agent's own near-misses turns this risk into a demo moment.

## Five shipped features differentiate; the rest are table stakes

**Evidence.** The research found many consumer dark-pattern extensions, all with tiny install bases. Examples include Dapde, Insite, three Chrome Web Store tools all called "Dark Pattern Detector", ShadeGuard, DarkGuard AI and Sieve. Sieve already remembers page claims for 30 days to catch countdowns that reset and "only 3 left" counts that never change, and it offers free-trial reminders ([Sieve](https://github.com/codepurse/Sieve)). Checkout-walking audits exist only as business services. darkpattern.in maps findings to the 13 Annexure 1 clauses for clients such as Flipkart and Myntra ([darkpattern.in](https://www.darkpattern.in/)). Total Price in the UK and CareVerification in the US show the gap between the advertised price and the checkout total ([Total Price](https://totalprice.co.uk/); [CareVerification](https://careverification.com/)). Complaint generators such as Nyaykar (₹49) and Jagrik AI (₹599) draft from the user's own description, not from captured evidence ([Nyaykar](https://www.nyaykar.in/); [Jagrik](https://jagrik.com/consumer-complaint-guide)).

| Existing feature | Status | Evidence |
|---|---|---|
| **Price-creep chart** (advertised → payable, per step) | **Differentiating (strongest)** | No academic system measures this automatically on live sites. The UK government's study did it by hand: 46% of 525 providers dripped fees ([GOV.UK DBT](https://www.gov.uk/government/publications/estimating-the-prevalence-and-impact-of-drip-pricing)). Consumer-side tools are absent; Total Price and CareVerification are paid services sold to businesses. |
| **Complaint letter generated from scan evidence** (India/EU/US) | **Differentiating** | Nyaykar and Jagrik draft from what the user types. None found ties a letter to screenshots, the step where a fee appeared and the legal clause. |
| **Agent walks product → cart → checkout → payment page** | **Differentiating for consumers**; table stakes for businesses | DPBH finalists detected on single pages ([PIB](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2006886)). AppRay's LLM agent finished add-to-cart-and-checkout only **30%** of the time ([arXiv 2411.18084](https://arxiv.org/html/2411.18084v2)). |
| **Extension price memory flags creep at checkout + "You just saved ₹X"** | **Differentiating** | Keepa and BuyHatke track listing prices over *time*. None found tracks the price *within one purchase journey* ([existing tools notes; Keepa](https://chromewebstore.google.com/detail/keepa-amazon-price-tracke/neebplgakaahbhdphmkckjjcegoiijjo); [BuyHatke](https://buyhatke.com/)). No tool found reports rupees saved. That claim is our judgement and was not checked across every extension. |
| **Public shareable reports with OG images + scanned-sites leaderboard** | **Differentiating, with legal risk** | darkpattern.in reports go to the client only. LocalCircles publishes platform-level findings from crowd input ([NDTV Profit](https://www.ndtvprofit.com/business/drip-pricing-seen-on-zomato-flipkart-other-online-platforms-despite-contrary-claims-localcircles-9698056)). |
| Evidence export (screenshot + text) | Partly differentiating | CareVerification sells hashed, timestamped screenshots to businesses. Consumer extensions produce no legal-grade output. |
| Safety rails (never pays, never fills card/UPI/OTP fields, stays on-site, blocks private networks) | Table stakes, but **pitch-worthy** | CareVerification also stops before payment. The rails answer DPBH's "privacy and compliance" criterion and the agent-manipulation findings above. |
| Hybrid detection: in-page rules + Gemini vision | Matches the literature; not unique | A single GPT-4o call scored F1 0.45, while multi-step and rule-refined pipelines scored 0.61–0.89 ([MAS-DPD](https://dl.acm.org/doi/10.1145/3807246.3807265); [DPDGPT](https://www.sciencedirect.com/science/article/abs/pii/S0950584925002757); [AppRay TOSEM](https://dl.acm.org/doi/10.1145/3815579)). |
| Red-pen marks on screenshots | Partly table stakes | darkpattern.in and FairPatterns annotate screenshots. Extensions highlight elements. |
| 0–100 score with three bands | Table stakes | ShadeGuard and a Chrome Web Store detector both give 0–100 scores. DarkGuard gives A+ to F grades. |
| 12 categories | Table stakes, and misaligned with India's list | DPBH finalists all covered 13. ShadeGuard claims 14. |
| Reset-countdown and static "only N left" checks; trial reminders | Table stakes | Sieve, DarkGuard, a Chrome Web Store detector and Dapde already do these. |
| One-click fixes (untick, enlarge, grey out, close nags) | Mostly table stakes | Sieve's "Firm" mode fixes or covers elements; Consent-O-Matic auto-answers cookie banners. Leaving double-negative boxes alone is a careful touch worth mentioning. |
| History, watch badge, right-click menu, shortcut, offline rules, PDF, keyboard navigation, mobile layout, demo stores | Table stakes | Expected polish. The offline rules support the privacy story. The demo stores follow judges' advice to keep the demo reliable. |

**Judgement.** The defensible originality is the **combination**: a consumer-facing tool, India-specific legal mapping, a rupee figure for the price gap, and a chain from evidence to complaint. Every individual detector has a precedent. The pitch should never present the countdown-reset check or the trust score as novel.

## India lists 13 patterns; X-Ray maps 11

**Evidence.** India's binding instrument is still the **Guidelines for Prevention and Regulation of Dark Patterns, 2023**. The CCPA notified it on 30 Nov 2023 under s.18 of the Consumer Protection Act, 2019, and clause 4 states that "No person, including any platform, shall engage in any dark pattern practice". Annexure 1 lists 13 patterns ([CCPA Gazette](https://ccpa.doca.gov.in/files/The%20Guidelines%20for%20Prevention%20and%20Regulation%20of%20Dark%20Patterns%2C%202023_1732707717.pdf)). Ministry answers through Aug 2026 still say "13 specified dark patterns" and mention no amendment ([Rajya Sabha, 3 Aug 2026](https://sansad.in/getFile/annex/271/AU1798_Gxsxwg.pdf?source=pqars)).

SaaS Billing was not a 2024 addition. It joined Trick Question and Rogue Malwares between the 10-pattern draft of Sept 2023 and the final text ([PIB, Oct 2023](https://www.pib.gov.in/PressReleasePage.aspx?PRID=1971567)). The Gazette uses "Trick Question", while PIB often writes "Trick Wording". Letters should use the legal text. Clause 2(i) lets the CCPA add patterns "from time to time", so the category list should be configurable.

| # | India Annexure 1 (exact name) | X-Ray today | Action |
|---|---|---|---|
| 1 | False Urgency | false urgency | Keep |
| 2 | Basket Sneaking | basket sneaking | Keep |
| 3 | Confirm Shaming | confirmshaming | Use the Gazette spelling |
| 4 | Forced Action | forced action | Keep |
| 5 | Subscription Trap | subscription trap | Extend with a cancellation-flow test |
| 6 | Interface Interference | interface interference | Keep |
| 7 | Bait and Switch | bait and switch | Keep |
| 8 | Drip Pricing | drip pricing | Keep |
| 9 | Disguised Advertisement | disguised ads | Use the Gazette name |
| 10 | Nagging | nagging | Keep |
| 11 | Trick Question | trick question | Do not label it "Trick Wording" |
| 12 | **SaaS Billing** | missing | **Add**. Illustrations: a free trial that converts to paid without notice, silent recurring debits, "shady credit card authorization practices" |
| 13 | **Rogue Malwares** | missing | **Add**. Ransomware or scareware used to mislead, e.g. fake "virus detected" pop-ups |
| — | not listed | **fake social proof** | Keep the label, but map it to **False Urgency** in Indian letters. Annexure 1's False Urgency illustration includes "30 others are looking at this right now". In EU letters, cite the Digital Fairness Act (DFA) proposal's "false availability or popularity" blacklist item. In US letters, cite the FTC's 2024 fake-reviews rule ([FTC](https://www.ftc.gov/news-events/news/press-releases/2024/08/federal-trade-commission-announces-final-rule-banning-fake-reviews-testimonials)). |

**Indian enforcement gives the letter its precedents.** The CCPA had issued 42 notices by Feb 2026 ([Rajya Sabha AS117](https://sansad.in/getFile/annex/270/AS117_uQAowH.pdf?source=pqars)). Parliament was told in Aug 2026 that penalties totalled about **₹20 lakh** ([Lok Sabha AU1680](https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU1680_rengiL.pdf?source=lsapps)). Two later orders followed: **Rapido ₹10 lakh** (Sept 2026) for "Higher the price, higher the chance of getting a ride" prompts ([PIB](https://pib.gov.in/PressReleasePage.aspx?PRID=2310526)), and **Ola ₹10 lakh** (Nov 2026) for pre-ride "tip" or "add-on" prompts ([PIB](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2335741&lang=1&reg=3)). LocalCircles reports about ₹1.1 crore across 47 platforms ([NDTV Profit, Oct 2026](https://www.ndtvprofit.com/business/quick-commerce-users-choose-price-over-speed-71-prioritise-value-survey-12260589)). That figure is not reconciled with the Parliament total, so quote the official one.

The matching precedents are:
- **Zepto ₹7 lakh** for drip pricing plus basket sneaking. A price shown as ₹170 "including all taxes" became ₹177.4 at checkout, and Zepto was ordered to self-audit and publish its declarations ([CCPA Zepto order](https://ccpa.doca.gov.in/checkuploaddocs.php?unique_id=&updocs=./uploads/1766468507-Zepto_Final_order__1___1_.pdf)).
- **SpiceJet ₹1 lakh** for pre-ticked enrolment, held to breach **Rule 4(9) of the Consumer Protection (E-Commerce) Rules, 2020** ("consent through explicit, affirmative action rather than pre-ticked defaults") ([PIB, Jul 2026](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2285871&reg=48&lang=2)).
- **FirstCry ₹2 lakh** for adding GST at checkout to an "MRP inclusive of all taxes" price.
- **PharmEasy ₹1 lakh** for an auto-added membership ([Rajya Sabha AU1798](https://sansad.in/getFile/annex/271/AU1798_Gxsxwg.pdf?source=pqars)).
- **PhysicsWallah** for a pre-selected ₹10 donation plus confirm shaming ([CCPA order](https://jagograhakjago.gov.in/CCPA_Orders/Physics_Wallah_Limited_Order_01June2026.pdf)). The ₹5 lakh amount is reported only by the press ([Business Standard](https://www.business-standard.com/industry/news/ccpa-fines-indigo-zepto-bookmyshow-dark-patterns-quick-commerce-penalty-126080600580_1.html)).

**Complaint routes have changed.** Pre-litigation complaints go to the National Consumer Helpline (NCH): **1915** or 1800-11-4000, and **WhatsApp/SMS 8800001915** ([DoCA NCH](http://consumeraffairs.gov.in/pages/nch)). WhatsApp's share of NCH complaints rose from 12% to 21% between Dec 2023 and Dec 2025 ([Lok Sabha AU4255](https://sansad.in/getFile/loksabhaquestions/annex/187/AU4255_0u2S4R.pdf?source=pqals)). The **Jagriti app** registers reported URLs as complaints to the CCPA ([PIB, Dec 2024](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2086980)). Formal cases now go through **e-Jagriti**, which **absorbed e-Daakhil on 1 Jan 2025** ([Lok Sabha AU4255](https://sansad.in/getFile/loksabhaquestions/annex/187/AU4255_0u2S4R.pdf?source=pqals)). Any mention of "e-Daakhil" in the letter is outdated.

**Data protection is not yet enforceable for consent.** Most duties under the DPDP Rules 2025, including withdrawal of consent "comparable" in ease to giving it, apply only from **13 May 2027** ([MeitY Gazette](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf)). Letters should cite DPDP as forthcoming.

**Foreign citations: what to cite and what not to cite.** These matter for the EU, US and UK sections of the letter.

| Jurisdiction | Cite today | Do **not** cite as current law |
|---|---|---|
| EU | UCPD for traders; **DSA Art. 25** for online platforms (X fined €120m, Dec 2025); GDPR/ePrivacy for cookies (CNIL: Google €325m, Shein €150m) ([EC](https://commission.europa.eu/news-and-media/news/commission-fines-x-eu120-million-under-digital-services-act-2025-12-05_en); [CNIL](https://www.cnil.fr/en/cookie-regulation-cnil-continuing-action-plan-initiated-2019-and-has-imposed-two-fines-shein-and)) | The **Digital Fairness Act** is only a proposal (11 Nov 2026, COM(2026) 1100), even though its 10-item dark-pattern blacklist matches India's list closely ([proposal](https://commission.europa.eu/document/download/0575d59f-554f-4a9e-b54b-e6b717175809_en?filename=Proposal%20for%20a%20Digital%20Fairness%20Act_0.pdf)) |
| US | **ROSCA**, **FTC Act §5**, the FTC Fees Rule (tickets and lodging only, since 12 May 2025), California ARL as amended by AB 2863 ([FTC](https://www.ftc.gov/news-events/news/press-releases/2025/05/ftc-rule-unfair-or-deceptive-fees-take-effect-may-12-2025); [CA leginfo](https://leginfo.legislature.ca.gov/faces/codes_displayText.xhtml?article=9.&chapter=1.&division=7.&lawCode=BPC&part=3.&title)) | The **2024 click-to-cancel rule**, vacated on 8 Jul 2025. Only an ANPRM has followed, with no proposed text as of Dec 2026 ([8th Cir.](https://ecf.ca8.uscourts.gov/opndir/25/07/243137P.pdf); [Fed. Reg.](https://www.federalregister.gov/documents/2026/03/13/2026-04952/rule-concerning-the-use-of-prenotification-negative-option-plans)) |
| UK | DMCC Act direct enforcement: CMA fines of up to 10% of turnover, more than £11.8m imposed by Oct 2026, mostly for drip pricing ([CMA](https://competitionandmarkets.blog.gov.uk/2026/10/14/direct-consumer-enforcement-18-months-on/)) | The subscription regime applies only to contracts from **1 Jan 2027** ([legislation.gov.uk](https://www.legislation.gov.uk/ukpga/2024/13/part/4/chapter/2)) |
| Australia / Korea | Korea's six dark-pattern types, in force since 14 Feb 2025 ([KFTC](https://www.ftc.go.kr/eng/downloadBbsFile.do?atchmnflNo=51921)) | Australia's Unfair Trading Practices Act 2026 commences **1 Jul 2027** ([legislation.gov.au](https://www.legislation.gov.au/C2026A00064/asmade/2026-07-06/text/original/epub/OEBPS/document_1/document_1.html)) |

### The 2027 self-audit and 30-day prior-price rules need verification before they go on a slide

The research notes conflict on this point.

- **The 2025 advisory is non-binding.** One note establishes that the **5 Jun 2025 CCPA advisory** asked platforms to self-audit "within 3 months" and *encouraged* self-declarations. Its wording is "advised" and "encouraged" ([CCPA Advisory-7](https://ccpa.doca.gov.in/files/Advisory-7.pdf)).
- **That note found no amendment.** It found no 2025–26 amendments to the E-Commerce Rules on dark patterns, and the CCPA guidelines page (captured Sept 2026) listed no new instrument ([CCPA](https://ccpa.doca.gov.in/guidelines.php)).
- **Another note reports an amendment.** It says **E-Commerce (Amendment) Rules 2026** were notified on 9–10 Sept 2026 and take effect on **1 Jan 2027**. According to that note, the amendment:
  - requires a yearly dark-pattern self-audit and a displayed compliance certificate,
  - defines the "prior price" for any announced discount as the **lowest price in the preceding 30 days**,
  - requires NCH convergence,
  - bans bundled unrelated fees.

  Sources: [PIB, 10 Sep 2026](https://pib.gov.in/PressReleasePage.aspx?PRID=2308759); [ICLG](https://iclg.com/briefing/transparency-by-design-indias-2026-e-commerce-rules-amendment/); a matching Business Standard headline ([Business Standard](https://www.business-standard.com/industry/news/online-shopping-to-get-stricter-consumer-rules-on-pricing-rankings-in-2027-126091400371_1.html)). ICLG notes that the rules leave the certificate's form, auditor qualifications and audit method open.

**Judgement.** The two claims can both be true. A non-binding 2025 advisory could have been followed by a binding 2026 amendment. The Parliament answers that mention no amendment predate the September notification. The CCPA guidelines page may not list E-Commerce Rules, which are a separate instrument; that is our inference. Confidence in the amendment is **moderate**. It rests on one PIB release plus secondary sources, the regulatory researcher did not independently confirm it, and the rule number for the 30-day provision ("4(13)") comes from a single note.

Before any slide says "from 1 Jan 2027", open PIB PRID 2308759 and the Gazette notification. Until then, use this wording: "per a Sept 2026 PIB release, amended E-Commerce Rules due 1 Jan 2027 require yearly self-audits and a 30-day prior-price reference". The self-audit pitch still holds without the amendment, because of the advisory and the Zepto order.

## Ranked additions: proof, reach and action beat new detectors

Effort figures are our judgement for a team that already has the Playwright, Gemini and extension stack. They have not been checked against the codebase. Demo value is also our judgement.

### Do first: highest impact per hour (about 20–35 hours in total)

| Rank | Feature | What it is | Why (evidence) | Effort | Demo value |
|---|---|---|---|---|---|
| 1 | **India-13 taxonomy alignment** | Add SaaS Billing (free trial that needs auto-debit or card details, missing conversion notice, recurring-charge text) and Rogue Malwares (scareware or fake system-alert copy) as rules plus Gemini prompts. Put one example of each into the shady demo store. Rename categories to Gazette names and remap fake social proof. Make the list configurable (cl. 2(i)). Add Rapido/Ola-style "tip for a faster ride" copy to the confirm-shaming rules. | Judges who know DPBH expect all 13 patterns ([PIB](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2006886)). 67% of Indian app and SaaS buyers say a "one-time" purchase turned into a subscription ([LocalCircles](https://www.localcircles.com/a/press/page/dark-patterns-in-apps)). | 4–8 h | High: lets you say "covers all 13 CCPA patterns, using the Gazette names" |
| 2 | **Indian-law letter upgrade + one-tap NCH** | The letter cites the Guidelines (s.18 CPA 2019, cl. 4, Annexure 1 item number and name), Rule 4(9) for pre-ticked boxes, and the closest CCPA precedent for each finding (Zepto, SpiceJet, FirstCry, PharmEasy, McAfee, Rapido/Ola). Add buttons: a `wa.me/918800001915?text=…` prefill, call 1915, report the URL in the Jagriti app, and file on e-Jagriti if unresolved. Also fix the foreign citations as in the table above. | Generators draft without evidence. WhatsApp's share of NCH complaints rose to 21%. NCH logged 5.1 lakh e-commerce grievances in 2025 ([Lok Sabha](https://sansad.in/getFile/lsapps/loksabhaquestions/annex/187/AU2023_v5xE5g.pdf?source=lsapps)). The WhatsApp prefill uses generic wa.me behaviour, not an NCH-documented feature, so never auto-submit. | 3–5 h | High: closes the loop from detection to redress on stage |
| 3 | **Accuracy evaluation** | Label 30–50 screens (demo stores plus saved real pages). Report precision and recall per category, and compare rules only against rules plus Gemini. Put a confusion table and a list of failure cases in the deck. | DPBH scored "accuracy and reliability". Benchmarks: AidUI F1 0.65, UIGuard 0.79, MAS-DPD 0.61, DPDGPT 0.88 ([UIGuard](https://dl.acm.org/doi/10.1145/3586183.3606783); [DPDGPT](https://www.sciencedirect.com/science/article/abs/pii/S0950584925002757)). Admitting limits raises scores. | 4–8 h | High with technical judges; few teams do it |
| 4 | **India Dark Pattern Index (batch scan)** | Overnight scans of about 20–30 Indian e-commerce, quick-commerce, travel and ed-tech sites, giving headline numbers such as share with drip pricing and median price creep. Compare them with ASCI's 52 of 53 apps and LocalCircles' figures. Reuse it to feed the leaderboard and to check self-declarations: 21 of 26 self-declared platforms still showed patterns ([NDTV Profit](https://www.ndtvprofit.com/business/drip-pricing-seen-on-zomato-flipkart-other-online-platforms-despite-contrary-claims-localcircles-9698056)). | Winners anchor their pitch in a concrete local number ([AWS winners](https://aws-agent-hackathon.devpost.com/updates/38140-congratulations-to-the-winners-of-the-aws-ai-agent-global-hackathon)). **Legal caution:** the research did not cover the terms-of-service or crawling legality of specific Indian sites. Check robots.txt and terms, keep volume low, never log in or pay, and report coverage honestly where sites block bots. Phrase results as "observed on [date]; matches CCPA category X", never "guilty". Prefer sector-level figures to naming and shaming, and offer a right of reply. | 6–10 h plus an overnight run | Very high: the strongest Practicality and Impact signal |
| 5 | **Hindi (+1 regional language) with read-aloud** | Gemini translates the findings, plain-language explanations and the letter. Use the browser's Web Speech API for "read this warning aloud". Have a native speaker check the legal phrasing. | 98% of Indian internet users (870m) use Indic languages ([IAMAI–Kantar 2024](https://www.iamai.in/sites/default/files/research/Kantar_%20IAMAI%20report_2024_.pdf)). NCH works in 17 languages. Main detectors are English-only. Accessibility projects won several Google prizes ([Google](https://developers.googleblog.com/en/announcing-the-winners-of-the-gemini-api-developer-competition)). | 3–5 h | Medium-high: a cheap inclusion moment |
| 6 | **Privacy statement + agent-integrity log** | One screen stating what leaves the browser, what goes to Gemini, and what the agent never does. Log each moment the walker was "nudged", e.g. "a pre-ticked add-on was accepted by default; recorded as evidence". | DPBH "privacy and compliance". Agents fall for preselection: only 29% avoided it in SusBench ([SusBench](https://dl.acm.org/doi/10.1145/3742413.3789111)), and DECEPTICON reports over 70%. | 2–3 h | Medium: turns a weakness into a talking point |

### Next: strong but costlier, or dependent on the first group

| Rank | Feature | What it is | Why (evidence) | Effort | Demo value |
|---|---|---|---|---|---|
| 7 | **Discount-claim check (30-day prior price)** | Extend the extension's price memory to keep a per-product history across days. Flag "was ₹X / Y% off" claims that sit above the lowest price the user saw in 30 days. The limit: it covers only prices this user observed. | Hooks into the reported 1 Jan 2027 prior-price rule (unverified, see above). Quick-commerce "special offer" strike-through prices that equalled normal prices have been documented ([Business Standard](https://www.business-standard.com/industry/news/q-commerce-platforms-push-for-bigger-baskets-to-boost-margins-125072501268_1.html)). No price tracker presents this as a legal check. | 4–8 h | Medium-high if the rule is confirmed |
| 8 | **Business self-audit / CI mode** | A CLI plus GitHub Action that exits non-zero on findings. It produces a report per CCPA pattern and a draft self-declaration, labelled "pre-audit aid, not certification". | The June 2025 advisory and the Zepto order call for regular self-audits. 31 platforms had declared by Jul 2026 ([Lok Sabha AU1680](https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU1680_rengiL.pdf?source=lsapps)). darkpattern.in already sells this to large platforms, so position X-Ray as the free option for small sellers. | 6–10 h | Medium-high: a business-model and "future scope" answer |
| 9 | **Cancellation-flow tester** | On the demo stores only: sign up for a trial, then cancel. Count steps, confirm-shaming and retention offers, and report a symmetry score (cancel steps ÷ signup steps). | ICPEN 2024: 81% of auto-renewing services offered no way to turn off auto-renewal at sign-up ([TechCrunch](https://techcrunch.com/2024/07/10/ftc-study-finds-dark-patterns-used-by-a-majority-of-subscription-apps-and-websites/)). GPEN 2024: account deletion took two clicks or fewer on only 17% of sites ([OPC](https://www.priv.gc.ca/en/about-the-opc/what-we-do/international-collaboration/international-privacy-networks/international-privacy-sweep/2024_sweep/opc-sweep-report-2024)). The Amazon order requires cancellation by the same method used to sign up ([FTC](https://www.ftc.gov/news-events/news/press-releases/2025/09/ftc-secures-historic-25-billion-settlement-against-amazon)). | 6–10 h | Medium-high: few detectors measure flows |
| 10 | **"Fair version" before/after** | Re-render the scanned page with the extension's fixes applied, side by side. | Reuses the existing fix logic and is useful for the business mode. | 2–4 h | Medium-high visual impact |
| 11 | **Consent and privacy-deception checks** | Trackers fired before consent (from the network log), how prominent Reject is compared with Accept, pre-ticked marketing opt-ins. Label it "DPDP readiness". | Privacy deception appeared in 79% of top Indian apps but is not one of India's 13 patterns ([ASCI](https://www.ascionline.in/wp-content/uploads/2024/07/Press-Release.-Conscious-Patterns-25.07.24.docx.pdf)). DPDP consent duties apply from May 2027. | 3–6 h | Medium |
| 12 | **Telegram link-check bot** | Paste a link and get a "scanning…" reply, then the score, top three findings and a report link. | Indian consumers prefer messaging channels (the NCH WhatsApp trend). Jago Grahak Jago already gives safety scores for links. | 3–5 h | Medium: a judge can try it from their own phone |

### Stretch or skip

| Feature | Verdict | Reason |
|---|---|---|
| Device/location price comparison (iPhone vs Android user agent) | Stretch | Topical: the CCPA sent notices to Ola and Uber in Jan 2025 ([Reuters](https://www.reuters.com/business/autos-transportation/india-sends-notices-ride-hailing-apps-ola-uber-over-differential-pricing-2025-01-23)). But results are noisy, risky to claim, and personalised pricing is not on India's list. 3–6 h. |
| Android app scanning (adb + uiautomator → Gemini) | Stretch; show a recorded clip only | Relevant (ASCI studied apps), but it takes 1–2+ days and is fragile on stage. |
| Crowd reports + public "hall of shame" | Stretch, seeded from the Index | DPBH asked for crowdsourcing, but it carries moderation and defamation risk and is empty without users. |
| Fake-review detection | Skip | Fakespot shut down in Jul 2025 ([Mozilla](https://blog.mozilla.org/en/mozilla/building-whats-next)). High false-positive rate, and many DPBH teams already tried it. |
| Chatbot/conversational dark patterns, quizzes, categories beyond India's 13 | Skip | Out of scope or low judge value. Twelve categories are already broad, so the gain now lies in proof, not more detectors. |

## A three-minute demo built on the Zepto order

**Judgement.** Run one main path with one memorable moment. Do the live scan on the shady demo store for reliability, and keep pre-recorded real-site scans as backup.

| Time | Beat | On screen / script |
|---|---|---|
| 0:00–0:20 | Hook with a real case | "A product shown at ₹170 'including all taxes' became ₹177.4 at checkout, with a handling charge and a pre-ticked Zepto Pass. The CCPA fined Zepto ₹7 lakh and ordered it to self-audit. NCH received 5.1 lakh e-commerce complaints last year." |
| 0:20–1:20 | Live scan | Paste the MegaDeal Bazaar URL. The agent streams through product, cart, checkout and payment page, then the red-pen marks appear. The price-creep chart shows **₹1,999 → ₹2,754 (+38%)**, against Zepto's +4.4%. Point out that the agent never pays and logs where it was nudged. |
| 1:20–1:50 | Action | Open the generated letter with its Annexure 1 items, Rule 4(9) and the matching CCPA precedent. Tap "Explain in Hindi" so it reads aloud, then "Send to NCH on WhatsApp" with the text pre-filled. |
| 1:50–2:20 | Proof | One slide with the India Dark Pattern Index (dated, by sector) and one slide with precision and recall per category and the failure cases. |
| 2:20–2:40 | Business view | The same scan as a CCPA self-audit report. A GitHub Action fails a pull request that adds a pre-ticked checkbox. Show the "fair version" side by side. |
| 2:40–3:00 | Always-on layer + honesty | The extension catches a countdown that resets on reload and flags price creep at checkout. Close by naming the limits: web only, not apps; Gemini errors; "observed, not adjudicated". |

## Pitch numbers worth quoting

| Statistic | Year | Source |
|---|---|---|
| 52 of 53 top Indian apps used at least one deceptive pattern (2.7 per app); privacy deception 79%, drip pricing 43% | 2024 | [ASCI + Parallel](https://www.ascionline.in/wp-content/uploads/2024/07/Press-Release.-Conscious-Patterns-25.07.24.docx.pdf) |
| 5,11,196 e-commerce grievances to NCH (up from 4,40,187 in 2024) | 2025 | [Lok Sabha, Feb 2026](https://sansad.in/getFile/lsapps/loksabhaquestions/annex/187/AU2023_v5xE5g.pdf?source=lsapps) |
| CCPA: 42 notices; about ₹20 lakh in penalties by Aug 2026, plus Rapido and Ola at ₹10 lakh each | 2026 | [Rajya Sabha](https://sansad.in/getFile/annex/270/AS117_uQAowH.pdf?source=pqars); [Lok Sabha](https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU1680_rengiL.pdf?source=lsapps); [PIB](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2335741&lang=1&reg=3) |
| 21 of 26 platforms that self-declared "dark-pattern-free" still used one; 11 still dripped prices (self-selected survey plus unvalidated AI method) | 2025 | [NDTV Profit / LocalCircles](https://www.ndtvprofit.com/business/drip-pricing-seen-on-zomato-flipkart-other-online-platforms-despite-contrary-claims-localcircles-9698056) |
| Consumers not shown fees upfront spent about 20% more and were 14% more likely to buy | 2022 | [FTC staff report](https://www.ftc.gov/system/files/ftc_gov/pdf/P214800%20Dark%20Patterns%20Report%209.14.2022%20-%20FINAL.pdf?date=2024-03-22) |
| 75.7% of 642 subscription traders used a dark pattern | 2024 | [ICPEN](https://www.icpen.org/news/1360) |
| Amazon Prime settlement: $2.5bn ($1bn penalty + $1.5bn refunds) | 2025 | [FTC](https://www.ftc.gov/news-events/news/press-releases/2025/09/ftc-secures-historic-25-billion-settlement-against-amazon) |
| UK unwanted subscriptions: about £1.6bn a year | 2026 | [UK Government](https://www.gov.uk/government/consultations/consultation-on-the-implementation-of-the-new-subscription-contracts-regime/outcome/government-response-to-consultation-on-the-implementation-of-the-new-subscription-contracts-regime-web-accessible-version) |
| Dark patterns steered AI agents to the harmful outcome in over 70% of tasks (humans 31%) | 2026 | [DECEPTICON, ICLR](https://proceedings.iclr.cc/paper_files/paper/2026/file/9afca5107064eb89546fabb4abc379a7-Paper-Conference.pdf) |
| Best academic tools detect only about 22% of known dark-pattern types | 2024 | [FSE "Shadows in the Interface"](https://dl.acm.org/doi/full/10.1145/3643736) |
| 98% of Indian internet users (870m) use Indic languages | 2024 | [IAMAI–Kantar](https://www.iamai.in/sites/default/files/research/Kantar_%20IAMAI%20report_2024_.pdf) |

Avoid the EU's €7.9bn figure as a "dark pattern" cost: it covers digital consumer problems broadly ([EC](https://ec.europa.eu/commission/presscorner/detail/cs/ip_24_4901)). Also avoid any claim that the US click-to-cancel rule is in force.

## Conclusion

The research changes what "more features" should mean for this team. Detection is now commoditised, and dozens of student extensions and 172 government-hackathon finalists already do it. What remains scarce is a **chain of custody from a rupee overcharge to a filed complaint**: captured on a real Indian checkout, labelled with the exact Gazette category, matched to a CCPA precedent, and handed to NCH in the user's language. Every hour spent strengthening that chain, or proving it with accuracy figures and dated real-site data, is worth more than another detector.

The timing also favours a two-sided story. Consumer-side, enforcement has shifted from notices to fines that cite Annexure 1 categories verbatim. Business-side, several compliance dates arrive in 2027:
- the amended Indian E-Commerce Rules on 1 Jan 2027, if confirmed,
- the UK subscription rules on 1 Jan 2027,
- India's DPDP consent duties on 13 May 2027,
- Australia's Unfair Trading Practices Act on 1 Jul 2027.

An open, free self-audit tool for the long tail of Indian sellers is a credible "future scope" answer, provided the team verifies the 2027 Indian rule before quoting it and never presents a scan as a legal finding.

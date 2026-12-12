# Existing tools, products and research that detect or counter dark patterns (as of Dec 2026)

Context: positioning for "DarkPattern X-Ray". It has two parts. (1) A website where a Playwright agent walks a shopping site's purchase flow up to the payment page. Rule checks plus a vision LLM mark dark patterns on screenshots and score the site. It measures price creep from the advertised price to the payable total and writes a complaint letter citing the law. (2) A Chrome extension that checks the current page, unticks sneaked add-ons, remembers prices across pages, flags countdowns that reset, and sets reminders to cancel free trials.

## Academic work: methods, accuracy, datasets

### Takeaway
Academic detection has moved through four stages: text clustering on crawled checkouts (Mathur 2019), then CV+NLP on single screenshots (AidUI, UIGuard), then multimodal LLMs (DPDGPT, DPGuard, MAS-DPD), and in 2025-26 LLM agents that explore flows (AppRay for mobile, a PETS 2026 agent for privacy-request portals). Reported F1 runs from about 0.6 to 0.89, and accuracy falls sharply for patterns that span several steps or depend on interaction (hidden information, drip pricing). No academic system both walks an e-commerce checkout end to end and measures the price delta. Mathur 2019 came closest, in 2019 and without an LLM.

### Cited Findings
**Princeton "Dark Patterns at Scale" (Mathur et al., CSCW 2019)**
- Crawled about 11K shopping websites with a checkout crawler built on OpenWPM, plus a product-page classifier. Code and data are public under GPL-3.0 — [GitHub aruneshmathur/dark-patterns](https://github.com/aruneshmathur/dark-patterns)
- Found 1,818 dark-pattern instances across 15 types and 7 broader categories (e.g., hidden costs, forced continuity, disguised ads) — [Springer AI & Ethics 2026 review](https://link.springer.com/article/10.1007/s43681-026-01151-x)
- 11.1% of the sites used at least one dark pattern. The method was rule-based heuristics and keywords ("limited time", "only X left"), which "struggle with visual patterns" — [MAS-DPD, CAIC 2026](https://dl.acm.org/doi/10.1145/3807246.3807265)
- Method: a crawler plus text clustering, with manual examination afterwards (semi-automatic) — [DPDGPT, IST 2026](https://www.sciencedirect.com/science/article/abs/pii/S0950584925002757); [Shadows in the Interface, FSE 2024](https://dl.acm.org/doi/full/10.1145/3643736)
- A derived dataset (Yada et al., IEEE BigData 2022) took Mathur's 1,818 texts and added negatives. RoBERTa reached 0.975 accuracy on this text classification task. Public at github.com/yamanalab/ec-darkpattern — [IEEE Xplore](https://ieeexplore.ieee.org/document/10020800)

**AidUI (Mansur et al., ICSE 2023)**
- CV (YOLOv5-based visual cue detection) plus NLP, spatial and colour analysis on web and mobile screenshots. Covers 10 pattern types. Overall P 0.66, R 0.67, F1 0.65, localisation IoU about 0.84. Screenshot-only, so it "may not fully capture dynamic behaviors (e.g., pop-ups triggered by user actions) or time-based manipulations" — [Springer AI & Ethics 2026](https://link.springer.com/article/10.1007/s43681-026-01151-x)
- Its dataset, ContextDP, has 301 instances across 10 patterns and is public — [Shadows in the Interface, FSE 2024](https://dl.acm.org/doi/full/10.1145/3643736)

**UIGuard (Chen et al., UIST 2023)**
- Knowledge-driven mobile detector: Faster-RCNN property extraction plus a rule checker. Dataset of 4,999 benign UIs and 1,353 malicious UIs (1,660 instances, 1,023 apps). Micro P 0.82, R 0.77, F1 0.79. A user study with 58 participants found it raised awareness — [ACM UIST'23](https://dl.acm.org/doi/10.1145/3586183.3606783)
- Mobile only, and the tool is not publicly available — [Shadows in the Interface, FSE 2024](https://dl.acm.org/doi/full/10.1145/3643736)

**Coverage survey (FSE 2024)**
- Across 64 taxonomy types, the 5-6 existing tools detect only 32. The 4 public datasets (ContextDP, Rico'-D, AGM-D/Mathur, LLE-D) hold 5,566 instances and also cover only 32 types — [Shadows in the Interface](https://dl.acm.org/doi/full/10.1145/3643736)

**LLM-based detection (2025-2026)**
- DPDGPT (IST, Feb 2026): a multimodal-LLM pipeline (extract, infer, verify, advanced inference) evaluated on ContextRico-DP (1,524 mobile UIs and 85 web UIs). P 0.86, R 0.91, F1 0.88 across 19 types — [ScienceDirect](https://www.sciencedirect.com/science/article/abs/pii/S0950584925002757)
- DPGuard ("50 Shades of Deceptive Patterns"): a unified taxonomy, a merged dataset of 3,348 deceptive UI images (7,044 instances) and 3,377 benign images, and MLLM detection. In 2,000 popular apps and sites, 25.7% of apps and 49.0% of websites had at least one deceptive pattern — [arXiv 2501.13351](https://arxiv.org/html/2501.13351v3)
- MAS-DPD (CAIC 2026): a multi-agent GPT-4o system with no training. On 162 ContextDP web screenshots it scored micro F1 0.61 (P 0.50, R 0.78), against AidUI's 0.65 F1. Countdown timer F1 was 0.78 and low-stock 0.69. A single GPT-4o call got only F1 0.45 on a 30-sample subset — [ACM](https://dl.acm.org/doi/10.1145/3807246.3807265)
- UX experts vs LLMs (AI & Ethics, May 2026): on 200 GPT-4.1-generated and 200 ContextDP/AidUI images, UX experts had much higher recall (0.99) and agreement (k = 0.75) than LLMs — [Springer](https://link.springer.com/article/10.1007/s43681-026-01151-x)

**Agentic / flow-level detection**
- AppRay (TOSEM 2025): LLM-guided, task-oriented exploration of mobile apps plus random exploration, then a contrastive multi-label classifier and a rule refiner that catch intra-page and inter-page patterns. 2,185 instances, 16 types. Macro/micro F1 0.89/0.85 — [ACM TOSEM](https://dl.acm.org/doi/10.1145/3815579)
- AppRay's task success rates: the "add to cart, proceed to checkout" task succeeded only 30.0% of the time (patterns targeted: sneak into basket, hidden costs, preselection), against 75.14% overall — [arXiv 2411.18084](https://arxiv.org/html/2411.18084v2)
- "On the Suitability of LLM-Driven Agents for Dark Pattern Audits" (PETS 2026): an agent walked privacy-rights request flows on 456 data-broker sites. It completed 81% of workflows at about $0.52 per site (about 287k tokens). Best configuration (few-shot + role + CoT): accuracy 86.7%, F1 80.7%. "Hidden information" F1 was only 54.8%, and the hard part was "aggregating distributed signals across multi-step workflows" — [PoPETs 2026](https://petsymposium.org/popets/2026/popets-2026-0152.pdf); [arXiv 2603.03881](https://arxiv.org/html/2603.03881v1)

**Dark patterns vs AI web agents (relevant to a Playwright/LLM walker)**
- DECEPTICON (ICLR 2026): 700 tasks. Dark patterns steered frontier agents to the malicious outcome in over 70% of tasks, against 31% for humans. Larger models and more reasoning made agents *more* susceptible — [ICLR 2026](https://proceedings.iclr.cc/paper_files/paper/2026/file/9afca5107064eb89546fabb4abc379a7-Paper-Conference.pdf)
- SusBench (IUI 2026): 313 tasks on 55 real sites. Agents and humans both mostly failed to avoid Preselection (29% avoided), Trick Wording (45%) and Hidden Information (11%) — [ACM IUI](https://dl.acm.org/doi/10.1145/3742413.3789111)
- TrickyArena/LiteAgent (IEEE S&P 2026): agents fell for a single dark pattern 41% of the time on average — [IEEE CSDL](https://www.computer.org/csdl/proceedings-article/sp/2026/606500a770/2bojvF4i8JG)
- WebDecept (ACL 2026): GPT-5.1 "consistently fails to detect … price-drift manipulations" and proceeds to checkout. GPT-4o aborted only about 12% of price-drift tasks — [ACL Anthology](https://aclanthology.org/2026.acl-long.1009.pdf)

**Drip-pricing measurement research**
- UK DBT (2023): 525 providers, coded by hand. 46% had at least one dripped fee excluding delivery (72% in transport/communication, 15% in retail). The average checkout was 10 pages, and fees appeared slightly past the halfway point. Estimated consumer cost £595m to £3.5bn a year — [GOV.UK](https://www.gov.uk/government/publications/estimating-the-prevalence-and-impact-of-drip-pricing)
- Lu, Markovits, Miller, Van Loo (2025), a randomised experiment with n = 1,608: drip pricing raised the price paid by up to about 10% (maximum 13%). An automated shopping assistant that flagged a cheaper identical option cut overpayment incidence by 63% — [BU Law](https://scholarship.law.bu.edu/faculty_scholarship/4131/)

### Inferences
- Single-screenshot classifiers cannot see drip pricing, basket sneaking across steps, or countdowns that reset. A walker that records state at each step (product, cart, checkout, payment) addresses exactly the categories where the literature is weakest.
- The agent-susceptibility papers are a design warning. If the X-Ray walker uses an LLM to navigate, it may itself fall for preselected add-ons. That makes it both a risk and a demo opportunity ("our agent was sneaked an add-on; here is the evidence").
- Realistic accuracy claims for a vision-LLM pass: about 0.6-0.9 F1 on salient patterns (timers, low-stock) and much lower on hidden information. Pairing it with deterministic DOM rules is the approach the literature supports (DPDGPT, AppRay rule refiner, MAS-DPD).

### Gaps
- No public benchmark built from Indian e-commerce checkouts (Flipkart, Myntra, Blinkit, etc.) or annotated in Indian languages turned up.
- No academic paper found that automatically measures the advertised-to-payable price delta on live sites at scale. The UK DBT study did it by hand.

## Browser extensions and consumer tools

### Takeaway
Consumer dark-pattern extensions are numerous but tiny: hobby or student projects with 1-80 users. The big consumer tools are adjacent: consent auto-fillers (Consent-O-Matic, about 200K Chrome users), price trackers (Keepa 5M, BuyHatke 1M on Chrome and 8M+ claimed active, Honey 12M after scandal) and subscription managers (Rocket Money). Fakespot was shut down in July 2025. One open-source extension, Sieve, already implements the closest overlap with the X-Ray extension: countdown-reset memory, "only 3 left" consistency checks, pre-checked box handling and free-trial reminders. Its install base is unknown.

### Cited Findings
**Dark-pattern-specific extensions**
- Dapde Pattern Highlighter (German academic project): runs locally and takes two DOM snapshots about 1.5 s apart to detect changing elements. Detects only 4 patterns (countdown, scarcity, social proof, forced continuity), in English and German. It highlights and does not block — [GitHub Dapde/Pattern-Highlighter](https://github.com/Dapde/Pattern-Highlighter)
- Insite (TeenHacks LI 2019 winner): a Chrome extension that classifies dark-pattern text on product pages and highlights it — [GitHub NicholasTung/dark-patterns-recognition](https://github.com/NicholasTung/dark-patterns-recognition)
- "Dark Pattern Detector" (dark-pattern-detector.xyz): fine-tuned TinyBERT, sends page text to a server, 80 users — [Chrome Web Store](https://chromewebstore.google.com/detail/dark-pattern-detector/hflbnjnhcpbgljocmpfgpfgjgmjpjdhj)
- Another "Dark Pattern Detector": 8 modules including "Fake Countdown Timers — detects timers that reset on page reload", pre-checked boxes and sneaky cart additions. Trust score 0-100, English and Korean, 19 users — [Chrome Web Store](https://chromewebstore.google.com/detail/dark-pattern-detector/ohikblohdiiablclgmjhmkkhimhpnjgi)
- A third "Dark Pattern Detector": client-side heuristics, A-F letter grades, a stats dashboard and detection of sneaking pre-checked boxes. User count not shown in the excerpt — [Chrome Web Store](https://chromewebstore.google.com/detail/dark-pattern-detector/lkpekbgiliklbgkdejojjfjelnadedmk)
- ShadeGuard: 14 types, trust score 0-100, per-detection confidence, hidden-fee language detection — [Chrome Web Store](https://chromewebstore.google.com/detail/shadeguard-dark-pattern-d/igmhgkhggceaohfghaaghgacalmabaob)
- Dark Radar (Firefox, Jan 2026): fake countdowns, pre-selected options, hidden costs, link analysis. 1 user — [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/dark-radar/)
- DarkGuard AI (GitHub, Jul 2026): on-device Transformers.js zero-shot plus heuristics. Covers resetting timers, pre-checked add-ons and late-revealed fees, with A+ to F grades and IndexedDB history — [GitHub](https://github.com/PREMRAJESH/DarkGaurd-AI)
- Sieve (open-source "Clean Internet Suite"): its "Dark Pattern Blocker" catches fake timers, confirmshaming, pre-checked boxes and scarcity, with Show me / Undo controls. It "remembers what a page claimed (for 30 days, on your device…) so it can prove a fake: a countdown that restarts when you come back, an 'only 3 left' that never moves…, a sale that 'ends today' every day". It also reads free-trial small print and "offers to remind you two days before". Modes are Gentle (label only), Balanced and Firm (fix or cover) — [GitHub codepurse/Sieve](https://github.com/codepurse/Sieve)
- Ariadne: ML detection of deceptive design in cookie banners only — [GitHub wsg-ariadne/ariadne](https://github.com/wsg-ariadne/ariadne)
- Many student repositories exist, e.g., an LLM (Gemini) scan-and-highlight extension — [GitHub rudrkadam](https://github.com/rudrkadam/Dark-Patterns-Detector); a scikit-learn plus rules extension from K. J. Somaiya — [GitHub Sachi1312](https://github.com/Sachi1312/dark-pattern-detector)

**Consent-banner tools**
- Consent-O-Matic (Aarhus University CAVI): auto-fills CMP pop-ups to the user's preferences, works with more than 200 CMPs, open source — [GitHub cavi-au](https://github.com/cavi-au/consent-o-matic); 200,000 Chrome users — [Chrome Web Store](https://chromewebstore.google.com/detail/consent-o-matic/mdjildafknihdffpkfmmpnpoiajfjnjd?hl=en&gl=us); 137,871 Firefox users — [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/consent-o-matic/)
- Its premise: 90% of consent pop-ups use dark patterns (Nouwens et al., CHI 2020) — [consentomatic.au.dk](https://consentomatic.au.dk/)

**Price trackers**
- Keepa: Amazon-only price-history charts and drop alerts, 5,000,000 Chrome users — [Chrome Web Store](https://chromewebstore.google.com/detail/keepa-amazon-price-tracke/neebplgakaahbhdphmkckjjcegoiijjo)
- BuyHatke (India): 1,000,000 Chrome users — [Chrome Web Store](https://chromewebstore.google.com/detail/buyhatke-price-history-tr/ojplmecpdpgccookcobabopnaifgidhf?hl=en&gl=us). It claims "8M+ Active Users", "Most installed Extension in India" and a "price scanner test — no fake discounts". Features include price history, alerts, compare and auto coupons — [buyhatke.com](https://buyhatke.com/)
- Honey (PayPal): fell from 20M to about 12M Chrome users by 31 Dec 2025 after the MegaLag exposé on affiliate hijacking and suppressed coupons. Google then changed its extension affiliate policy — [9to5Google Dec 2025](https://9to5google.com/2025/12/31/honey-chrome-users-fraud/); [9to5Google Mar 2025](https://9to5google.com/2025/03/31/honey-extension-users-dropped-chrome-march-2025)

**Fake-review checker (defunct)**
- Fakespot was shut down on 1 July 2025, and Firefox's Review Checker on 10 June 2025. Mozilla's reason: "it didn't fit a model we could sustain" — [Mozilla Blog](https://blog.mozilla.org/en/mozilla/building-whats-next)

**Subscription / free-trial tools**
- Rocket Money: finds recurring charges through linked bank accounts. Cancellation for you only on Premium (about $7-14/month), covering more than 1,000 services but not guaranteed — [Rocket Money](https://www.rocketmoney.com/feature/manage-subscriptions)
- Privacy.com virtual cards (merchant-locked, pausable) to defuse free trials; Bobby and Subby are manual renewal-reminder trackers; Trim was absorbed into OneMain — [Well Kept Wallet, Jan 2026](https://wellkeptwallet.com/subscription-manager-apps)
- As of Nov 2026, DoNotPay's pricing page shows no price ("in recess") — [CancelScout](https://cancelscout.com/best-app-to-cancel-subscriptions) (aggregator; treat with care)

**Crowd reporting**
- Dark Patterns Tip Line: users report sightings to inform policymakers — [darkpatternstipline.org](https://darkpatternstipline.org/)

### Inferences
- The idea space for consumer extensions is crowded, but no product has traction. The X-Ray extension's individual features (reset-countdown detection, pre-ticked add-on handling, trial reminders) are **not novel**, because Sieve, DarkGuard and the CWS "Dark Pattern Detector" already have them. What differs is how they combine with India-specific legal mapping and with cross-page price memory tied to the checkout total.
- Price trackers track listing price over *time*. None found tracks the price *within one purchase journey* (listing to cart to payable) for the user.
- With Fakespot gone, fake-review checking is an open consumer niche, though it is outside X-Ray's scope.

### Gaps
- I could not verify Sieve's Chrome Web Store listing or install count, Ninja Cookie's current status, or Honey's 2026 numbers.
- No adoption numbers found for any dark-pattern-specific extension above about 80 users.

## Commercial / B2B compliance tools and government tools

### Takeaway
B2B is where the closest competitors are. **darkpattern.in (Aarvion, India)** already runs an agent that walks live checkout journeys, checks each state through markup, network and screenshot, and maps findings to the 13 CCPA Annexure 1 clauses, with Flipkart and Myntra as named customers. FastComply (DarkShield) and FairPatterns (Paris) sell AI screening. In the US/UK, CareVerification and Total Price already walk to checkout and quantify the fee gap between tag and total. The Indian government side has Jagriti (reporting), Jago Grahak Jago (URL safety score), the Jagriti Dashboard (CCPA monitoring), e-Jagriti (court filing) and NCH. AI complaint-letter generators (Nyaykar, Jagrik AI, GetNyay, Evaakil) already draft CPA 2019 complaints, but none ties a letter to captured dark-pattern evidence.

### Cited Findings
**Indian B2B / audit**
- darkpattern.in (run by Aarvion): "An agent walks your live site. Every state it reaches is checked up to three ways: the markup…, the network responses behind it, and the screenshot". Covers product page, bag, checkout, payment, subscription and cancellation. It produces a PDF report with an annotated screenshot, evidence and the Annexure 1 clause for each finding, plus optional code review "by file and line". Free snapshot of up to 12 screens. Listed customers: Flipkart, Myntra, Shopsy, Cleartrip, Tata AI, Aviva — [darkpattern.in](https://www.darkpattern.in/)
- FastComply "DarkShield": audits websites and apps for dark patterns, built around India CCPA, DPDP, RBI, IRDAI, ASCI, EU DSA and US CPPA. Does not certify compliance — [fastcomply.co](https://www.fastcomply.co/)
- LocalCircles runs an "AI based dark pattern detection engine" combined with more than 250,000 consumer inputs across 392 districts — [LocalCircles Sep 2025](https://www.localcircles.com/a/press/page/ecommerce-dark-patterns-survey)
- ASCI and Parallel HQ (Aug 2024): 52 of 53 top Indian apps had at least one deceptive pattern. Privacy deception 79.2%, interface interference 45.3%, drip pricing 43.4%. They launched a "Conscious Score Calculator" — [Indian Express](https://indianexpress.com/article/technology/tech-news-technology/dark-patterns-study-indian-apps-privacy-9489493); [ASCI report summary](http://www.ascionline.in/wp-content/uploads/2024/08/Consious-Patterns-Report-Summary.pdf)

**International B2B**
- FairPatterns (Amurabi, Paris): multimodal AI screening "reaching 85% accuracy rate" with "over 70 checks per screen", a Figma plug-in, a consent scanner, an "Online Manipulation Observatory", and a User Testing Lab producing "court-ready evidence" scored on a 100-criterion "Exploitation Design Index". Maps findings to legal violations — [fairpatterns.ai](https://www.fairpatterns.ai/); [Dark Pattern Screening](https://www.fairpatterns.ai/solutions/dark-pattern-screening)
- CareVerification (US, junk-fee laws such as CA SB 478): a real browser opens a product, adds to cart, "walk[s] to checkout… stops before address and payment", "print[s] what changed" and sorts each new line into allowed or not, with hashed, timestamped screenshots. Free scan, monitoring $39/month — [careverification.com](https://careverification.com/)
- Total Price (UK DMCCA): "We walk your pricing journey… from browse to checkout". Shows an advertised-to-true-total receipt (e.g., a "24% gap"). Free first check, then £11.99 for 5 credits — [totalprice.co.uk](https://totalprice.co.uk/)
- Halvus drip-pricing checker (UK): reads home and pricing pages only. "We don't place orders or go through checkout. A fee that only appears at checkout won't be caught" — [halvus.io](https://halvus.io/tools/drip-pricing-checker)
- EU eLab: the Commission's AI-powered tool that supports CPC sweeps. In the 2022 sweep, 148 of 399 web shops had dark patterns, and 42 used fake countdown timers — [European Commission Sweeps](https://commission.europa.eu/topics/consumers/consumer-rights-and-complaints/enforcement-consumer-protection/sweeps_en)
- Other regulators' legaltech: Netherlands ACM claim generator, Poland UoKiK "ARBUZ" unfair-terms AI, France SignalConso — [BEUC 2025](https://www.beuc.eu/sites/default/files/publications/BEUC-X-2024-117_AI_consumer_protection-enforcement_background_document.pdf)

**Indian government tools**
- Jago Grahak Jago App ("real-time safety scores for the e-commerce link"), Jagriti App (users report URLs with suspected dark patterns, "registered as complaints to the CCPA") and Jagriti Dashboard (real-time reports on e-commerce URLs for CCPA). Built by IIT (BHU) NCC Lab students Prince Aman and Nameet Mishra, running on the Airawat AI supercomputer, and launched on 24 Dec 2024 — [PIB 22 Dec 2024](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2086980&lang=2&reg=48); [PIB 28 May 2025](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2132170&lang=2&reg=48)
- e-Jagriti (launched 1 Jan 2025): unifies e-Daakhil, OCMS, CONFONET and NCDRC CMS. Online filing, multilingual, AI/ML features. 162,474 cases filed in 2025 — [NIC](https://www.nic.gov.in/project/e-jagriti-a-unified-digital-platform-for-consumer-justice); [Lok Sabha AU1680, Jul 2026](https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU1680_rengiL.pdf?source=lsapps)
- An AI-enabled National Consumer Helpline 2.0 was launched on National Consumer Day 2024 — [PIB 23 Dec 2024](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2087245). NCH received 1.77 million complaints in 2025, about 29% of them about e-commerce — [Business Standard](https://www.business-standard.com/industry/news/online-shopping-to-get-stricter-consumer-rules-on-pricing-rankings-in-2027-126091400371_1.html)

**Complaint-letter generators (India)**
- Nyaykar: accepts input in 11 Indian languages and produces a formal CPA 2019 letter. Routes to the right authority (CCPA, NCH, RBI, etc.) and gives an e-Jagriti/NCH filing cheatsheet. ₹49 for 2 letters. "Powered by Claude AI" — [nyaykar.in](https://www.nyaykar.in/)
- Jagrik AI: produces the five e-Jagriti documents (Index, Proforma, Synopsis, Memo of Parties, Complaint and Affidavit) from a chat, plus an e-Jagriti auto-fill extension. ₹599 per complaint — [jagrik.com](https://jagrik.com/consumer-complaint-guide)
- GetNyay (free templates) and Evaakil's e-Jagriti complaint generator (in-browser, jurisdiction and fee calculator) — [GetNyay](https://getnyay.in/how-to-file-consumer-complaint-india); [Evaakil](https://evaakil.com/e-jagriti-consumer-complaint-generator/)

**Regulatory backdrop (drives B2B demand)**
- CCPA Dark Pattern Guidelines, 30 Nov 2023: 13 patterns, including drip pricing, basket sneaking, false urgency and subscription trap — [Lok Sabha AU4255, Mar 2026](https://sansad.in/getFile/loksabhaquestions/annex/187/AU4255_0u2S4R.pdf?source=pqals)
- CCPA self-audit advisory, 5 Jun 2025: audit within 3 months and self-declare. It cites E-Commerce Rules 4(9), which bans recording consent through pre-ticked checkboxes — [CCPA advisory PDF](https://consumeraffairs.gov.in/public/upload/admin/cmsfiles/whatsnews/CCPA_Advisory_in_terms_of_Consumer_Protection_Act,_2019_on_Self-Audit_by_E-Commerce_Platforms_for_detecting_the_Dark_Patterns_on_their_platforms_to_create_a_fair,_ethical,_and_consumer-centric_digital_ecosystem_dated_05.06.2025_whatsnews.pdf)
- Self-declaration counts: 26 platforms by Dec 2025 — [Lok Sabha AU2817](https://sansad.in/getFile/loksabhaquestions/annex/186/AU2817_8BR8pP.pdf?source=pqals); 29 by Mar 2026 — [Lok Sabha AU4255](https://sansad.in/getFile/loksabhaquestions/annex/187/AU4255_0u2S4R.pdf?source=pqals); 31 by Nov 2026 per LocalCircles — [Inc42 Nov 2026](https://inc42.com/buzz/most-consumer-platforms-rife-with-dark-patterns-despite-regulatory-action-survey)
- E-Commerce (Amendment) Rules 2026, notified 9-10 Sep 2026 and in force from 1 Jan 2027. They require a yearly dark-pattern self-audit and a displayed compliance certificate. Any announced discount must show the "prior price", meaning the lowest price in the preceding 30 days. Platforms must join NCH convergence. Bundled unrelated fees are banned — [PIB 10 Sep 2026](https://pib.gov.in/PressReleasePage.aspx?PRID=2308759); [ICLG](https://iclg.com/briefing/transparency-by-design-indias-2026-e-commerce-rules-amendment/). ICLG notes the rules leave "the form of the certificate, auditor qualifications…, audit methodology" open
- Enforcement: Rapido fined ₹10 lakh on 15 Sep 2026 for confirm shaming and interface interference — [PIB](https://pib.gov.in/PressReleasePage.aspx?PRID=2310526); FirstCry fined ₹2 lakh for drip pricing (GST added at checkout to an "MRP inclusive of all taxes") — [Lok Sabha AU1680](https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU1680_rengiL.pdf?source=lsapps)
- Prevalence: LocalCircles found 94% (334 of 354) of platforms had at least one dark pattern, with drip pricing on 63%. 23 of the 31 self-declarers still had dark patterns — [Inc42](https://inc42.com/buzz/most-consumer-platforms-rife-with-dark-patterns-despite-regulatory-action-survey). In Nov 2025, drip pricing was found on 11 of 26 self-declarers (Flipkart, Myntra, Zomato, Blinkit and others) — [LocalCircles](https://www.localcircles.com/a/press/page/dark-patterns-self-declaration)
- Source conflict: CNBC-TV18 dates the self-audit advisory "June 5, 2024" — [CNBC-TV18](https://www.cnbctv18.com/technology/dark-patterns-remain-rampant-on-indian-online-platforms-despite-crackdown-study-19686409.htm). The primary CCPA document is dated 5 June 2025, so the CNBC date is likely an error.

### Inferences
- "Agent walks checkout + screenshot evidence + CCPA clause mapping" is **already sold in B2B** in India (darkpattern.in) and for price creep in the US/UK (CareVerification, Total Price). X-Ray's angle should therefore be consumer-facing and public: free, any user, any site, a public scorecard, and a complaint letter ready to file.
- The 1 Jan 2027 rules create two hooks: (a) the 30-day prior-price rule, which a cross-page price memory can test from the consumer side ("is this '50% off' real against what you saw?"), and (b) self-declarations that can be checked against reality. LocalCircles already does the latter manually and with crowd input.
- Complaint generators cover the legal-drafting step but take facts from the user's free text. Generating the complaint from machine-captured evidence (screenshots, the price delta, the clause) appears to be unclaimed.

### Gaps
- No public adoption, download or complaint counts found for the Jagriti or Jago Grahak Jago apps. Whether they are still active in late 2026 is unverified.
- Pricing and coverage of FairPatterns, FastComply and darkpattern.in full audits are not public. Their accuracy claims (FairPatterns "85%") are self-reported.

## Hackathons and government challenges (India)

### Takeaway
DoCA and IIT (BHU) ran the Dark Patterns Buster Hackathon (DPBH-2023), launched 26 Oct 2023 with the finale on 17 Feb 2024 and winners felicitated 15 Mar 2024. Most entries were browser extensions doing text/LLM, YOLO or ML detection of the 13 patterns. Its main lasting output is the government Jagriti app suite. I found no evidence of a second DoCA dark-pattern hackathon in 2024-2026, and official sources do not publish the winning team names.

### Cited Findings
- Launch on 26 Oct 2023. Required deliverables were browser extensions, plugins, add-ons and mobile apps detecting "use, type and scale" of dark patterns. Focus areas included pattern detection accuracy, GenAI, crowdsourced pattern identification and cross-browser compatibility — [PIB 26 Oct 2023](https://www.pib.gov.in/PressReleasePage.aspx?PRID=1971567)
- Scale: 40,000+ students registered, 380+ teams in Round 2, 172+ teams shortlisted for the finale, and 500+ students from 50 colleges at the 17 Feb 2024 finale — [PIB 18 Feb 2024](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2006886)
- Notable projects (unnamed): a browser extension on a 7B "indigenously developed" LLM called LARA, LoRA-tuned, reading HTML turned into an RDF DOM graph; serverless AWS Lambda with cross-encoders and multilingual Transformer.js; YOLO text-plus-visual analysis; Random Forest with Google Vision API and a privacy-policy chatbot; and extensions for fake reviews and false urgency — [PIB 18 Feb 2024](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2006886)
- Concluded 15 Mar 2024. In a June 2024 industry session, IIT BHU students demonstrated an LLM-based extension then under development — [DoCA press release Jun 2024](https://consumeraffairs.gov.in/public/upload/admin/cmsfiles/pressRelease/Department_of_Consumer_Affairs_participates_in_interactive_session_on_%E2%80%9Cdark_patterns_and_strategies_to_implement_the_guidelines%E2%80%9D_to_raise_awareness_-_18_June_2024_press_release.pdf)
- According to the Minister, the hackathon's ideas led to the Jagriti App, Jago Grahak Jago App and Jagriti Dashboard — [PIB 28 May 2025](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2132170&lang=2&reg=48); [DoCA Annual Report 2024-25](https://consumeraffairs.gov.in/public/upload/files/1743657766_AR%202024-25_Eng_1744632582.pdf)
- Weak source: a LinkedIn profile says team "The What?" (IIT BHU) won second prize, and that the hackathon drew 1,790 teams from 491 institutes — [LinkedIn](https://linkedin.com/in/ruhi-joshi-ab96b7239). The 491-institute figure conflicts with PIB's "over 150 colleges".

### Inferences
- The DPBH winners worked at single-page detection (text, vision, LLM). From the official descriptions, none walked a checkout or quantified price creep. X-Ray's checkout walk plus rupee delta stands apart from that cohort.
- Judges who know DPBH will expect coverage of all 13 CCPA patterns and multilingual support.

### Gaps
- Official names of the first- and third-prize teams and their projects were not found in PIB or DoCA releases.
- No evidence found of a 2024, 2025 or 2026 successor DoCA dark-pattern hackathon. Smart India Hackathon problem statements were not checked.

## Gaps: what none of them do (positioning)

### Takeaway
Each piece of X-Ray exists somewhere. The checkout walker with screenshot evidence and clause mapping exists as B2B (darkpattern.in, CareVerification, Total Price). Reset-countdown memory and trial reminders exist in Sieve. Complaint letters exist in Nyaykar and Jagrik. Price history exists in Keepa and BuyHatke. No single tool found combines them **for consumers in India**: a free public site scorecard, the advertised-to-payable rupee delta, and a CCPA/E-Commerce-Rules complaint letter generated from captured evidence, with an in-page extension that acts on the page.

### Cited Findings
- Price-creep measurement that walks a real checkout exists only as B2B self-scans for US/UK law (CareVerification stops before payment; Total Price shows the percentage gap) — [CareVerification](https://careverification.com/); [Total Price](https://totalprice.co.uk/). Halvus explicitly does not go through checkout — [Halvus](https://halvus.io/tools/drip-pricing-checker)
- The Indian agentic checkout audit (darkpattern.in) is sold to the platforms themselves, and the report goes to the company, not the public — [darkpattern.in](https://www.darkpattern.in/)
- Consumer extensions highlight and score but do not produce legal output. The most capable one (Sieve) acts in the page (covers, undoes, reminds) but has no legal mapping or price-delta feature — [GitHub Sieve](https://github.com/codepurse/Sieve)
- Complaint generators draft from the user's own account of what happened, with no automated evidence capture — [Nyaykar](https://www.nyaykar.in/); [Jagrik AI](https://jagrik.com/consumer-complaint-guide)
- Regional language: Nyaykar handles 11 Indian languages for letters, and DPBH projects mentioned multilingual Transformer.js. But the main detectors (Dapde) work only in English and German — [Dapde](https://github.com/Dapde/Pattern-Highlighter); [Nyaykar](https://www.nyaykar.in/)
- Academic agents fail most on checkout tasks (AppRay shopping task 30% success) and on hidden information (PETS agent F1 54.8%), so a robust India-specific checkout walker is technically unclaimed — [arXiv 2411.18084](https://arxiv.org/html/2411.18084v2); [arXiv 2603.03881](https://arxiv.org/html/2603.03881v1)
- From 1 Jan 2027, India's rule 4(13) "prior price = lowest price in preceding 30 days" can be tested from the consumer side. Price trackers (BuyHatke, Keepa) show history but are not framed as checks against this legal rule — [PIB 10 Sep 2026](https://pib.gov.in/PressReleasePage.aspx?PRID=2308759); [buyhatke.com](https://buyhatke.com/)

### Inferences
Unclaimed or weakly claimed gaps, strongest first:
1. A consumer-side, public rupee "price creep" number per site (advertised, then cart, then payable), shown as a receipt-style breakdown with each added line labelled as a CCPA pattern (drip pricing, basket sneaking).
2. A complaint generated from evidence: screenshots, the step at which each fee appeared, the Annexure 1 clause, E-Commerce Rule 4(9) for pre-ticked boxes and Rule 4(13) for prior price, routed to NCH, Jagriti or e-Jagriti format.
3. Independent checks of self-declarations: verify a platform's "dark-pattern-free" certificate (mandatory from 2027) against an automated walk. Only LocalCircles does this, through crowd input plus AI.
4. Discount claims checked against the 30-day prior-price rule, using the extension's cross-page and cross-day price memory.
5. Hindi and regional-language detection of urgency and confirmshaming copy. Most detectors are English-only.
6. Hardening the agent against the dark patterns it is auditing (DECEPTICON, SusBench). Logging "our agent was nearly tricked" is a novel demo angle.
- Features to treat as table stakes, **not** differentiators: reset-countdown detection, pre-ticked box unticking, trust score or letter grade, free-trial reminders (Sieve, DarkGuard, CWS detectors), and consent auto-reject (Consent-O-Matic).

### Gaps
- Whether darkpattern.in, FastComply or LocalCircles publish per-platform public scores could not be confirmed. If any does, gap 3 narrows.
- I did not check whether BuyHatke's "price scanner test — no fake discounts" already computes a 30-day-lowest comparison.
- Mobile-app checkouts (where much Indian quick commerce happens) are outside a Playwright web walker's reach. darkpattern.in covers apps through real-device screenshots.

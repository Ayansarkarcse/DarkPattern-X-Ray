# Hackathon angles: what wins consumer-protection / civic-tech hackathons, and which additions would make "DarkPattern X-Ray" stand out

Research date: 12 Dec 2026. Evidence is in "Cited Findings". My own judgement is only in "Inferences".

## Q1. What do judges at major hackathons score on? (published rubrics)

### Takeaway
Almost every published rubric uses the same 4 to 6 headings: technical execution or completion, originality or wow factor, impact or practicality, UX or design, and demo or presentation. Weights vary a lot. MLH weights its criteria equally and says it does not judge pitch or idea. Google's Gemini 3 hackathon gave 40% to technical execution and 30% to innovation/wow. Smart India Hackathon adds rounds for feasibility, timeline and teamwork. The most relevant rubric for this project is the Indian government's own Dark Patterns Buster Hackathon (DPBH-2023). It explicitly scored accuracy and reliability, privacy and compliance, and "turn-key" demonstration.

### Cited Findings
- **MLH (official rules):** 4 equally weighted criteria. *Technology* ("did the technology make you go 'Wow'?"), *Design* (UX), *Completion* ("does the hack work?") and *Learning*. MLH explicitly excludes code quality, pitch quality, "how good the idea is" and "how well the project solves a problem". It discourages pitches in favour of demos: "you are judged on what you built". Judges may ultimately go with their "gut feeling". — [MLH standard hackathon rules](https://github.com/MLH/mlh-policies/blob/main/standard-hackathon-rules.md)
- **Devfolio (the main Indian hackathon platform, used by ETHIndia-style events):** default criteria are *Technicality* ("Is the project functional? Does it justify the hackathon duration?"), *Originality*, *Practicality* ("useful and accessible"), *Aesthetics* (UI/UX) and *Wow Factor* ("a unique aspect that makes it stand out, even if it lacks in other criteria"). Finalists must demo live. — [Devfolio judging guide](https://guide.devfolio.co/docs/guide/judging); [Devfolio participant judging page](https://guide.devfolio.co/docs/guide/participating-in-hackathons/judging-1)
- **Devpost:** typical criteria are quality of the idea, implementation, and potential impact, weighted equally by default. Its blog lists the commonly scored set as technological implementation, ease of use, demonstration (video), potential impact, quality of the idea, and design. — [Devpost help: judging](https://help.devpost.com/article/64-judging-public-voting); [Devpost blog: judging criteria](https://info.devpost.com/blog/understanding-hackathon-submission-and-judging-criteria)
- **Google DeepMind Gemini 3 Hackathon (Dec 2025 – Feb 2026, 35k+ participants, 4,500+ submissions):** Stage 1 is a pass/fail viability gate. Stage 2 weights are Technical Execution 40% ("leverage Gemini 3? ... functional?"), Innovation/Wow 30%, Potential Impact 20% ("useful to a broad market"), and Presentation/Demo 10% ("Have they explained how they used Gemini 3... architectural diagram?"). — [Gemini 3 Hackathon rules](https://gemini3.devpost.com/rules); [Gemini 3 Hackathon page](https://gemini3.devpost.com/)
- **Smart India Hackathon (evaluation guideline, SIH 2024):** three rounds, each parameter scored 1 to 20.
  - Round 1 (20% weight): presentation of solution, innovation, solution approach, technical soundness/feasibility, execution timeline.
  - Round 2 (30%): prototype progress, improvement based on mentor feedback, integration ("how well different components work together"), usability, teamwork.
  - Round 3: functionality/relevance to the problem statement, performance/final demo "in real-world scenarios", clarity and persuasiveness of presentation, and implementation plan/future scope.
  - [SIH 2024 evaluation guidelines PDF](https://siceval.mic.gov.in/assets/img/Evaluation_Guidelines_for_sih2024.pdf)
- **Dark Patterns Buster Hackathon 2023 (DoCA + IIT BHU), the most directly relevant rubric.** At launch, IIT-BHU Prof. N S Rajput said "evaluation will be done based on innovation, demonstration of the solution as a turn-key solution, user interface or user experience, accuracy and reliability, privacy and compliance, performance and optimisation". The desired features were accurate detection, user-friendly extensions, repository management, cross-browser compatibility, **crowd-sourced pattern identification**, and **data collection with privacy protection**. — [BestMediaInfo, 1 Dec 2023](https://bestmediainfo.com/2023/12/govt-initiates-hackathon-to-find-solution-to-tackle-dark-patterns-on-online-platforms)
- The DPBH launch also said "the winning software tool should make use of artificial intelligence to detect patterns accurately" and that plug-ins "should be compatible across browsers and be user-friendly". There were 5 winning teams, with cash prizes of up to Rs 10 lakh. — [Business Standard, 26 Oct 2023](https://www.business-standard.com/india-news/centre-launches-hackathon-to-tackle-dark-patterns-on-some-online-platform-123102601018_1.html)
- A rubric guide (Dec 2026) summarises the field: MLH and Devpost use 4 to 5 equally weighted criteria. Its suggested "5" anchors are "the main path runs end to end on real data or real calls" and a final demo that is "live, on time, and the team answers the judge's question with the product open". — [mobil3.xyz rubric guide](https://mobil3.xyz/blog/hackathon-judging-criteria-rubric/)

### Inferences
- For an Open Innovation track at an Indian hackathon, expect a Devfolio-style rubric (Technicality / Originality / Practicality / Aesthetics / Wow), possibly with SIH-style feasibility and "future scope" questions. The project already scores well on Technicality and Aesthetics. The cheapest gains are in **Practicality** (real users, real Indian sites, real filing channels) and **Wow** (one memorable moment).
- The DPBH rubric shows what Indian government and consumer-affairs judges care about: **accuracy and reliability** and **privacy and compliance**. Most student teams do not measure accuracy. A small labelled evaluation with precision and recall, plus a clear privacy statement (what leaves the browser, what goes to Gemini), would address two DPBH criteria directly at low cost.
- If the event is Gemini-sponsored, the rubric rewards *visible* use of the model ("explained how they used Gemini... architectural diagram"). Put the Gemini vision step and an architecture diagram in the deck.

### Gaps
- I did not find the specific rubric for the user's own hackathon. Check the event page; criteria differ by organiser.
- ETHIndia's own published rubric was not found. Devfolio's defaults are the closest proxy.
- No published weighting for DPBH criteria was found, only the list of criteria.

## Q2. What did winning consumer-protection / civic-tech / AI-agent projects do that runner-ups did not?

### Takeaway
Across sources, winners showed a **working end-to-end demo on realistic data**, named a **specific affected user** (often a vulnerable group), and backed impact with **a concrete number or real-world finding**. Government-run hackathons also rewarded outputs the government itself could use: data to regulators, deployable tools. The DPBH-2023 winners' ideas went on to become the government's own Jagriti and Jago Grahak Jago apps.

### Cited Findings
**Dark Patterns Buster Hackathon 2023 (direct precedent for this project)**
- Scale: 150+ colleges and 40,000+ students registered. 380+ teams reached round 2 and 172+ teams reached the grand finale at IIT-BHU on 17 Feb 2024. "Each team presented real-time working models capable of detecting 13 different types of illegal dark patterns."
- Highlighted finalist approaches:
  - a browser extension on a 7B indigenous LLM ("LARA") fine-tuned with LoRA over DOM-to-RDF graphs
  - serverless AWS Lambda with cross-encoders and Transformer.js for multilingual analysis
  - YOLO-based visual plus text analysis
  - Random Forest with Google Vision API and a chatbot simplifying privacy policies
  - extensions targeting fake reviews and false urgency
- PIB stressed that the solutions "not only alert consumers... they also provide solution to the government by providing real-time data and identifying other types of emerging dark patterns".
- [PIB, 18 Feb 2024](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2006886)
- One of the 5 national winners was DTU's team "TechnoSecure" with "SurakshaNet". It used zero/few-shot learning, RLHF and multimodal LLMs, with FastAPI/Docker/Postgres and CI/CD, deployed as a browser extension plus web app. The prize was Rs 2 lakh. The team said the tool would be deployed for public user testing on the ministry site. (Self-reported on LinkedIn; not independently verified.) — [Saksham Hooda LinkedIn](https://linkedin.com/in/Sakshamhooda)
- The Minister said ideas from DPBH-2023 "played a pivotal role" in building the **Jagriti App** (consumers report dark-pattern URLs directly to the CCPA), the **Jago Grahak Jago App** ("real-time safety scores for the e-commerce link"), and the **Jagriti Dashboard** (reports for the CCPA). — [DoCA press release, July 2025](https://consumeraffairs.gov.in/public/upload/admin/cmsfiles/pressRelease/Centre_organizes_high-level_stakeholder_meeting_on_Dark_Patternspress_release.pdf)
- These apps were coded by IIT(BHU) students. They run on the Airawat AI supercomputer and "analyse existing text and design elements... to determine whether they are being used to influence consumer psychology". They launched on National Consumer Day, 24 Dec 2024. — [PIB, 22 Dec 2024](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2086980)

**Google / AI-agent hackathon winners**
- Gemini API Developer Competition 2024 winners:
  - Most Impactful and People's Choice: **Vite Vere**, step-by-step guidance for people with cognitive disabilities
  - Best Android: **Gaze Link**, eye-typing for ALS patients
  - Best Web App: **ViddyScribe**, audio descriptions for blind users
  - Best Overall: **Jayu**, an assistant that interacts directly with application interfaces and translates in real time
  - [Google Developers Blog](https://developers.googleblog.com/en/announcing-the-winners-of-the-gemini-api-developer-competition); [ai.google.dev/competition](https://ai.google.dev/competition)
- Gemini 3 Hackathon (2026) podium: Globot (1st), Aegis multi-agent crisis triage (2nd), and **Netra**, vision for the visually impaired (3rd). An honorable mention was **AgentGuard**, a "semantic firewall for the agentic web". — [Gemini 3 updates](https://gemini3.devpost.com/updates); [project gallery](https://gemini3.devpost.com/project-gallery)
- Caveat: a participant forum post claims that none of 15 projects ranked highest on technical quality (by an LLM-assisted pre-analysis) won. It also alleges that some winners had thin backends. These are unverified participant claims, but they suggest the video and storytelling carried a lot of weight in practice. — [Gemini 3 forum thread](https://gemini3.devpost.com/forum_topics/43667-third-place-was-a-prompt-injection-attack-devpost-and-google-owe-participants-an-answer)
- AWS AI Agent Global Hackathon, 1st place **EcoLafaek**. It combined a *citizen-led reporting app* with an autonomous agent that maps pollution hotspots for authorities, framed against a concrete local number: "over 100 tons of daily uncollected waste in Dili". — [Devpost AWS winners post](https://aws-agent-hackathon.devpost.com/updates/38140-congratulations-to-the-winners-of-the-aws-ai-agent-global-hackathon)
- H Company computer-use agents hackathon (London, Dec 2026), 2nd place **Promise Check**. Agents follow help-centre articles on the live product and flag drift. "It passed all 36 of its test cases and caught real drift on public help centres." 3rd place, **Glance**, was a Chrome extension for people with motor neurone disease that "always asks before booking, buying or sending anything". — [H Company winners post](https://hcompany.ai/newsroom/computer-use-agents-hackathon-london-winners)
- C:\>DIR Agentic Regulator Hackathon 2026: the overall winner was Team Pheonix from **SEBI** (India's securities regulator), and 19 of 36 finalist teams came from regulatory authorities. This signals that regulator-facing "suptech" tools are a recognised winning category. — [FII news](https://www.fii.international/news/cdir-global-agentic-regulator-hackathon-2026-winners)

**Aggregate data and judge advice**
- In 3,254 winning projects across Devpost, ETHGlobal and Devfolio, 84% linked a demo video, 74% linked a public repo, and 63% had both. AI was a theme on 60% of winners and "Social good" on 9%. — [TensorHack winner data](https://tensorhack.com/guides/what-wins-hackathons)
- Devpost judges said:
  - the demo video is the main signal
  - "storytelling... can be a huge part of your success"
  - standouts "clearly consider the judging criteria" instead of shoehorning an unrelated idea
  - low scores come from over-indexing on one criterion or having a backend-heavy project with no UI
  - [Devpost: advice from 5 judges](https://info.devpost.com/blog/hackathon-judging-tips)
- JetBrains judge notes:
  - make judges feel the problem first
  - "show something working within about 90 seconds"
  - "one clear 'oh, this is possible now' moment is much stronger than a tour of every feature"
  - pre-fill data and mock slow calls so the demo never stalls
  - [JetBrains blog, June 2026](https://blog.jetbrains.com/ai/2026/06/how-to-win-a-hackathon-notes-from-the-judging-table/)
- A judge's year of notes:
  - the biggest differentiator was whether the demo ran live
  - say what it is in the first sentence
  - narrow scope beats a "platform"
  - "Admitting a limitation raised scores in my sheets"
  - polish beyond legibility did not add points
  - [DEV Community, July 2026](https://dev.to/kurbaitaev/what-judges-actually-score-notes-from-a-year-of-hackathon-judging-3p4l)
- Devpost demo-video tips: state what it is and who it's for within 30 seconds; "Use realistic demo content". One app lost points because its sample cards "didn't look like the real thing". — [Devpost: 6 demo video tips](https://info.devpost.com/blog/6-tips-for-making-a-hackathon-demo-video)
- A former judge said they disqualified teams that "made up some facts" or oversold. — [kipply's blog](https://kipp.ly/p/hackathon-tips)

### Inferences
- The project is already broad, and its main risk is "feature tour" fatigue. Judges repeatedly reward **one golden path** and **one wow moment**. Recommended golden path, about 90 seconds: paste a real Indian quick-commerce or e-commerce URL; the agent walks to checkout; it shows the price creep chart; this mirrors a real CCPA penalty case (see Q3); one click produces the complaint, ready for NCH.
- What separates winners in this domain from the 172 DPBH finalists, who all had "real-time working models", is proof: **measured accuracy, real-data findings, and a route into real redressal channels**. Detection alone is now table stakes.
- Accessibility or vulnerable-user framing has won "most impactful" style awards repeatedly at Google events (Vite Vere, Gaze Link, ViddyScribe, Netra). An elderly or regional-language consumer angle fits this pattern naturally.
- Regulator-usable output (the Jagriti Dashboard pattern, SEBI winning a regulator hackathon) suggests a "CCPA-ready evidence pack" or "self-audit report" will land well with Indian judges.

### Gaps
- I could not find the full list of all 5 DPBH-2023 national winners with their write-ups, only one self-reported winner. A GitHub repo claiming to archive SIH and DPBH winning decks ([JoysonBeera/sih-winning-presentations](https://github.com/JoysonBeera/sih-winning-presentations)) was created in 2026 with a single commit. I could not verify it and do not rely on it.
- I found no systematic study comparing winners and runner-ups in civic-tech hackathons. The evidence is judge testimony plus winner write-ups.

## Q3. Evaluation of candidate feature additions (with precedent)

### Takeaway
The strongest additions have direct Indian regulatory or institutional hooks and reuse what is already built (Playwright agent, Gemini, complaint letter):
1. a **batch "India Dark Pattern Index"** study of real sites
2. a **CCPA self-audit / compliance report mode**, tied to the June 2025 advisory
3. **Hindi and regional-language output plus TTS**
4. **one-tap routing to NCH (WhatsApp 8800001915 / 1915)**
5. a **cancellation-flow ("roach motel") tester**
6. a **Telegram (or WhatsApp) link-check bot**

Fake-review detection and Android emulator scanning have the weakest impact-to-effort ratio.

### Cited Findings

**Indian regulatory hooks (context for several features)**
- The CCPA's Guidelines for Prevention and Regulation of Dark Patterns (30 Nov 2023) list 13 patterns: false urgency, basket sneaking, confirm shaming, forced action, subscription trap, interface interference, bait and switch, drip pricing, disguised advertisements, nagging, trick wording, SaaS billing and rogue malware. — [PIB, 7 Jun 2025](https://pib.gov.in/PressReleasePage.aspx?PRID=2134765&lang=2&reg=48)
- The CCPA advisory of 5 June 2025 asks all e-commerce platforms to "conduct self-audits to identify dark patterns, within 3 months" and encourages "self-declarations". It also cites Consumer Protection (E-Commerce) Rules 2020, Rule 4(9), which bans recording consent automatically, "including in the form of pre-ticked checkboxes". — [CCPA Advisory-7 PDF](https://ccpa.doca.gov.in/files/Advisory-7.pdf)
- 26 leading e-commerce platforms have submitted self-declaration letters. — [Lok Sabha answer, Dec 2025](https://sansad.in/getFile/loksabhaquestions/annex/186/AU2817_8BR8pP.pdf?source=pqals). The CCPA hosts a page listing the companies' declarations. — [CCPA guidelines page](https://ccpa.doca.gov.in/guidelines)
- A Joint Working Group (ministries, regulators, voluntary consumer organisations, National Law Universities) was set up to identify dark-pattern violations. — [PIB, 7 Jun 2025](https://pib.gov.in/PressReleasePage.aspx?PRID=2134765&lang=2&reg=48)
- The CCPA has issued 42 notices against platforms for dark patterns. — [Rajya Sabha answer, Feb 2026](https://sansad.in/getFile/annex/270/AS117_uQAowH.pdf?source=pqars)
- **Zepto penalty (ideal demo hook):** the CCPA found that an item shown at Rs 170 "including all taxes" became Rs 177.4 at checkout, with a handling charge and a pre-ticked Re 1 Zepto Pass added. It ruled this drip pricing plus basket sneaking and imposed a **Rs 7 lakh penalty**. It also ordered Zepto to "conduct regular self audit" and "place its self-audit declarations in public". — [CCPA Zepto final order](https://ccpa.doca.gov.in/checkuploaddocs.php?unique_id=&updocs=./uploads/1766468507-Zepto_Final_order__1___1_.pdf)
- Other penalties: FirstCry Rs 2 lakh (drip pricing via GST added at checkout to "MRP inclusive of all taxes"); PharmaEasy Rs 1 lakh (PLUS membership auto-added to cart). — [Lok Sabha answer, Aug 2026](https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU3979_oC7K33.pdf?source=lsapps)

**1. Batch scanning of top Indian sites → real-data study**
- Benchmarks to compare against:
  - **ASCI Academy + Parallel:** 52 of the 53 top Indian apps used deceptive patterns, from 12,000+ screens, averaging 2.7 patterns per app. Privacy deception appeared in 79% of apps, interface interference 45%, drip pricing 43%, false urgency 32%. "All e-commerce apps studied made it difficult for users to delete their accounts." Sector averages per app: health-tech 8.8, travel 7.2, e-commerce 5.3. — [ASCI press release PDF](https://www.ascionline.in/wp-content/uploads/2024/07/Press-Release.-Conscious-Patterns-25.07.24.docx.pdf)
  - **LocalCircles:** 230,000+ consumer responses on 228 Indian platforms. Forced action was reported on 54% of platforms and drip pricing on 48%. — [LocalCircles, May 2025](https://www.localcircles.com/a/press/page/ccpa-dark-patterns-survey)
  - **EU CPC sweep:** 148 of 399 shops (~37%) had at least one of 3 dark patterns, including 42 with fake countdown timers. — [European Commission, Jan 2023](https://ec.europa.eu/commission/presscorner/detail/en/ip_23_418)
  - **ICPEN 2024 sweep:** 75.7% of 642 traders used at least one dark pattern and 66.8% used two or more. — [ICPEN](https://www.icpen.org/news/1360)
  - **Princeton (Mathur et al.):** crawled ~53K product pages on ~11K shopping sites and found 1,818 dark-pattern instances on ~11.1% of sites. More popular sites were more likely to have them. — [Princeton WebTAP](https://webtransparency.cs.princeton.edu/dark-patterns)

**2. B2B self-audit mode (compliance report, CI/GitHub Action, API)**
- Policy demand: the CCPA advisory asks for self-audits and self-declarations. The Minister told companies "Companies must not wait for the CCPA to intervene" and directed "regular internal audits". — [CCPA Advisory-7](https://ccpa.doca.gov.in/files/Advisory-7.pdf); [DoCA press release, July 2025](https://consumeraffairs.gov.in/public/upload/admin/cmsfiles/pressRelease/Centre_organizes_high-level_stakeholder_meeting_on_Dark_Patternspress_release.pdf)
- Earlier, DoCA itself suggested "using in-built app/features to identify patterns that are in non-conformity with the guidelines and self-auditing". — [DoCA press release, June 2024](https://consumeraffairs.gov.in/public/upload/admin/cmsfiles/pressRelease/Department_of_Consumer_Affairs_participates_in_interactive_session_on_%E2%80%9Cdark_patterns_and_strategies_to_implement_the_guidelines%E2%80%9D_to_raise_awareness_-_18_June_2024_press_release.pdf)
- ASCI and Parallel released a "Conscious Score" calculator for designers, a precedent for a design-time score. — [Indian Express, Aug 2024](https://indianexpress.com/article/technology/tech-news-technology/dark-patterns-study-indian-apps-privacy-9489493)

**3. Regional language support (Hindi etc.) and TTS**
- IAMAI/Kantar 2024: 870 million users (98% of internet users) accessed the internet in Indic languages, and 57% of urban users prefer Indic-language content. Hindi is the largest at 24%. — [IAMAI–Kantar Internet in India 2024](https://www.iamai.in/sites/default/files/research/Kantar_%20IAMAI%20report_2024_.pdf)
- NCH takes grievances in 17 languages, and NCH 2.0 added AI speech recognition and translation. — [Lok Sabha answer, Mar 2026](https://sansad.in/getFile/loksabhaquestions/annex/187/AU4255_0u2S4R.pdf?source=pqals)
- DPDP Act sections 5(3) and 6(3) require notices to be readable in English or an Eighth Schedule language. — [AMLEGALS](https://amlegalsdpdpa.com/dpdpa-website-compliance)
- One DPBH finalist used Transformer.js for "multi-lingual analysis". — [PIB, 18 Feb 2024](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2006886)
- The Gaze Link winner used Gemini's multilingual capability. — [Android Developers Blog](https://android-developers.googleblog.com/2024/11/gaze-link-wins-best-android-app-gemini-api-developer-competition.html)

**4. One-click filing to NCH / e-Jagriti (formerly e-Daakhil)**
- NCH channels: toll-free 1915, WhatsApp/SMS 8800001915, email nch-ca@gov.in, the NCH app, consumerhelpline.gov.in, and UMANG. — [DoCA NCH page](https://consumeraffairs.gov.in/pages/nch); [NCH home](https://consumerhelpline.gov.in/)
- Complaints sent to companies that are not NCH partners are forwarded to them. If unresolved, consumers are advised to go to **e-Jagriti**. — [Rajya Sabha answer, Aug 2026](https://sansad.in/getFile/annex/271/AU1797_1nYgH8.pdf?source=pqars)
- e-Jagriti (launched 1 Jan 2025) merges e-Daakhil, OCMS, NCDRC CMS and CONFONET. It needs registration and a profile, and charges filing fees by claim value. — [Lok Sabha answer, Mar 2026](https://sansad.in/getFile/loksabhaquestions/annex/187/AU4255_0u2S4R.pdf?source=pqals); [e-Jagriti FAQ](https://e-jagriti.gov.in/faq)
- WhatsApp's share of NCH complaints rose from 12% (Dec 2023) to 21% (Dec 2025). Average monthly complaints were 147,635 in 2025. — [Lok Sabha answer, Mar 2026](https://sansad.in/getFile/loksabhaquestions/annex/187/AU4255_0u2S4R.pdf?source=pqals)
- NCH e-commerce grievances: 446,133 (2023), 440,187 (2024), 511,196 (2025). NCH facilitated Rs 36.80 crore in e-commerce refunds between Apr 2025 and Jan 2026. — [Lok Sabha answer, Feb 2026](https://fcainfoweb.nic.in/PMS/writereaddata/2026_LS_B_2023.pdf)
- The government Jagriti app already lets users "report URLs where they suspect... dark patterns", and these are registered as complaints to the CCPA. — [PIB, 22 Dec 2024](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2086980)

**5. WhatsApp/Telegram bot to check a link**
- The growth of WhatsApp grievance filing at NCH (12% to 21%) shows Indian consumers prefer messaging channels. — [Lok Sabha answer, Mar 2026](https://sansad.in/getFile/loksabhaquestions/annex/187/AU4255_0u2S4R.pdf?source=pqals)
- The government Jago Grahak Jago app gives "real-time safety scores for the e-commerce link". A link-check bot is a messaging-native version of this. — [DoCA press release, July 2025](https://consumeraffairs.gov.in/public/upload/admin/cmsfiles/pressRelease/Centre_organizes_high-level_stakeholder_meeting_on_Dark_Patternspress_release.pdf)

**6. Crowdsourced reports + public "hall of shame" / trends dashboard**
- The Dark Patterns Tip Line (Consumer Reports, now Stanford Digital Civil Society Lab) crowdsources screenshots and descriptions organised by harm type ("lost money, lost privacy, denied choice"). It reviews submissions before publishing them, and its stated goal is evidence for "policymakers, enforcers and researchers". — [CR Innovation](https://innovation.consumerreports.org/initiatives/dark-patterns-tip-line); [Tip Line report form](https://darkpatternstipline.org/report)
- DPBH asked for "crowd-sourced pattern identification" and "data collection with privacy protection". — [BestMediaInfo](https://bestmediainfo.com/2023/12/govt-initiates-hackathon-to-find-solution-to-tackle-dark-patterns-on-online-platforms)
- The Jagriti Dashboard generates "real-time reports on e-commerce URLs" for the CCPA. — [PIB, 22 Dec 2024](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2086980)

**7. Mobile app dark patterns (Android emulator scanning)**
- Academic precedent:
  - UIGuard (UIST 2023): computer vision plus NLP over mobile UIs, micro precision 0.82, recall 0.77, F1 0.79 on 6,352 UIs from 1,023 apps. Users found 165 patterns unaided versus 453 with the tool. — [ACM UIST paper](https://dl.acm.org/doi/10.1145/3586183.3606783); [CSIRO](https://www.csiro.au/en/research/technology-space/ai/responsible-ai/deceptive-patterns)
  - AidUI (ICSE 2023): screenshot-only, overall F1 0.65. Urgency and scarcity patterns reached F1 ~0.82. — [SAGE Lab AidUI](https://sagelab.io/projects/aidui)
- Relevance: ASCI's study of Indian apps found 52 of 53 apps deceptive. — [ASCI](https://www.ascionline.in/wp-content/uploads/2024/07/Press-Release.-Conscious-Patterns-25.07.24.docx.pdf)

**8. Cookie/consent (DPDP) checks**
- The DPDP Rules were notified 13/14 Nov 2025 and phase in over 18 months. Notice and consent obligations (sections 5 and 6, Rule 3) start around **13 May 2027**, so they are not yet in force as of Dec 2026. — [PIB, 14 Nov 2025](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2190014); [Veritect](https://veritect.ai/digital-data-ai-law/cookie-consent-india-dpdp-act-what-applies-now); [mohitgoyal.in](https://mohitgoyal.in/blog/dpdp-compliance-website)
- Once in force, the checks practitioners expect are:
  - no optional trackers before a choice is made
  - Reject as prominent as Accept
  - no pre-ticked boxes
  - withdrawal as easy as giving consent
  - notices available in Eighth Schedule languages
  - [mohitgoyal.in](https://mohitgoyal.in/blog/dpdp-compliance-website); [AMLEGALS](https://amlegalsdpdpa.com/dpdpa-website-compliance)
- Pre-ticked consent is already prohibited under E-Commerce Rules 4(9). — [CCPA Advisory-7](https://ccpa.doca.gov.in/files/Advisory-7.pdf)
- Product precedent: Consent-O-Matic (Aarhus University) auto-answers 200+ CMP banners and has ~138k Firefox users. — [GitHub](https://github.com/cavi-au/Consent-O-Matic); [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/consent-o-matic/)
- In the 2024 GPEN sweep (a global privacy sweep), 97% of sites and apps globally showed at least one deceptive-design indicator. — [OPC Canada sweep report](https://www.priv.gc.ca/en/about-the-opc/what-we-do/international-collaboration/international-privacy-networks/international-privacy-sweep/2024_sweep/opc-sweep-report-2024)

**9. Subscription cancellation-flow tester ("roach motel" score)**
- "Subscription trap" and "SaaS billing" are among the 13 CCPA patterns. — [PIB](https://pib.gov.in/PressReleasePage.aspx?PRID=2134765&lang=2&reg=48)
- ASCI found that all e-commerce apps studied made account deletion difficult. — [ASCI](https://www.ascionline.in/wp-content/uploads/2024/07/Press-Release.-Conscious-Patterns-25.07.24.docx.pdf)
- In the GPEN 2024 sweep, sweepers could delete an account in two clicks or fewer on only 17% of sites globally, and could not find a deletion option at all on 55%. — [OPC Canada](https://www.priv.gc.ca/en/about-the-opc/what-we-do/international-collaboration/international-privacy-networks/international-privacy-sweep/2024_sweep/opc-sweep-report-2024)
- In LocalCircles data, subscription trap was reported on 34% of platforms. — [LocalCircles](https://www.localcircles.com/a/press/page/ccpa-dark-patterns-survey)
- The US FTC "Click-to-Cancel" rule required cancellation "at least as easy to use as the mechanism the consumer used to consent". The **Eighth Circuit vacated it on 8 July 2025**. ROSCA and state laws still require simple cancellation, and the FTC opened a new ANPRM in March 2026. Cite the US angle as a principle, not as an active rule. — [Cooley](https://www.cooley.com/news/insight/2025/2025-07-11-click-to-cancel-just-got-cancelled-eighth-circuit-vacates-entirety-of-ftcs-negative-option-rule); [Privacy Law Network](https://www.privacylawnetwork.com/news/ftc-negative-option-rule.html)

**10. Fake review detection**
- Mozilla shut down **Fakespot**, its AI review-checker, on 1 July 2025, saying "it didn't fit a model we could sustain". — [Mozilla blog](https://blog.mozilla.org/en/mozilla/building-whats-next/?pubDate=20250522)
- A 2026 survey says conventional detectors "increasingly struggle" against LLM-generated fake reviews and lists open problems in explainability, dataset validity and cross-lingual generalisation. — [ScienceDirect review, 2026](https://www.sciencedirect.com/science/article/pii/S294988212600112X)
- Several DPBH finalist extensions already targeted fake reviews. — [PIB](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2006886)

**11. Price discrimination detection (device/location)**
- In Jan 2025 the CCPA issued notices to Ola and Uber over alleged different fares on iPhone and Android. Both denied it. — [Reuters, Uber](https://www.reuters.com/business/autos-transportation/india-sends-notices-ride-hailing-apps-ola-uber-over-differential-pricing-2025-01-23); [Reuters, Ola](https://www.reuters.com/business/autos-transportation/ola-joins-uber-denies-implementing-phone-model-based-pricing-india-2025-01-24)
- Hannak et al. (IMC 2014) tested 16 retailers and travel sites. They found steering of mobile users toward pricier products, and some price differences by account login and history. — [EU personalised pricing study annex, citing Hannak](https://commission.europa.eu/document/download/2c4e8b9c-709c-414b-9505-c44d66fcec92_en?filename=annexes_online_personalisation_study_final.pdf)
- A 2026 field experiment on a Chinese platform found customers with more data held about them faced more price discrimination. — [SAGE, 2026](https://journals.sagepub.com/doi/10.1177/10591478251408177)

**12. Accessibility / elderly users**
- India's NCRB reported an 86% rise in cybercrimes targeting seniors between 2020 and 2022 (as cited by a Safer Internet India survey report). — [Safer Internet India](https://saferinternetindia.com/wp-content/uploads/2025/03/Digital_Understanding-Senior-Citizens-Experience-with-Online-Fraud-A-Survey-Based-Assessment_compressed-1-2.pdf)
- Using NSS data, fewer than half of elderly Indians can use the internet independently and only 8% know how to report cyber fraud. — [Springer CSI Transactions, 2026](https://link.springer.com/article/10.1007/s40012-026-00428-0)
- Consumer Reports notes that dark patterns burden people with "English as a second language" or "less technical literacy" more heavily. — [Consumer Reports](https://www.consumerreports.org/digital-rights/dark-patterns-tip-line-report-manipulative-practices-a1196931056)
- Accessibility-focused projects won multiple Google prizes (see Q2).

**13. Plain-language explanations / education / quiz**
- UIGuard's 58-person user study found the tool "significantly increases users' knowledge of dark patterns", and the authors propose it as "a training tool for raising awareness". — [ACM UIST](https://dl.acm.org/doi/10.1145/3586183.3606783)
- A DPBH finalist used a chatbot to simplify privacy policies. — [PIB](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2006886)
- I found no evidence that quizzes or gamification won consumer-protection hackathons.

### Inferences (my judgement; effort assumes the existing Playwright + Gemini + extension codebase)

| Feature | Precedent strength | Effort | Impact on judges | Notes / how to scope |
|---|---|---|---|---|
| **Batch scan "India Dark Pattern Index" (top ~20–50 Indian e-commerce / quick-commerce / travel sites)** | Very strong: ASCI, LocalCircles, EU/ICPEN sweeps, Princeton | 0.5–1 day (reuse agent; run overnight) | Very high. A real-data headline number ("X of 30 sites showed drip pricing; median price creep Y%") is the single most persuasive "practicality + impact" signal | Stop before payment and respect rate limits. Report as "observed on date D", not as legal findings. Expect bot-blocking on some sites; report coverage honestly. Compare to the ASCI 52/53 and LocalCircles 48% drip pricing figures |
| **CCPA self-audit mode (B2B compliance report mapped to the 13 CCPA patterns + Annexure clauses; draft "self-declaration"; JSON API; GitHub Action / CLI exit code)** | Very strong: June 2025 advisory, Zepto order mandating regular self-audit and public declarations, 26 declarations filed | 0.5–1 day (report template + CLI wrapper; GitHub Action is ~1–2 h if a CLI exists) | High. Gives a business model and "future scope" story (SIH Round 3), and mirrors the regulator-tool pattern (Jagriti Dashboard) | Frame as "pre-audit aid, not legal certification" |
| **Hindi + 2–3 regional languages for findings, complaint letter and extension popup; TTS (Web Speech API, or Bhashini/Google TTS)** | Strong: 57% urban Indic preference, NCH runs in 17 languages, DPDP language requirements | 2–5 h (Gemini already in the stack; browser TTS is free) | Medium-high. Inclusion story, cheap wow ("read this warning aloud in Hindi") | Have a native speaker spot-check the Hindi legal phrasing |
| **One-tap "Send to NCH" (pre-filled complaint via `wa.me/918800001915?text=...`, copy-to-clipboard for the portal, 1915 call link; e-Jagriti guidance if unresolved)** | Strong: official channels; WhatsApp share 21% | 2–4 h | High. Closes the loop from detection to redressal, which few detection tools do | Do not auto-submit to government portals (needs login; e-Jagriti charges fees). "Pre-filled and one tap to send" is honest and demoable |
| **Cancellation-flow / roach-motel tester (agent signs up on the demo store, then measures clicks, pages, confirm-shaming and retention offers to cancel; "symmetry score" = cancel steps / signup steps)** | Strong: CCPA subscription trap, ASCI deletion finding, GPEN 17% ≤2 clicks, FTC symmetry principle (vacated rule) | 0.5–1 day on demo store; live sites need accounts | Medium-high. Novel; few detectors measure *flows* rather than single pages | Demo on the shady and honest built-in stores to avoid creating real accounts. Cite the FTC principle carefully because the rule was vacated |
| **Telegram bot (paste link → score + top 3 findings + report link); WhatsApp via Twilio/Meta sandbox if time** | Medium: NCH WhatsApp growth; Jago Grahak Jago "safety score for link" | Telegram 3–5 h; WhatsApp Business API onboarding is slower | Medium. Shows reach to non-extension users; good live-demo moment (judge sends a link from their own phone) | Full scans take time, so the bot should reply "scanning..." and then post the report link |
| **Before/after "fair version" visualisation (render the page with fixes applied side by side)** | Medium: extension already has one-click fixes; ASCI "ethical alternatives" | 2–4 h | Medium-high visual wow, also useful for B2B mode ("here's the compliant version") | Reuse the extension's fix logic server-side on the screenshot DOM |
| **Accuracy evaluation harness (label ~30–50 pages/screens; report precision/recall per category; compare to UIGuard 0.82/0.77 and AidUI 0.65 F1)** | Strong: DPBH rubric "accuracy and reliability"; judges reward admitted limitations | 0.5 day | High with technical judges; rare among teams | Keep a confusion table in the deck and say where it fails |
| **Price discrimination by device/location (Playwright device emulation: iPhone UA vs Android vs desktop; 2 geolocations; diff final payable price)** | Medium-strong: CCPA Ola/Uber notices, Hannak 2014 | 3–6 h for a basic diff | Medium. Topical in India, but results are noisy and claims are risky | Present as "observed difference, needs repetition". Run 3+ trials, control for time/stock and login. Never claim intent |
| **Crowdsourced reports + public trends dashboard / "hall of shame"** | Medium-strong: Dark Patterns Tip Line, Jagriti app, DPBH asked for it | 0.5–1 day (report form from extension + aggregate page) | Medium. Without real users the dashboard is empty, so seed it with the batch-scan data | Moderation and defamation risk: prefer a "most-flagged patterns" trend view over naming and shaming, and publish only evidence-backed, date-stamped findings |
| **DPDP cookie/consent checks** | Medium: obligations from ~May 2027; pre-ticked boxes already banned under E-Commerce Rules | 3–6 h for basics (trackers before consent via network log; Accept/Reject prominence; pre-ticked toggles) | Medium. Useful in B2B "readiness" framing | Label it "DPDP readiness"; do not say sites are "violating DPDP" today |
| **Plain-language "what this means for you" + elderly/large-text mode** | Medium: elderly fraud stats, CR on low-literacy burden | 2–4 h | Medium. Good inclusion framing combined with language + TTS | Fold into the language/TTS work |
| **Fake review detection** | Weak: Fakespot shut down; accuracy hard; many DPBH teams already tried it | 1+ day for anything credible | Low-medium; high false-positive risk | Skip, or limit to heuristics (review burst dates, identical text) labelled as "signals" |
| **Android emulator app scanning** | Medium academically (UIGuard, AidUI), strong relevance (ASCI apps) | 1–2+ days (adb + uiautomator dump + screenshot → existing Gemini review); fragile | Medium-high if it works, but high demo risk | Stretch goal only. A pre-recorded clip of one app screen analysed would suffice as "future scope" |
| **Gamified quiz** | Weak | 2–4 h | Low for judges | Skip, unless as a 1-screen "spot the dark pattern" teaser on the landing page |

### Gaps
- No published data on how often dark-pattern tools are *used* after hackathons, or on user uptake of Jagriti / Jago Grahak Jago. I found no download or usage numbers.
- I could not confirm whether NCH or INGRAM offers any public API or deep link for pre-filled web complaints. The WhatsApp text-prefill approach relies on generic `wa.me` link behaviour, not on an NCH-documented feature.
- The legality and terms-of-service status of automated crawling of specific Indian e-commerce sites was not researched. The team should check robots.txt and ToS and keep volumes low.
- Bhashini's official government API (bhashini.gov.in / ULCA) terms were not verified. The bhashini.ai result found appears to be a separate commercial site, so check before naming it in the pitch.

## Q4. Which additions have the best impact-to-effort ratio for a hackathon demo?

### Takeaway
Ranked by impact-to-effort, in my judgement:
1. **Batch "India Dark Pattern Index"** of real sites
2. **One-tap NCH routing** plus a **Hindi/regional + TTS** layer
3. **CCPA self-audit report mode** (with CLI/GitHub Action)
4. **Accuracy evaluation table**
5. **Cancellation-flow tester** on the demo stores
6. **Before/after fair-version view**
7. **Telegram link-check bot**

Defer fake reviews, Android scanning and quizzes.

### Cited Findings
- Judges reward one working golden path, a 90-second "this is possible now" moment, realistic demo data and honesty about limits. — [JetBrains](https://blog.jetbrains.com/ai/2026/06/how-to-win-a-hackathon-notes-from-the-judging-table/); [DEV Community](https://dev.to/kurbaitaev/what-judges-actually-score-notes-from-a-year-of-hackathon-judging-3p4l); [Devpost demo tips](https://info.devpost.com/blog/6-tips-for-making-a-hackathon-demo-video)
- The Indian dark-pattern hackathon rubric explicitly includes accuracy/reliability, privacy/compliance and turn-key demonstration, and asked for crowd-sourced identification. — [BestMediaInfo](https://bestmediainfo.com/2023/12/govt-initiates-hackathon-to-find-solution-to-tackle-dark-patterns-on-online-platforms)
- The Zepto case (Rs 170 → Rs 177.4, Rs 7 lakh penalty, ordered self-audits) is a public, citable instance of exactly the "price creep" and "sneaked add-on" behaviours the project already detects. — [CCPA Zepto order](https://ccpa.doca.gov.in/checkuploaddocs.php?unique_id=&updocs=./uploads/1766468507-Zepto_Final_order__1___1_.pdf)
- Winners commonly anchor impact in a concrete local number (EcoLafaek's 100 tons/day) and in real-world validation (Promise Check's 36/36 tests and real drift found). — [AWS winners](https://aws-agent-hackathon.devpost.com/updates/38140-congratulations-to-the-winners-of-the-aws-ai-agent-global-hackathon); [H Company](https://hcompany.ai/newsroom/computer-use-agents-hackathon-london-winners)

### Inferences
- **Suggested demo narrative, about 3 minutes:**
  1. Hook: the Zepto order. Rs 170 became Rs 177.4 with a pre-ticked pass; Rs 7 lakh penalty; 5.1 lakh e-commerce complaints to NCH in 2025.
  2. Paste a URL (the shady demo store, for reliability) and watch the live agent reach checkout. The price creep chart plus red-pen marks are the wow moment.
  3. Tap "Explain in Hindi" and play it aloud, then "Send to NCH on WhatsApp" with the complaint pre-filled.
  4. Flip to the business view: the same scan as a CCPA self-audit report, a GitHub Action failing a PR that adds a pre-ticked checkbox, and a "fixed version" side by side.
  5. Show the India Dark Pattern Index slide from the overnight batch scan, with accuracy numbers and stated limitations.
  6. Close with the extension (countdown-reset detection) as the always-on consumer layer.
- **Leave out:** do not add more detection categories. Twelve is already broad. The marginal judge value now lies in *proof* (real data, accuracy), *reach* (language, WhatsApp/Telegram), and *action* (NCH, self-audit), not more detectors.
- **Risk management:**
  - Run live demos on the built-in stores, and pre-record the real-site scans as backup.
  - Never present a real company as "guilty". Say "observed on date D; matches CCPA category X".
  - Note that DPDP consent duties start in about May 2027.
  - Treat the US click-to-cancel rule as vacated.
- **If time for only two things:** do the batch real-data study and the NCH + Hindi/TTS loop. Together they cover Practicality, Impact and Wow on every rubric found.

### Gaps
- The impact-to-effort estimates are my own engineering judgement. They have not been validated against this codebase.
- I could not find evidence of how Indian hackathon judges specifically weigh B2B and compliance angles versus consumer-facing ones. The inference rests on DoCA's own self-audit push and regulator-hackathon precedents.

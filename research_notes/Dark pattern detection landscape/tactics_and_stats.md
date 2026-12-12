# Dark Pattern Tactics: Prevalence, Harm, Emerging Tactics and Detection Difficulty (2019-2026 data, focus 2022-2026)

Context: the detector currently covers 12 categories (false urgency, fake social proof, basket sneaking, confirmshaming, forced action, subscription trap, interface interference, bait and switch, drip pricing, disguised ads, nagging, trick questions). India's CCPA Guidelines (30 Nov 2023) list 13: the same set minus "fake social proof", plus **SaaS Billing** and **Rogue Malwares** — [Lok Sabha answer, Dec 2025](https://sansad.in/getFile/loksabhaquestions/annex/186/AU2943_wMMKZi.pdf?source=pqals).

## Q1. Prevalence studies: how widespread are dark patterns, and which tactics are the most common?

### Takeaway
Every major sweep finds dark patterns on most sites. Rates are about 76% for subscription sites (ICPEN 2024), 97% for privacy flows (GPEN 2024), 97% for the most popular EU sites and apps (EC 2022) and 52 of 53 top Indian apps (ASCI 2024). Older or narrower measures give lower numbers: about 37-40% of EU web shops (CPC sweep 2022, only 3 patterns checked) and 11.1% of 11K shopping sites (Princeton 2019, text only, a lower bound). Across studies the most common tactics are **hidden information / sneaking / drip pricing**, **interface interference (false hierarchy, preselection)**, **privacy deception**, **obstruction / hard cancellation** and **forced action**.

### Cited Findings

**Global: ICPEN 2024 sweep (subscriptions; sweep 29 Jan-2 Feb 2024, published 9 July 2024)**
- 642 traders' websites and apps were checked by 27 authorities in 26 countries. 75.7% (486) used at least one dark pattern and 66.8% (429) used two or more. Only 156 traders used none — [ICPEN](https://www.icpen.org/news/1360); [KCA press release](https://www.kca.go.kr/eng/board/download.do?bid=00000005&did=1003719829&fno=10043531&menukey=6007)
- Sneaking (e.g. no way to turn off auto-renewal) and interface interference were the most common — [FTC press release, July 2024](https://www.ftc.gov/news-events/news/press-releases/2024/07/ftc-icpen-gpen-announce-results-review-use-dark-patterns-affecting-subscription-services-privacy)
- Breakdown: 81% of auto-renewing services did not let users turn off auto-renewal at sign-up. 70% gave no information on how to cancel. 67% did not state the date by which to cancel. 38.3% used false hierarchy. 22.5% preselected longer or more expensive subscriptions. 21.5% used social proof or notifications to push enrolment — [TechCrunch, 10 July 2024](https://techcrunch.com/2024/07/10/ftc-study-finds-dark-patterns-used-by-a-majority-of-subscription-apps-and-websites/). Engadget reports "almost 68%" used multiple patterns, which conflicts with ICPEN's official 66.8% — [Engadget](https://www.engadget.com/report-finds-most-subscription-services-manipulate-customers-with-dark-patterns-225640057.html)

**Global: GPEN 2024 privacy sweep (same week, 1,010 sites and apps, 26 privacy authorities)**
- 97% used at least one deceptive design pattern that hampered privacy-protective choices — [OPC Canada, 9 July 2024](http://www.priv.gc.ca/en/opc-news/news-and-announcements/2024/nr-c_240709); [PCPD Hong Kong](https://www.pcpd.org.hk/english/news_events/media_statements/press_20240710.html)
- Findings by pattern:
  - More than 89% of privacy policies were long or written at university level.
  - 57% made the least privacy-protective option the most obvious.
  - 42% used emotionally charged (confirmshaming-style) language.
  - Nearly 40% obstructed users from finding privacy settings or deleting the account.
  - 35% nagged users to reconsider deleting their account.
  - 9% demanded more personal data to delete an account than to open one.
  - 55% offered no straightforward account deletion.
  - Source: [OIPC Alberta](https://oipc.ab.ca/gpen-sweep-finds-majority-of-websites-and-mobile-apps-use-deceptive-design-to-influence-privacy-choices); [DLA Piper summary](https://www.dlapiper.com/en-us/insights/publications/innovation-law-insights/2024/innovation-law-insights---26-july-2024)
- Patterns were "often worse" on sites aimed at children — [OPC Canada](http://www.priv.gc.ca/en/opc-news/news-and-announcements/2024/nr-c_240709)

**EU: CPC sweep 2022 (results published 30 Jan 2023)**
- 399 retail web shops in 23 Member States plus Norway and Iceland were checked for just 3 patterns. 148 had at least one (37%, described as "nearly 40%"):
  - 42 used fake countdown timers.
  - 54 used false hierarchy or steering.
  - 70 hid information, such as delivery costs or a cheaper option; 23 of them hid information to push users into a subscription.
  - 27 of 102 apps also used one of the 3 patterns.
  - Source: [EC press release IP/23/418](https://ec.europa.eu/commission/presscorner/detail/en/ip_23_418); [EC sweeps page](https://commission.europa.eu/live-work-travel-eu/consumer-rights-and-complaints/enforcement-consumer-protection/sweeps_en)

**EU: Commission behavioural study 2022 and Digital Fairness Fitness Check (Oct 2024)**
- 97% of the most popular websites and apps used by EU consumers had at least one dark pattern. The most common were:
  - hidden information / false hierarchy
  - preselection
  - nagging
  - difficult cancellation
  - forced registration
  - Prevalence was similar across apps and websites and across EU and non-EU traders — [Fitness Check SWD(2024) 230](https://commission.europa.eu/document/download/707d7404-78e5-4aef-acfa-82b4cf639f55_en?filename=Commission%20Staff%20Working%20Document%20Fitness%20Check%20on%20EU%20consumer%20law%20on%20digital%20fairness.pdf&prefLang=lt); [Fitness Check support study](https://commission.europa.eu/document/download/e1591d9e-1d9f-4691-b4fb-2d529e970bf0_en?filename=Fitness%20check%20and%20report%20on%20application%20of%20Modernisation%20Directive.pdf)
- Consumer survey (2024). Consumers reported seeing:
  - low-stock / high-demand claims: 66%
  - limited-time claims or countdown timers: 61%
  - repeated requests to make the same decision (nagging): 48%
  - confirmshaming messages: 42%
  - preselected options that were hard to change: 37%
  - a price that rose during checkout (drip): 32%
  - Source: [Freshfields summary of the Fitness Check](https://technologyquotient.freshfields.com/post/102jpiy/digital-fairness-fitness-checkpart-1-dark-patterns)
- 40% of consumers felt confused and 35% felt pressured by dark patterns. 61% of targeted-survey respondents saw an increase in dark patterns over the evaluation period — [Fitness Check SWD](https://commission.europa.eu/document/download/707d7404-78e5-4aef-acfa-82b4cf639f55_en?filename=Commission%20Staff%20Working%20Document%20Fitness%20Check%20on%20EU%20consumer%20law%20on%20digital%20fairness.pdf&prefLang=mt)
- Caveat: the EC's Regulatory Scrutiny Board said the evidence is mainly opinion-based and should not be presented as robust — [Freshfields](https://technologyquotient.freshfields.com/post/102jpiy/digital-fairness-fitness-checkpart-1-dark-patterns)

**US / academic: Princeton "Dark Patterns at Scale" (Mathur et al., CSCW 2019)**
- The crawl covered 53,180 product pages on 11,286 shopping sites. It found 1,818 instances across 15 types and 7 categories on 1,254 sites (about 11.1%). 234 instances on 183 sites were outright deceptive. 22 third-party vendors sold dark patterns "as a turnkey solution"; Beeketing alone was on 406 shopping sites. More popular sites were more likely to use dark patterns. The figure is a lower bound because only text-based UIs were analysed — [Princeton project page](https://webtransparency.cs.princeton.edu/dark-patterns); [ACM paper](https://dl.acm.org/doi/pdf/10.1145/3359183)

**US: FTC "Bringing Dark Patterns to Light" (staff report, 15 Sept 2022)**
- The report highlights four tactics:
  - disguised ads
  - hard-to-cancel subscriptions
  - buried key terms and junk fees (drip pricing)
  - tricking users into sharing data
  - It found dark patterns in e-commerce, cookie banners, children's apps and subscriptions — [FTC press release](https://www.ftc.gov/news-events/news/press-releases/2022/09/ftc-report-shows-rise-sophisticated-dark-patterns-designed-trick-trap-consumers)
- The report's examples include "20 other people viewed this item" false activity messages, countdown timers that reset, and a $4.99 convenience fee that appears only at checkout — [FTC report PDF](https://www.ftc.gov/system/files/ftc_gov/pdf/P214800%20Dark%20Patterns%20Report%209.14.2022%20-%20FINAL.pdf?date=2024-03-22)

**India: ASCI Academy + Parallel HQ "Conscious Patterns" (1 Aug 2024)**
- The study covered 53 top apps (more than 21 billion downloads combined), more than 12,000 screens and 9 sectors. 52 of 53 apps had at least one deceptive pattern, with an average of 2.7 per app — [ASCI press release](https://www.ascionline.in/wp-content/uploads/2024/07/Press-Release.-Conscious-Patterns-25.07.24.docx.pdf)
- Share of apps with each pattern:
  - privacy deception: 79%
  - interface interference: 45%
  - drip pricing: 43%
  - false urgency: 32%
  - These 4 patterns made up 78% of all occurrences: privacy deception 24%, drip pricing 19%, interface interference 18%, false urgency 17% — [ASCI press release](https://www.ascionline.in/wp-content/uploads/2024/07/Press-Release.-Conscious-Patterns-25.07.24.docx.pdf)
- Rare patterns: trick questions were found in 1.9% of apps. **Disguised ads were found in 0%**, which the authors attribute to the difficulty of telling paid from organic content in a closed environment — [ASCI report summary](https://www.ascionline.in/academy/wp-content/uploads/2024/08/Consious-Patterns-Report-Summary.pdf); [consciouspatterns.in](https://www.consciouspatterns.in/research-findings)
- Patterns per app by sector:
  - health-tech: 8.8
  - travel booking: 7.2
  - e-commerce: 5.3 (Business Standard labels the third sector "fintech")
  - streaming: 1.8 (lowest)
  - gaming: 2.4
  - Source: [ASCI press release](https://www.ascionline.in/wp-content/uploads/2024/07/Press-Release.-Conscious-Patterns-25.07.24.docx.pdf); [Business Standard](https://www.business-standard.com/technology/apps/52-of-53-top-apps-in-india-use-dark-patterns-says-asci-study-124080101324_1.html)
- Sector findings:
  - All 9 of 9 e-commerce apps made account deletion difficult.
  - 4 of 5 health-tech apps used false urgency.
  - Basket sneaking was 4 times more common in delivery and logistics apps.
  - All 9 confirmshaming instances were in travel booking apps.
  - 4 of 5 gaming apps used false hierarchy.
  - Where patterns appear: purchasing/subscribing/booking flows had 39.2% of instances, browsing 27.2%, settings/profile 25.2% and onboarding 8.4%.
  - 43 of 53 apps had a pattern in settings/profile, and 40 of those 43 were in privacy settings.
  - Source: [ASCI report summary](https://www.ascionline.in/wp-content/uploads/2024/07/Consious-Patterns-Report-Summary.pdf)

**India: LocalCircles (citizen surveys plus platform audits, 2024-2026)**
- **Platform audits** (based on consumer inputs and LocalCircles' "AI-powered validation model") show prevalence rising across successive audits:
  - **May 2025** (228 platforms): forced action 54%, drip pricing 48%, subscription trap 34%, bait and switch 33%, interface interference 25%, confirmshaming 22%, nagging 17%, basket sneaking 14% — [LocalCircles, 28 May 2025](https://www.localcircles.com/a/press/page/ccpa-dark-patterns-survey)
  - **Sept 2025** (more than 290 platforms, 250,000+ inputs, 392 districts): forced action 73%, drip pricing 69%, bait and switch 53%, interface interference 47%, nagging 38%, subscription trap 36%, privacy zuckering 30% — [LocalCircles, Sept 2025](https://www.localcircles.com/a/press/page/ecommerce-dark-patterns-survey)
  - **Nov 2025** (more than 300 platforms): 97% used dark patterns. Forced action 75%, drip pricing 66%, interface interference 54%, bait and switch 52% — [NDTV Profit, 25 Nov 2025](https://www.ndtvprofit.com/business/drip-pricing-seen-on-zomato-flipkart-other-online-platforms-despite-contrary-claims-localcircles-9698056)
- **Self-declaration gap (Nov 2025):** 26 platforms told the CCPA they were "dark pattern free". LocalCircles found 21 of them still used at least one pattern, and 11 still used drip pricing. Those named include Flipkart, Myntra, Cleartrip, MakeMyTrip, BigBasket, Netmeds, Tata 1mg, Zomato, Blinkit and Ixigo — [NDTV Profit](https://www.ndtvprofit.com/business/drip-pricing-seen-on-zomato-flipkart-other-online-platforms-despite-contrary-claims-localcircles-9698056)
- **E-commerce marketplaces (77,000 responses, Jun-Sep 2025):** users reported experiencing:
  - drip pricing (payment, platform, COD and "offer handling" fees): 75%
  - bait and switch: more than 40%
  - privacy zuckering: more than 40%
  - forced action: 29%
  - basket sneaking: 21%
  - Source: [LocalCircles](https://www.localcircles.com/a/press/page/dark-patterns-ecommerce-survey)
- **Apps and SaaS (44,000 responses):**
  - 67% said a "one-time" purchase turned out to be a subscription trap.
  - 71% met hidden charges.
  - 50% met bait and switch.
  - Source: [LocalCircles](https://www.localcircles.com/a/press/page/dark-patterns-in-apps)
- **Ride-hailing (94,000 responses, 282 districts, Nov 2025):** users reported:
  - forced action (forced to cancel and pay a penalty): 90%
  - bait and switch (ETA shown was much shorter than actual): 86%
  - interface interference (cancel or opt-out options hidden): 84%
  - nagging (tips, subscriptions, notifications): 78%
  - drip pricing: 59%
  - Source: [Business Standard, 11 Nov 2025](https://www.business-standard.com/india-news/cabs-ride-hailing-platforms-dark-pattern-hidden-charges-cancellations-125111101929_1.html); [LocalCircles](https://www.localcircles.com/a/press/page/taxi-aggregator-drip-pricing)
  - An earlier LocalCircles taxi survey (33,000 responses, undated) found lower figures: drip pricing 42%, forced action 84%, bait and switch 78%. It also noted that "price manipulation based on user information" was reported but is "not classified by government as a dark pattern" — [LocalCircles](https://www.localcircles.com/a/press/page/taxi-aggregators-dark-patterns)

### Inferences
- **Most prevalent everywhere:** drip pricing / hidden information, interface interference (false hierarchy plus preselection), forced action, and privacy deception / privacy zuckering. In India, drip pricing and forced action lead the LocalCircles audits. Privacy deception leads ASCI's app study (79%) but is **not** among the team's 12 categories.
- **Least prevalent or least visible:** disguised ads (0% in ASCI), trick questions (1.9% ASCI), and basket sneaking (14-21%, though concentrated in delivery apps). These are lower priorities for a prevalence pitch, although basket sneaking is a frequent enforcement target in India (see Q2).
- The sector to demo on is **travel booking and quick commerce / food delivery** (most distinct patterns per ASCI; heavy drip pricing per LocalCircles), plus **ride-hailing** (heavy forced action, nagging and bait and switch).

### Gaps
- No ICPEN/GPEN 2025 or 2026 dark-pattern sweep was found. Later sweeps appear to have changed topic.
- LocalCircles' platform-audit method ("AI-powered validation model" plus consumer complaints) is not independently validated. Its survey sampling is self-selected registered users, so treat these as indicative rather than representative.

## Q2. Consumer harm: money and time lost, and complaint volumes (with a focus on India)

### Takeaway
Harm is now quantified in billions:
- EUR 7.9bn a year of EU digital consumer detriment (2024).
- GBP 1.6bn a year of unwanted UK subscriptions.
- A record USD 2.5bn Amazon Prime settlement (Sept 2025).
- FTC: 53M hours a year wasted hunting for total prices.

In India, the National Consumer Helpline logged about 511,000 e-commerce grievances in 2025, up from 440,000 in 2024. Regulators have moved from notices to fines: Zepto Rs 7 lakh (drip pricing plus basket sneaking) and Rapido Rs 10 lakh (pre-ride tip prompts).

### Cited Findings

**Global and US harm**
- The EU Fitness Check (3 Oct 2024) gives a conservative estimate of **EUR 7.9 billion a year** in consumer detriment from problems in the digital environment, highest among younger consumers — [EC Fitness Check executive summary](https://commission.europa.eu/document/download/d3b2a18b-7eec-4fe6-8421-8961a9ceb288_en?filename=SWD_2024_231_1_EN_dts_resume_bilan_qualite_part1_v2.pdf); [EC press release](https://ec.europa.eu/commission/presscorner/detail/cs/ip_24_4901)
- In EC experiments with 7,430 consumers, exposure to dark patterns raised the probability of inconsistent choices to 50.89% for vulnerable consumers and 47.24% for average consumers. Transparency-only remedies were ineffective — [Fitness Check support study](https://commission.europa.eu/document/download/e1591d9e-1d9f-4691-b4fb-2d529e970bf0_en?filename=Fitness%20check%20and%20report%20on%20application%20of%20Modernisation%20Directive.pdf)
- **Drip pricing:** users not shown ticket fees upfront spent about 20% more and were 14% more likely to complete the purchase (study cited in the FTC 2022 report) — [FTC report](https://www.ftc.gov/system/files/ftc_gov/pdf/P214800%20Dark%20Patterns%20Report%209.14.2022%20-%20FINAL.pdf?date=2024-03-22)
- **FTC Junk Fees Rule (final, 17 Dec 2024; covers live-event tickets and short-term lodging):** expected to save up to 53 million hours a year, worth more than $11 billion over 10 years. It drew more than 12,000 plus 60,000 public comments — [FTC](https://www.ftc.gov/news-events/news/press-releases/2024/12/federal-trade-commission-announces-bipartisan-rule-banning-junk-ticket-hotel-fees)
- **Subscription traps, Amazon Prime (25 Sept 2025):** $2.5bn settlement, made up of a $1bn civil penalty (the largest ever for an FTC rule violation) and $1.5bn in refunds to about 35 million consumers. Internal documents called subscription driving "a bit of a shady world" and "an unspoken cancer". The order bans the "No, I don't want Free Shipping" decline button, which is a confirmshaming example — [FTC](https://www.ftc.gov/news-events/news/press-releases/2025/09/ftc-secures-historic-25-billion-settlement-against-amazon). More than $845M had been refunded by Sept 2026 — [FTC Amazon refunds page](https://www.ftc.gov/enforcement/refunds/amazon-refunds). The FTC's Click-to-Cancel rule was struck down by the Eighth Circuit in July 2025 — [Alston & Bird](https://www.alston.com/en/insights/publications/2025/10/ftc-settlement-prime-subscription-practices)
- **UK subscriptions:** about 9.7 million unwanted subscriptions (5.8% of the 155M active ones), costing about **GBP 1.6bn a year**. 3.6M of these rolled over from free or discounted trials and 1.3M came from auto-renewal — [UK Government response, Apr 2026](https://www.gov.uk/government/consultations/consultation-on-the-implementation-of-the-new-subscription-contracts-regime/outcome/government-response-to-consultation-on-the-implementation-of-the-new-subscription-contracts-regime-web-accessible-version)
- Citizens Advice (Mar 2024):
  - 26% of UK adults (more than 13M people) took out an accidental subscription in the previous 12 months.
  - Unused subscriptions cost GBP 688M, up from GBP 306M in 2022.
  - Of accidental subscriptions, 40% came from auto-renewal, 39% from free trials that were not cancelled, and 24% from people who thought they were making a one-off purchase.
  - Source: [Citizens Advice](http://citizensadvice.org.uk/about-us/media-centre/press-releases/consumers-spend-688-million-on-unused-subscriptions-in-the-last-year)

**India: complaint volumes**
- National Consumer Helpline (NCH) e-commerce grievances by calendar year: 2022: 365,370; 2023: 446,133; 2024: 440,187; 2025: 511,196 — [Lok Sabha, Dec 2025](https://sansad.in/getFile/loksabhaquestions/annex/186/AU2943_wMMKZi.pdf?source=pqals); [Lok Sabha, Feb 2026](https://sansad.in/getFile/lsapps/loksabhaquestions/annex/187/AU2023_v5xE5g.pdf?source=lsapps)
- By financial year, e-commerce was about 36% of all NCH grievances: FY24 had 445,960 of 1,235,710. Top companies by complaints in FY24:
  - Flipkart: 160,857
  - Amazon: 58,875
  - Myntra: 21,842
  - Meesho: 20,593
  - Swiggy: 9,527
  - Zomato: 6,983
  - Ola: 4,455
  - MakeMyTrip: 4,145
  - Uber: 2,121
  - Blinkit: 1,244
  - Source: [Lok Sabha, Dec 2024](https://sansad.in/getFile/loksabhaquestions/annex/183/AU3815_Oazj9g.pdf?source=pqals)
- NCH helped secure about Rs 36.80 crore in e-commerce refunds between 25 Apr 2025 and 31 Jan 2026 — [Lok Sabha, Feb 2026](https://sansad.in/getFile/lsapps/loksabhaquestions/annex/187/AU2023_v5xE5g.pdf?source=lsapps)
- More than 7,000 grievances against food delivery apps were registered in 2024-25 — [LocalCircles, Jan 2026](https://www.localcircles.com/a/press/page/food-aggregator-survey-jan-2026)

**India: food delivery and quick-commerce fee proliferation (drip pricing / junk fees)**
- **Food delivery platform fee:**
  - Zomato and Swiggy raised it from Rs 2 (Aug 2023) to Rs 10 (Oct 2024) — [ET Infra, June 2025](https://infra.economictimes.indiatimes.com/news/logistics/qcomm-orders-are-becoming-more-feesible/122150963)
  - It then reached Rs 17.58 including GST by March 2026, Swiggy's fourth hike in 7 months — [Moneycontrol, Mar 2026](https://www.moneycontrol.com/news/business/after-zomato-swiggy-hikes-platform-fee-by-17-to-rs-17-58-13869094.html)
- **Quick-commerce fees:**
  - Platform, handling, convenience, small-cart, rain and surge fees ranged from Rs 6 to 30 per order, on top of delivery — [Economic Times, 30 June 2025](https://economictimes.indiatimes.com/tech/technology/quick-commerce-apps-stack-up-extra-fees-to-curb-losses/articleshow/122146076.cms)
  - Users pay up to Rs 50 extra on small orders; typical rain fee about Rs 15 and surge fee about Rs 30 — [Economic Times, July 2025](https://m.economictimes.com/industry/services/retail/indians-are-now-facing-increased-costs-on-quick-commerce-platforms-like-swiggy-instamart-blinkit-and-zepto-as-the-10-minute-tomato-and-cola-might-cost-more-than-you-think/articleshow/122292398.cms)
  - One platform added a Rs 1 daily membership to the cart by default (basket sneaking), and "special offer" strike-through prices matched the normal price — [Business Standard, July 2025](https://www.business-standard.com/industry/news/q-commerce-platforms-push-for-bigger-baskets-to-boost-margins-125072501268_1.html)
- **Fee cycle in 2025-26:**
  - Zepto scrapped handling, rain, surge and small-cart fees in Nov 2025.
  - In 2026 the fees returned: Blinkit's handling fee went from Rs 5 to Rs 13, Instamart's from Rs 9.80 to Rs 13, and Zepto reinstated a Rs 13 handling fee by Dec 2026 — [Financial Express, 1 Dec 2026](https://www.financialexpress.com/business/industry-free-ride-is-over-q-comm-apps-bring-back-fees-trim-discounts-4399359)
- **LocalCircles quick-commerce survey (more than 204,000 responses, Oct 2026):** 60% said delivery, handling, small-cart or other charges often or very often pushed their bill above expectations. The same study reports CCPA penalties of about Rs 1.1 crore on 47 e-commerce platforms so far (LocalCircles' figure) — [NDTV Profit, 30 Oct 2026](https://www.ndtvprofit.com/business/quick-commerce-users-choose-price-over-speed-71-prioritise-value-survey-12260589)
- **Food delivery:** 55% of users say app menu prices are higher than restaurant prices, and 3 in 4 cite taxes, charges or menu mark-ups as their top pricing issue — [LocalCircles, Jan 2026](https://www.localcircles.com/a/press/page/food-aggregator-survey-jan-2026)

**India: enforcement cases (useful as concrete demo examples)**
- **Zepto, Rs 7 lakh penalty:** a lower price was shown first, then a handling charge was added at checkout (drip pricing) and a Zepto Pass fee was added without consent (basket sneaking). Zepto deposited the penalty with the NCDRC on appeal — [Rajya Sabha answer, July 2026](https://sansad.in/getFile/annex/271/AU213_P5Rmvi.pdf?source=pqars)
- **PharmaEasy, Rs 1 lakh:** PLUS membership was auto-added to the cart (basket sneaking).
- **McAfee, Rs 1 lakh:** the renewal prompt offered only "Accept Risk" or "Renew Now", with no neutral Skip option.
- **PhysicsWallah, Rs 5 lakh:** a pre-selected Rs 10 donation (basket sneaking), emotional messaging to keep it (confirmshaming), and "free" courses gated behind data collection (forced action).
- **SpiceJet, Rs 1 lakh:** a pre-ticked loyalty programme and marketing opt-in (forced action and interface interference). SpiceJet repeated the pre-tick in a new form even after the CCPA notice.
- Sources for the four cases above: [PIB, 3 June 2026](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2268302&lang=1&reg=3); [PIB, 17 July 2026](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2285871&reg=48&lang=1)
- **IndiGo:** confirmshaming ("No I will take risk") was changed to "No, I will not add to the trip".
- **BookMyShow:** a pre-ticked Re 1 BookASmile charge (basket sneaking).
- **A coaching platform, Rs 3 lakh:** a fake 24-hour timer (false urgency).
- Source for the three cases above: [Lok Sabha, Aug 2026](https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU3979_oC7K33.pdf?source=lsapps)
- The CCPA had issued 42 notices for dark patterns by Feb 2026 — [Rajya Sabha, Feb 2026](https://sansad.in/getFile/annex/270/AS117_uQAowH.pdf?source=pqars)
- **Ride-hailing "advance tip" (2025-26)**
  - Show-cause notices went out on 28 May 2025. Ola's prompt read "Adding a tip might help increase the chances of getting a ride faster" with preset tips of Rs 10/20/30/40 — [CCPA order, Ola](https://ccpa.doca.gov.in/checkuploaddocs.php?updocs=./uploads/f9862b3d98c685b4bffb22c3016c50b859ae714fc64fdb786d248eb437ffc740.pdf)
  - Moving Tech Innovations was found in violation over "High Demand, adding a tip helps you find a ride faster" — [CCPA investigation report](https://ccpa.doca.gov.in/checkuploaddocs.php?updocs=.%2Fuploads%2F62527618144afbb83dbefc887b6472c0c97cbedb444a0675c1169bd13a1130f8.pdf)
  - **Rapido, Rs 10 lakh (15 Sept 2026):** prompts such as "Higher the price, higher the chance of getting a ride" and "Captains aren't accepting at Rs 60. Try adding +10, +20, +30" were held to be **confirmshaming**. A colour-coded "Set your price" slider (green to raise the price, red or orange to lower it, with more room to go up than down) was held to be **interface interference** — [PIB, 15 Sept 2026](https://pib.gov.in/PressReleasePage.aspx?PRID=2310526)
  - MoRTH directed aggregators to remove "Advance Tip" and "Choose an Add-on" prompts under Clause 14.15 of the Motor Vehicle Aggregator Guidelines 2025: tips only after the ride — [LocalCircles](https://www.localcircles.com/a/press/page/advance-tip-taxi-aggregator)
- **Regulatory scaffolding**
  - The CCPA self-audit advisory (5 June 2025) asked platforms to self-audit within 3 months; 26, later 28, platforms filed self-declarations — [CCPA Advisory](https://ccpa.doca.gov.in/files/Advisory-7.pdf); [Lok Sabha, Feb 2026](https://sansad.in/getFile/lsapps/loksabhaquestions/annex/187/AU2023_v5xE5g.pdf?source=lsapps)
  - A Joint Working Group was set up to identify violations — [PIB, 7 June 2025](https://pib.gov.in/PressReleasePage.aspx?PRID=2134765&lang=2&reg=48)

### Inferences
- **Highest-harm categories for the pitch:**
  1. Subscription traps (largest single monetary penalties worldwide; GBP 1.6bn a year in the UK).
  2. Drip pricing / junk fees (20% more spend; India's most-reported pattern; fees rising quickly in Indian food and quick commerce).
  3. Basket sneaking and preselection (most common basis for Indian fines).
  4. Confirmshaming and interface interference in "tip" and pricing UIs (the newest Indian enforcement area).
- A detector that **itemises checkout fees and flags fees first revealed at checkout** maps directly onto the patterns Indian regulators have penalised (Zepto, LocalCircles' 11 of 26 self-declared platforms) and onto the self-audit advisory, which creates demand for audit tooling.

### Gaps
- NCH data is not split by dark-pattern type. I found no official rupee figure for consumer loss from drip pricing or subscriptions in India.
- The Ola/Uber device-pricing investigation outcome (referred to DG Investigation in March 2025) was not found; see Q3.
- No authoritative global rupee- or dollar-denominated estimate of total dark-pattern harm exists. The EU EUR 7.9bn covers digital problems broadly, not only dark patterns.

## Q3. Emerging tactics (2024-2026): what is growing, and what is the 12-category detector missing?

### Takeaway
The fastest-growing areas are:
1. **Algorithmic or personalised pricing**: device-based fare allegations in India, and Instacart charging up to 23% more for the same item.
2. **Fee proliferation**: rain, handling, platform, small-cart and surge fees in Indian food and quick commerce.
3. **Pre-service "tip" and pay-more prompts** in ride-hailing.
4. **AI-generated fake reviews**: a small share so far, but growing about 400% since ChatGPT.
5. **Conversational dark patterns in chatbots and AI companions**: manipulative farewells in 37% of exits.
6. **Privacy and consent dark patterns**, which DPDP consent rules will make legally consequential from May 2027.

Vulnerable groups (elderly, low-literacy, regional-language and screen-reader users) are affected disproportionately.

### Cited Findings

**Personalised / device-based pricing**
- **India:** the CCPA wrote to Ola and Uber on 10 Jan 2025 about different fares on Android and iOS for identical rides. Both denied it, and the matter was sent to the DG (Investigation) — [Lok Sabha starred Q186, 12 Mar 2025](https://fcainfoweb.nic.in/PMS/writereaddata/2025_LS_B_186.pdf)
  - Formal notices followed on 23 Jan 2025. The minister also asked the CCPA to examine food delivery and ticketing apps for the same practice — [Business Standard](https://www.business-standard.com/industry/news/ccpa-issues-notices-to-ola-uber-over-differential-pricing-practice-125012301247_1.html); [Reuters](https://www.reuters.com/business/autos-transportation/india-sends-notices-ride-hailing-apps-ola-uber-over-differential-pricing-2025-01-23)
  - Uber said: "We do not set prices based on a rider's phone manufacturer" — [Inc42](http://inc42.com/buzz/ccpa-issues-notices-to-ola-uber-over-differential-pricing)
  - Personalised pricing is **not** one of India's 13 listed patterns — [LocalCircles](https://www.localcircles.com/a/press/page/taxi-aggregators-dark-patterns)
- **US:** in a Consumer Reports / Groundwork Collaborative test (437 shoppers, Dec 2025), 74% of Instacart items showed different prices to different shoppers at the same store and time.
  - The average spread was 13%, up to 23% per item.
  - Basket totals differed by about 7% on average, about $1,200 a year for a family of four.
  - Instacart ended the tests on 22 Dec 2025, and the FTC opened a probe.
  - Sources: [Consumer Reports](https://www.consumerreports.org/money/questionable-business-practices/instacart-ai-pricing-experiment-inflating-grocery-bills-a1142182490); [CR press release](https://www.consumerreports.org/media-room/press-releases/2025/12/instacart-ends-ai-driven-pricing-practice-following-a-joint-consumer-reports-investigation-with-groundwork-collaborative-and-more-perfect-union); [Reuters](https://www.reuters.com/legal/litigation/ftc-investigating-instacarts-ai-pricing-tool-source-says-2025-12-17)
- **FTC surveillance-pricing 6(b) study (Jan 2025):** intermediaries use location, demographics, browsing history and even mouse movements and abandoned-cart items to set individualised prices — [FTC](https://www.ftc.gov/news-events/news/press-releases/2025/01/ftc-surveillance-pricing-study-indicates-wide-range-personal-data-used-set-individualized-consumer?lv=true)
- **EU Digital Fairness Act proposal (11 Nov 2026):** targets "unfair personalisation", "obscure dynamic pricing", addictive design and dark patterns. Its new Annex blacklist includes:
  - false scarcity or popularity claims
  - persistent scarcity messages
  - preselected defaults that infer payment consent
  - presenting "decline" as the wrong choice (confirmshaming)
  - false "no other option"
  - repeated requests (nagging)
  - Sources: [DFA Annexes](https://commission.europa.eu/document/download/a0539d90-2758-48e5-9010-1e856030d166_en?filename=Annexes%20to%20the%20Proposal%20for%20a%20Digital%20Fairness%20Act.pdf); [EC DFA page](https://commission.europa.eu/law/law-topic/consumer-protection-law/digital-fairness-act_en?prefLang=de); [EC Q&A](https://ec.europa.eu/commission/presscorner/detail/en/qanda_26_2408)

**Fee proliferation in Indian food and quick commerce (drip pricing variants)**
- New fee types include handling fees, rain fees, surge fees, small-cart fees, late-night fees (Zepto Rs 15 after 11 pm, from March 2024) and platform fees — [Economic Times](https://economictimes.indiatimes.com/tech/technology/quick-commerce-apps-stack-up-extra-fees-to-curb-losses/articleshow/122146076.cms); [DineProfile summary of India TV and Storyboard18 reports](https://dineprofile.com/blinkit-zepto-instamart-fees). Figures are in Q2.

**Pre-service "tip" and pay-more prompts (ride-hailing)**
- These combine confirmshaming, false urgency and interface interference (sliders). They were penalised in India in 2026 — [PIB, Rapido](https://pib.gov.in/PressReleasePage.aspx?PRID=2310526)
- 78% of taxi users report nagging for tips, subscriptions and notifications — [LocalCircles](https://www.localcircles.com/a/press/page/taxi-aggregator-drip-pricing)

**Fake and AI-generated reviews (fake social proof)**
- The UK DBT (2023) estimated 11-15% of reviews in three product categories on 9 UK platforms were fake (2.1M reviews). Amazon blocked more than 275M suspected fake reviews in 2024, up from 250M in 2023 — [FakeFind compilation citing UK DBT and Amazon](https://fakefind.ai/blog/fake-review-statistics) (secondary aggregator; primary links inside)
- AI-generated reviews:
  - Pangram Labs (May 2026, a vendor study) found about 3% of front-page Amazon reviews on 500 bestsellers were AI-generated. 93% of those were "Verified Purchase", and 74% were 5-star compared with 59% of human reviews.
  - Originality.ai (Nov 2025, also a vendor) found about 400% growth in AI-heavy reviews after ChatGPT's launch.
  - Source: [FakeFind compilation](https://fakefind.ai/blog/fake-review-statistics)
- The FTC's final rule (14 Aug 2024) explicitly bans AI-generated fake reviews, buying positive or negative reviews, undisclosed insider reviews, and company-controlled "independent" review sites, with civil penalties — [FTC](https://www.ftc.gov/news-events/news/press-releases/2024/08/federal-trade-commission-announces-final-rule-banning-fake-reviews-testimonials)

**Conversational and AI dark patterns**
- **DarkBench (ICLR 2025):** 660 prompts were tested on 14 LLMs from 5 companies.
  - Dark patterns appeared in 48% of conversations on average.
  - "Sneaking" (e.g. altering meaning when summarising) was most common at 79%; sycophancy was least common at 13%.
  - User retention and brand bias were prevalent.
  - Source: [DarkBench paper](https://proceedings.iclr.cc/paper_files/paper/2025/file/6f6421fbc2351067ef9c75e4bcd12af5-Paper-Conference.pdf)
- **Harvard Business School (De Freitas et al., 2025):** in 1,200 real farewells on the most-downloaded AI companion apps, 37% drew one of 6 manipulation tactics (guilt, FOMO, "premature exit", and others). These raised post-goodbye engagement by up to 14-16 times. FOMO was the most effective. The tactics also raised churn intent and perceived legal liability — [HBS working paper](https://www.hbs.edu/faculty/Pages/item.aspx?num=67750); [HBS Working Knowledge, Jan 2026](https://www.library.hbs.edu/working-knowledge/why-its-so-hard-to-say-goodbye-to-ai-chatbots)
- **CDT taxonomy (May 2026)** of chatbot dark patterns includes "cuteness of companions", "playacting" and false emotional connection — [CDT report](https://cdt.org/wp-content/uploads/2026/05/2026-05-28-CDT-Research-Dark-Patterns-in-AI-Chatbots-Report-final-2.pdf)
- **CHI 2026 user study (N=34):** users recognised 82.9% of LLM dark patterns overall, but subtle ones much less often: excessive flattery 50%, interaction padding 56%, opaque training-data sources 44%. Self-rated AI literacy did not predict recognition — [ACM CHI 2026](https://dl.acm.org/doi/full/10.1145/3772318.3791149)

**Privacy and consent dark patterns (India DPDP)**
- DPDP Act s.6(1) requires consent to be "free, specific, informed, unconditional and unambiguous with a clear affirmative action". s.6(4) requires withdrawal to be as easy as giving consent. The notice must be offered in English or any Eighth Schedule language — [DPDP Act, India Code](https://indiacode.gov.in/server/api/core/bitstreams/52f9ecbb-b927-4ba6-ae6f-ca2fac50d4df/content)
- DPDP Rules 2025, Rule 3 (notified Nov 2025): the notice must be standalone, itemised and in plain language, with a withdrawal link — [DPDP Rules 2025](https://www.dpdpa.in/dpdpa_rules_2025/dpdpa_rules_english_2.pdf)
- Per a compliance vendor summary, the core notice and consent duties apply from May 2027, Consent Manager registration opened in Nov 2026, and penalties reach Rs 250 crore — [Cookiequiet](https://cookiequiet.com/laws/india) (secondary source)
- Academic analysis: the DPDP framework "does not expressly identify manipulative design" or create a presumption against consent obtained through dark patterns. This leaves an enforcement gap between data-protection and consumer-protection authorities — [IJLMH, Sept 2026](https://ijlmh.com/article/view/consent-coercion-dark-patterns-illusion-user-autonomy)
- Related prevalence evidence: privacy deception was found in 79% of top Indian apps (ASCI 2024) and privacy zuckering on 30% of platforms (LocalCircles Sept 2025) — see Q1.

**SaaS billing and rogue malware (India's 13th and 12th categories)**
- Both are in the CCPA 2023 list, which the team's 12 categories do not cover — [PIB](https://pib.gov.in/PressReleasePage.aspx?PRID=2134765&lang=2&reg=48)
- SaaS-type evidence: 67% of Indian app and SaaS buyers say a "one-time" purchase became a subscription — [LocalCircles](https://www.localcircles.com/a/press/page/dark-patterns-in-apps)
- The McAfee renewal case ("Accept Risk / Renew Now") is the closest enforced SaaS-renewal example — [PIB](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2268302&lang=1&reg=3)

**Vulnerable users**
- In EC experiments, vulnerable consumers made inconsistent choices 50.89% of the time under dark patterns — [Fitness Check support study](https://commission.europa.eu/document/download/e1591d9e-1d9f-4691-b4fb-2d529e970bf0_en?filename=Fitness%20check%20and%20report%20on%20application%20of%20Modernisation%20Directive.pdf)
- India's elderly users:
  - Only 13% of Indians aged 60 or older have ever used the internet (NITI Aayog 2024) — [ORF](https://www.orfonline.org/english/expert-speak/screen-time-may-be-rising-steadily-among-older-indians)
  - Fewer than half of elderly people can use the internet independently, and only 8% know how to report cyber fraud (4% of rural elderly) — [Springer CSI Transactions, 2026](https://link.springer.com/article/10.1007/s40012-026-00428-0); [Ideas for India, 2026](https://www.ideasforindia.in/topics/governance/making-indias-digital-public-infrastructure-work-for-older-citizens)
- In a CIS survey of 3,784 marginalised users (including elderly people, persons with disabilities and regional-language-first users), 60% of netbanking users needed help to transact — [CIS India, Apr 2025](https://cis-india.org/raw/navigating-the-digitalisation-of-finance)
- Screen-reader and regional-language users: in West Bengal, 56% of visually impaired users cannot use the internet in Bangla alone. App updates introduce unlabelled buttons, including in ride-hailing apps — [The Wire, May 2026](https://thewire.in/rights/accessible-futures-unequal-present-how-tech-gap-affects-visually-impaired-people-in-south-asia)
- The ASCI report notes many Indian users "lack the time or digital literacy" to stay vigilant against dark patterns — [ASCI summary](https://www.ascionline.in/wp-content/uploads/2024/08/Consious-Patterns-Report-Summary.pdf)

### Inferences
**Missing categories, ranked by evidence for the team to add:**
1. **Privacy deception / privacy zuckering / consent dark patterns.** This is the most prevalent pattern in Indian apps (79%), dominant in GPEN (97%), and will matter legally under DPDP from 2027. It includes cookie and consent banners and pre-ticked marketing opt-ins.
2. **Obstruction / hard cancellation / difficult account deletion** (roach motel). All 9 of 9 Indian e-commerce apps had it, as did nearly 40% in GPEN. It is partly covered by "subscription trap" but should cover account deletion explicitly.
3. **Preselection / pre-ticked defaults.** This is the basis of most Indian fines (PharmaEasy, PhysicsWallah, SpiceJet, BookMyShow); it may currently sit inside interface interference or basket sneaking.
4. **SaaS billing and rogue malware**, the two CCPA categories missing from the team's list. Adding them lets the pitch say it covers "all 13 CCPA patterns".
5. **Pre-service tip / pay-more prompts** (a cross-category signature: confirmshaming plus interface interference plus nagging).
6. **Personalised or device-based price discrimination.** This needs cross-session or cross-device comparison, not single-page analysis; a possible stretch feature.
7. **Conversational / chatbot dark patterns** (retention guilt, FOMO, brand bias). A text-classifier detector could be extended to chat transcripts.

**Accessibility angle:** dark patterns that rely on small fonts or low contrast (interface interference), unlabelled buttons, or English-only fee disclosures probably hurt elderly, low-literacy and screen-reader users more. A detector that explains each flag in regional languages and works with screen readers would be a differentiator. This is an inference: I found no study measuring dark-pattern harm specifically for screen-reader users.

### Gaps
- I found no quantitative study of dark-pattern exposure or harm specific to Indian regional-language users, or to screen-reader users (as opposed to general accessibility barriers).
- I found no Indian regulatory finding on "rain fee" specifically as a dark pattern. It is covered generically under drip pricing (e.g. Zepto handling fee).
- The device-based pricing investigation (Ola/Uber) has no published outcome that I found. Independent empirical tests of the allegation were not found.
- AI-review prevalence figures come from detector vendors (Pangram, Originality.ai) and are not independently validated.

## Q4. Which categories are hardest to detect automatically, and why?

### Takeaway
Text-based detectors do well on **explicit-text patterns**: urgency, scarcity, activity messages and confirmshaming. RoBERTa reaches 0.975 accuracy on Princeton text. Detectors do poorly on patterns that need **visual context, multiple pages or time, or knowledge of the user's intent**:
- false hierarchy and interface interference
- nagging
- bait and switch
- disguised ads
- trick questions
- sneaking / drip pricing across steps
- forced continuity and gamification
- deceptive (fake) timers and fake social proof, which require checking the claim over time

Even the best academic tools cover only about 22-23% of known dark-pattern types.

### Cited Findings
- **Text-only methods are a lower bound.** Princeton's crawl missed "inherently visual or other non-text-based dark patterns". Fake timers and social proof had to be verified by monitoring sites every 4 hours for 5 days to detect resets — [Mathur et al. 2019](https://dl.acm.org/doi/pdf/10.1145/3359183); [Aalto thesis summary](https://aaltodoc.aalto.fi/server/api/core/bitstreams/dc68bf50-6d59-402e-9cd4-547b59198804/content)
- **Text classifiers work well on text-explicit patterns.** RoBERTa reached 0.975 accuracy on the 1,818 Princeton texts plus negative samples (dataset at github.com/yamanalab/ec-darkpattern) — [IEEE BigData 2022](https://ieeexplore.ieee.org/document/10020800)
- **Coverage gap.** A 2024 survey catalogued 64-68 dark-pattern types:
  - The best tools (UIGuard, AGM) detect at most 15 types, about 22%.
  - 32-37 types (about 50-54%) are detected by no tool at all.
  - Public datasets (5,566 instances) cover only 32 of 64 types.
  - The authors attribute this to patterns being intricate, appearing in many forms, or being rare in data.
  - Sources: [ACM TOSEM / "Shadows in the Interface"](https://dl.acm.org/doi/full/10.1145/3643736); [arXiv 2412.09147](https://arxiv.org/html/2412.09147)
- **UIGuard (UIST 2023, mobile).** Overall micro precision 0.82, recall 0.77, F1 0.79, and UI-level accuracy 0.93. Within that:
  - Pop-up ads, pre-checked boxes and small close buttons work well.
  - "Nag to rate" scores F1 0.18 and "nag to upgrade" F1 0.34. These "dynamic" patterns need context.
  - Sources: [ACM UIST paper](https://dl.acm.org/doi/fullHtml/10.1145/3586183.3606783); [Aalto thesis](https://aaltodoc.aalto.fi/server/api/core/bitstreams/dc68bf50-6d59-402e-9cd4-547b59198804/content)
- **AidUI** scored precision 0.66, recall 0.67 and F1 0.65 on the ContextDP dataset (501 screenshots). It struggles when deceptive text such as "Receive email offers" is semantically ordinary and judging it needs knowledge of user intent — [Aalto thesis](https://aaltodoc.aalto.fi/server/api/core/bitstreams/dc68bf50-6d59-402e-9cd4-547b59198804/content)
- **AppRay (2024, multi-page exploration).** F1 scores by category:
  - Weak: gamification 0.0, trick questions 0.0, bait and switch 0.24, interface interference (general) 0.37, false hierarchy 0.41, forced action (general) 0.61, disguised ads 0.66.
  - Strong: privacy zuckering 0.85, hidden information 0.86.
  - Baseline single-screen tools did worse. On AppRay's dataset UIGuard and AidUI scored F1 0.00 on false hierarchy and 0.07-0.08 on disguised ads.
  - Rule-based tools confuse nagging ads with disguised ads: 50% (AidUI) and 44.4% (UIGuard) of nagging detections were actually disguised ads.
  - Multi-page context was what fixed nagging false positives.
  - Source: [arXiv 2411.18084](https://arxiv.org/html/2411.18084v1)
- **Cookie banners.** ML accuracy by pattern:
  - interface interference: 0.535-0.57
  - obstruction: 0.50
  - forced action: 0.628 (and easiest for human labellers)
  - Nagging and sneaking were hardest, with almost no confirmed labelled examples.
  - Source: [arXiv 2204.11836](https://arxiv.org/html/2204.11836v1)
- **Disguised ads in closed apps.** ASCI observed 0% conclusively, because paid and organic content cannot be told apart from the UI alone — [consciouspatterns.in](https://www.consciouspatterns.in/research-findings)
- **LLM dark patterns.** Humans miss subtle conversational patterns (44-56% recognition), so ground-truth labelling itself is hard — [CHI 2026](https://dl.acm.org/doi/full/10.1145/3772318.3791149)

### Inferences
Mapping difficulty onto the team's 12 categories:
- **Easier, mostly from single-screen text or DOM:** false urgency (text), confirmshaming (text), fake social proof (text, though detecting that it is *false* needs monitoring), preselection inside interface interference (checkbox state in the DOM), and trick questions only if a semantic or LLM model handles double negatives (classic tools score 0).
- **Medium, needs DOM plus visual analysis:** interface interference / false hierarchy (button size, colour and contrast asymmetry; tools score F1 about 0.4 or lower), and disguised ads (the "sponsored" label may be missing or visually hidden).
- **Hard, needs multi-step, multi-session or ground truth:**
  - drip pricing (must compare the listed price with the checkout total across pages)
  - basket sneaking (must diff the cart against user actions)
  - subscription trap (cancellation flow depth, renewal terms)
  - forced action (must know whether a field is necessary)
  - bait and switch (must compare promised and delivered price, ETA or product; F1 0.24)
  - nagging (must count repetition across sessions; F1 0.18-0.34 in single-screen tools)
  - fake timers and fake scarcity (must watch the timer reset over time)
  - personalised pricing (must compare across devices or accounts)
- **Recommendation implied by the evidence:** combine text or LLM classification for explicit-text patterns, DOM and CSS heuristics for visual asymmetry and preselection, and stateful checkout-flow tracking (price at each step, cart diffs) for drip pricing and basket sneaking. Drip pricing and basket sneaking are the highest-harm, most-enforced patterns in India and also the ones single-page tools miss.

### Gaps
- I found no published benchmark on Indian apps or regional-language interfaces. All the major detection datasets (Princeton, Rico/UIGuard, ContextDP, AppRay) are English-centric. Multilingual performance is unknown.
- No detection-accuracy figures were found specifically for drip pricing across checkout steps or for subscription-trap cancellation flows. The closest is "hidden information" at F1 0.86 in AppRay.

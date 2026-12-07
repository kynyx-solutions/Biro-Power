# Indian Reaper Competitor Website Audit, Group A (national brands)

Research date: 28 Nov 2026. Method: direct WebFetch of official pages plus web search (the search tool is US-based, so "Google India" rankings are approximate). Whether each page could be fetched is noted below. Raw HTML could not be inspected (a curl request was blocked in this environment), so meta descriptions and JSON-LD schema could NOT be verified for any site. Treat "not visible" as "not confirmed," not as "absent."

## 1. Does each brand sell walk-behind reapers, and where are the official pages?

### Takeaway
All five brands sell walk-behind or self-propelled reapers in India. Kirloskar is the exception on the website side: its reaper page now returns 404, and its reaper is described as a binder that mounts on a power tiller or tractor, not a standalone walk-behind unit. VST's live site is vsttractors.com, not vsttillers.com. Shrachi's agri site is shrachiagrimech.com, not shrachiagri.com.

### Cited Findings
**KisanKraft**
- The homepage (kisankraft.com) mentions an "E-Reaper" and an "E-Self Propelled Reaper" in announcements and a blog post. It has no navigable reaper category or product link. — [kisankraft.com](https://www.kisankraft.com/)
- The agri-machinery category filter shows "Reaper", "Diesel Harvester(1)", "Petrol Harvester(2)" and "Petrol Harvester-Tea(2)". No reaper product cards or URLs rendered; only intercultivators were listed. — [KisanKraft agri-machinery](https://www.kisankraft.com/product-category/agri-machinery)
- Models found on third-party sites: KK-SPR-1201P (petrol, 212 cc, 1200 mm cut, 3.6 L tank), KK-SPR-1205P (petrol, 1200 mm), KK-SPR-1202D (diesel, 1200 mm). — [TractorGyan 1201P](https://tractorgyan.com/tractor-implements/reaper/kisan-kraft-kk-spr-1201p/17); [TractorGyan 1205P](https://www.tractorgyan.com/tractor-implements/reaper/kisan-kraft-kk-spr-1205p/20); [TractorGyan 1202D](https://tractorgyan.com/tractor-implements/reaper/kisan-kraft-kk-spr-1202d/16); [IndustryBuying](https://www.industrybuying.com/kisankraft-FAM153805/)
- KisanKraft launched an electric self-propelled reaper with an E-inter-cultivator in 2026 and claims energy costs more than 90% lower than petrol. — [TractorJunction news](https://www.tractorjunction.com/machinery-news/kisankraft-launches-made-in-india-electric-farm-equipment/); [Autocar Pro](https://www.autocarpro.in/news/kisankraft-launches-electric-farm-equipment-for-small-farmers-133623)

**VST Tillers Tractors (VST Shakti)**
- vsttillers.com did not load (SSL certificate mismatch with Pantheon hosting, both www and non-www). Fetch failed. — attempted https://www.vsttillers.com/
- Live reaper category: https://www.vsttractors.com/in/product-category/power-reaper. Title "VST Power Reapers – Best Mini Reaper & Paddy Reaper in India", H1 "Power Reaper". — [VST power reaper category](https://www.vsttractors.com/in/product-category/power-reaper)
- Two models, both walk-behind and 5 HP: **5 PR** and **55 DLX Multi Crop** (1200 mm cut; soybean, Bengal gram, paddy, wheat, ragi). — [VST category](https://www.vsttractors.com/in/product-category/power-reaper); [55 DLX leaflet PDF](https://www.vsttractors.com/wp-content/uploads/2023/10/Multi-Crop-Reaper-Leaflet-Revised.pdf)
- 5PR spec sheet: vertical cutting, 1200 mm width, minimum cutting height 50 mm or more, crop laid on the right side, side-clutch turning, Honda GX200 engine. — [Reaper-5PR PDF](https://www.vsttractors.com/wp-content/uploads/2023/10/Reaper-5PR.pdf); [TractorJunction VST Honda GX200](https://www.tractorjunction.com/implement/vst-shakti/honda-gx200/)

**Kirloskar (KOEL / KMW farm mechanisation)**
- The reaper page kirloskaroilengines.com/products/farm-mechanization/reaper returned HTTP 404 on both www and non-www. The parent farm-mechanization page also returned 404. Fetch failed. — [URL attempted](https://kirloskaroilengines.com/products/farm-mechanization/reaper)
- A search-engine snippet of that page described the "Kirloskar Farm Mechanization power reaper" as harvesting and bundling crops in one operator-run machine (a reaper-binder) mounted on a tractor or power tiller. The page also claimed "100% separation of straw" with minimal grain loss. These are manufacturer claims, seen only in a snippet. — [Kirloskar reaper (snippet only)](https://kirloskaroilengines.com/products/farm-mechanization/reaper)
- KMW is KOEL's farm brand. Its documented range is mainly power tillers (Mega T 12, Mega T 15), rotavators and weeders. — [TractorJunction KMW](https://www.tractorjunction.com/implement/kmw-by-kirloskar/); [KOEL Mega T 15](https://kirloskaroilengines.com/products/farm-mechanization/mega-t-15)

**Greaves Cotton (Greaves Agri)**
- Product pages: **GPR 120** (5.0 HP petrol at 3600 rpm, 1200 mm cut, 3.1 L tank, cutting height 4 to 22 in, 1 forward and 1 reverse gear, walk-behind). Crops: rice, wheat, paddy, maize, jowar, ragi, reed. — [Greaves GPR 120](https://greavescotton.com/product/gpr120/)
- **GDR 120**: Greaves 5520 diesel engine, 5.0 HP, 1500 mm cut, 4.5 L tank. The page lists cutting height as "24 to 96 in.", which looks like a data error. — [Greaves GDR 120](https://greavescotton.com/product/gdr-120/)
- **SPR126** (3.9 HP GX160 per search snippet) has its own page. It was not fetched. — [Greaves SPR126](https://greavescotton.com/product/greaves-power-reaper-spr126)
- TractorJunction lists a Greaves GS MY4G 120 (4 HP) at Rs 1.31 to 1.61 lakh. A Greaves GS 14DL diesel reaper is cited at Rs 1.85 to 2.20 lakh. — [TractorJunction GS MY4G 120](https://tractorjunction.com/implement/greaves-cotton/gs-my4g-120); [TractorJunction reapers](https://www.tractorjunction.com/tractor-implements/reapers/?utm_id=tjnews014)

**Shrachi Agrimech**
- shrachiagri.com does not resolve (DNS ENOTFOUND). The official agri site, linked from the parent group site shrachi.com, is https://www.shrachiagrimech.com/. — [shrachi.com](https://www.shrachi.com/); [Shrachi Agrimech](https://www.shrachiagrimech.com/)
- Reaper page: https://www.shrachiagrimech.com/agriculture-equipment/power-reaper. Title "Top-notch Power Reaper at Best Price in India | Shrachi Agrimech". No H1 could be identified; the main headings are "SHRACHI REAPER SERIES" and "4R-P POWER REAPER". — [Shrachi power reaper](https://www.shrachiagrimech.com/agriculture-equipment/power-reaper)
- **4R-P Power Reaper (Smart Series)**: 170F-3/P petrol engine, 5.5 HP, 24 serrated knives, 120 kg, 0.7 acre/hr, 0.6 to 0.7 L/hr, 4 ft cut, minimum 2 in cutting height, claimed loss 0.01 to 0.02%. Crops: paddy, wheat, soybean, ragi. — [same](https://www.shrachiagrimech.com/agriculture-equipment/power-reaper)
- **SPR 1200 Paddy Reaper**: Honda GX120 engine, 135 kg, 4 ft cut. Crops: paddy, wheat, barley. The page contradicts itself: 5.5 HP in the header vs 2.5 HP in the overview, and 0.4 vs 0.5 acre/hr. — [same](https://www.shrachiagrimech.com/agriculture-equipment/power-reaper)
- The company says it has been "manufacturing power tillers, weeders and reapers" for more than two decades. — [shrachi.com](https://www.shrachi.com/)

### Inferences
- The standard spec in this segment is a single 4 ft (1200 mm) cutter bar on a 3.5 to 5.5 HP petrol engine. Only Greaves GDR 120 (1500 mm, diesel) goes wider. No competitor states a row count. Biro's "4 crop dividers / multi-row" framing would stand out if stated explicitly.
- Kirloskar is a weak direct competitor online for a walk-behind reaper, because its page is dead. Mahindra/Swaraj (reaper-binder, about Rs 2.2 to 2.6 lakh per TractorJunction) could replace it in a future pass.

### Gaps
- No reaper product page could be found on kisankraft.com, even though the category filter shows reaper and harvester labels.
- The Kirloskar reaper's current status (discontinued, or moved to a new URL) could not be confirmed.
- Greaves SPR126 page and VST 5PR individual product page were not fetched.

## 2. Website quality: what each site does well and what is missing

### Takeaway
None of the five shows a reaper price on the product page. None mentions SMAM or subsidy amounts on the reaper page. None shows farmer testimonials on the reaper page. Overall, VST is the most complete: Hindi and Marathi language options, brochure PDFs, finance, spares and service pages. Shrachi is the strongest on direct contact: WhatsApp, an embedded video, field-capacity and loss data, and a SRFMTTI test reference. Greaves product pages are thin.

### Cited Findings
**KisanKraft**
- Good: "Find a Dealer" locator, 14 regional offices, helpline +91 76760 65555. Footer links to an MRP list PDF and a compliance page. The homepage claims "BIS:ISI Approved" and "FMTTI Tested" and says products are subsidy-eligible. Has a blog and an e-store. — [kisankraft.com](https://www.kisankraft.com/)
- Good: the e-store shows discount price, MRP, % off, and Add/Buy Now buttons (shown for intercultivators). — [agri-machinery category](https://www.kisankraft.com/product-category/agri-machinery)
- Missing: reaper products are not visible or buyable in the store. No WhatsApp, no EMI, no language toggle seen, no testimonials. — [kisankraft.com](https://www.kisankraft.com/); [category](https://www.kisankraft.com/product-category/agri-machinery)

**VST**
- Good: language switcher with English, Hindi and Marathi. Downloadable brochure PDFs for both reapers. "Request Callback / Download Brochure" form capturing name, email, phone, state, city and message. Dealer locator. "Product Finance" page. "After Sales Support" and "Spare Parts" pages. "Awards & Certificates" page. — [VST category](https://www.vsttractors.com/in/product-category/power-reaper)
- Missing: no price, no WhatsApp, no subsidy info, no embedded video (only a YouTube link in the footer), no testimonials, no online buy. Rows and cutting width are not shown for the 5 PR on the category page. — [VST category](https://www.vsttractors.com/in/product-category/power-reaper)

**Greaves**
- Good: clean spec table, "Locate a Dealer" in the header, "Enquire Now" form, brochure behind a lead form, toll-free 1800 266 0670. Has SEO blog content on power reapers. — [GPR 120](https://greavescotton.com/product/gpr120/); [Greaves blog: power reapers](https://greavescotton.com/blogs/everything-you-need-to-know-about-power-reapers/); [Greaves blog: tillers and reapers](https://greavescotton.com/blogs/powertillers-and-reapers-essential-tools-for-modern-farming/)
- Missing: no price, video, WhatsApp, EMI, subsidy, Hindi, certifications or service/spares info on the product page. The WooCommerce-style review block shows "There are no reviews yet." The GDR 120 cutting height ("24 to 96 in.") looks wrong. — [GPR 120](https://greavescotton.com/product/gpr120/); [GDR 120](https://greavescotton.com/product/gdr-120/)

**Shrachi Agrimech**
- Good: WhatsApp link (wa.me/919163220000), named sales contacts with phone numbers, customer enquiry form (promises a reply within 48 working hours), dealer/service network page, "Product MRP" price-list page. Service Hub has downloads, service videos, a service request form, and promises genuine spares and doorstep service. Has a Testimonials link and Compliance Corner. — [Shrachi home](https://www.shrachiagrimech.com/); [dealers network](https://www.shrachiagrimech.com/dealers-network); [price list](https://www.shrachiagrimech.com/price-list)
- Good: the reaper page has an embedded YouTube video, field capacity, fuel use and harvest-loss figures, and cites an SRFMTTI test report (35 to 40 man-hours replaced per acre for SPR 1200). — [Shrachi power reaper](https://www.shrachiagrimech.com/agriculture-equipment/power-reaper)
- Missing: no price on the reaper page, no EMI or subsidy info, English only (no Hindi or Bengali, despite an East India focus), no H1, contradictory specs, no testimonials on the reaper page, no direct brochure PDF. — [Shrachi power reaper](https://www.shrachiagrimech.com/agriculture-equipment/power-reaper)

**Kirloskar**: could not be audited (404).

### Inferences
- Gaps Biro can claim: (1) a visible price or "starting from" price, (2) SMAM and Bihar state subsidy explained in rupees, (3) Hindi (and Bhojpuri/Maithili-friendly) copy, (4) WhatsApp plus click-to-call, (5) farmer video testimonials from Bihar, (6) a test report or certificate PDF, (7) an EMI calculator. No Group A competitor offers all of these together.
- Shrachi's sharpest feature is publishing harvest-loss, fuel-use and field-capacity numbers. Biro should publish the same metrics, with consistent numbers.

### Gaps
- Mobile performance (Core Web Vitals / PageSpeed) was not measured for any site.
- Whether Shrachi's "Testimonials" or VST's "Awards & Certificates" pages contain reaper-specific content was not checked.

## 3. SEO signals and marketplace / YouTube presence

### Takeaway
Searches for "reaper machine price" and "crop reaper" are dominated by aggregators: TractorJunction, TractorGyan, IndiaMART, TradeIndia, IndustryBuying and TractorForEveryone. No Group A brand's own reaper page appeared in the top results. Aggregators and marketplaces, not brand sites, are where these brands are actually found.

### Cited Findings
- Top results for "reaper machine price" included TradeIndia, TractorJunction, IndiaMART, TractorGyan, IndustryBuying, TractorForEveryone, Dial4Trade and RBD Machine. None of the five brand sites appeared. TractorJunction quotes Rs 60,000 to Rs 3.79 lakh for reapers. TractorForEveryone quotes about Rs 1.10 to 1.35 lakh for self-propelled models. — [TractorJunction reapers](https://www.tractorjunction.com/tractor-implements/reapers/?utm_id=tjnews014); [TractorForEveryone 2026 guide](https://www.tractorforeveryone.com/knowledge-center/best-reaper-machines-in-india-2026-price-list-top-models-buying-guide); [IndiaMART reaper binder](https://m.indiamart.com/impcat/reaper-binder.html)
- RBD Machine's reaper page mentions a 40 to 50% subsidy depending on state, so some aggregators and small brands use subsidy messaging. — [RBD power reaper](https://www.rbdmachine.com/power-reaper-6hprbd-prd6)
- Page titles: VST "VST Power Reapers – Best Mini Reaper & Paddy Reaper in India" (keyword-rich). Shrachi "Top-notch Power Reaper at Best Price in India | Shrachi Agrimech". Greaves "GPR 120 - Greaves" (model-only, weak). KisanKraft has no reaper page. — [VST](https://www.vsttractors.com/in/product-category/power-reaper); [Shrachi](https://www.shrachiagrimech.com/agriculture-equipment/power-reaper); [Greaves](https://greavescotton.com/product/gpr120/)
- KisanKraft reapers on marketplaces: IndiaMART listings around Rs 1.25 to 1.65 lakh; IndustryBuying up to Rs 2,47,799; a used 2021 unit at Rs 65,000. Prices vary widely. — [IndiaMART power reaper](https://m.indiamart.com/impcat/power-reaper.html); [IndustryBuying](https://www.industrybuying.com/kisankraft-FAM153805/); [TractorJunction used](https://www.tractorjunction.com/used-implement/kisan-kraft-reaper/1201p/3726/); [ShakeDeal](https://marketplace.shakedeal.com/kisankraft-kk-bc2-8647-1-9-hp-agricultural-reaper-dp1)
- The VST 5 PR (diesel listing) is sold on Bajaj Finserv's EMI marketplace. — [Bajaj Finserv](https://www.bajajfinserv.in/bmall/vst-5-pr-power-reaper-diesel-red/p/29185)
- YouTube: TractorKarvan has a Hindi full review of the VST Shakti 5PR (Honda 5 HP). Shrachi embeds its own 4R-P YouTube video. — [TractorKarvan video](https://tractorkarvan.com/videos/multi-crop-5hp-vst-shakti-power-reaper-complete-specifications); [Shrachi reaper page](https://www.shrachiagrimech.com/agriculture-equipment/power-reaper)
- Shrachi SPR 1200 is listed on TractorJunction at Rs 1.35 to 1.75 lakh, with HP figures that differ across sites (2.5, 2.7, 3). — [TractorJunction SPR 1200](https://tractorjunction.com/implement/shrachi/spr-1200-paddy); [TractorGyan SPR 1200](https://tractorgyan.com/tractor-implements/reaper/shrachi-spr-1200/35)
- Greaves-engined reapers are sold under other brands, e.g. VGT 5 HP at Rs 1,27,000 on BigHaat and Balwaan PR 900. — [BigHaat VGT](https://www.bighaat.com/products/vgt-power-reaper-graves-5hp); [Balwaan PR 900](https://balwaan.com/product/balwaan-power-reaper-pr-900)

### Inferences
- Realistic price band for a 4 ft walk-behind reaper: about Rs 1.1 to 1.75 lakh new. Biro should anchor its pricing against this.
- To rank, Biro needs both a well-optimised product page (keyword title, H1, Product + FAQ schema, Hindi version) and listings on TractorJunction, TractorGyan and IndiaMART, since those own the SERP.

### Gaps
- Meta descriptions and JSON-LD schema could not be verified for any site (raw HTML inspection was not possible).
- No CFMTTI Budni test report for any of these specific reaper models was located in this pass.
- The search tool is US-based, so actual Google.co.in rankings may differ.

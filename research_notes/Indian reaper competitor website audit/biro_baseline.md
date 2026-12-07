# Biro Power / Byjo: Baseline Audit of Website and Online Footprint (as of 28 Nov 2026)

Scope: this is the "us" baseline to compare against competitors. Repo paths are relative to `/Users/vishwjeet/Kynyx/Biro-Power`. Line numbers refer to the working tree on 28 Nov 2026, including the uncommitted reaper card (`git diff` shows +8 lines at src/BiroPowerSite.jsx:766-773). Web checks ran on 28 Nov 2026 with a curl client and the WebSearch/WebFetch tools. The repo was only read, never modified.

## Q1. What the new site contains and how the reaper is presented (from local code)

### Takeaway
The new site is a well-designed one-page corporate brochure. It does not work as a sales page for the reaper. The Byjo Harvester Reaper appears only as a photo card with a name and a "Now selling" tag (src/BiroPowerSite.jsx:766-773). It has no price, specs, video, brochure, Hindi text, lead form, WhatsApp link, dealer details, subsidy information or testimonials. The only ways to convert are a click-to-call phone number and mailto links.

### Cited Findings
**Structure (one React component, no router):**
- The entry point mounts a single component: src/main.jsx:7-9 renders `<App/>`, and src/App.jsx:3-4 returns `<BiroPowerSite/>`. The whole site is one 1,025-line file, src/BiroPowerSite.jsx, with CSS inlined in a `<style>` block at lines 28-612. package.json lists only react and react-dom as dependencies (no router, no helmet/SSR/prerender plugin). vite.config.js contains only the react plugin.
- Sections in page order:
  - Sticky nav with in-page anchors About/Products/Field/Reach/Contact (lines 615-634)
  - Hero "Machines built for the small farmer's field" (636-671)
  - Founder strip with CIN (672-678)
  - Stats bar: 2021 / 15+ employees / "Top 5 national agri-tech startups" (681-696)
  - About plus founders plus mission card (698-746)
  - Product catalog in 4 categories (748-875)
  - "In the Field" stock-photo gallery (877-904)
  - Reach section (906-960)
  - Contact (962-1004)
  - Footer (1006-1020)
- The README describes sections for "corporate/compliance record, leadership" and says details including "pricing" come from public listings (README.md). The CSS for `.spec-sheet`, `.leaders` and `.product-card .price` exists (lines 366-371, 428-470), but no JSX uses those classes. The leadership and spec-sheet sections, and the price display, were designed and then removed or never rendered.

**How the reaper is presented:**
- The reaper card (lines 766-773) contains a product photo `/images/byjo-harvester-reaper.webp`, the h4 "Byjo Harvester Reaper" and a flag "Now selling". There is no description, no "walk-behind" or "multi-row" wording in visible text (that wording appears only in the alt text, line 768), no crop list, no engine or battery type, no cutting width, no acres/hour figure, no price and no CTA button on the card.
- It sits in the "Agri-Tech Solutions" block next to "Byjo Smart Harvester" (lines 774-781, flag "Eco-friendly") and "Byjo E-Vehicle (GT Tricycle)" (782-789, "Prototype — Patent in progress"). The reaper therefore shares visual weight with a prototype and with 8 non-agri products (tricycles, shredder, baler and outdoor gym equipment, lines 793-873).
- The hero copy positions the company broadly as "harvesting equipment, assistive mobility products, and waste-management machinery" (line 642). The hero image is a Pexels stock photo of a large combine harvester (line 650), which is a different machine class from a walk-behind reaper. Its tag says "Byjo Series — In The Field" (line 651), which could mislead visitors.
- The gallery (888-899) and about photos (736-741) are all Pexels stock images. None shows Biro machines in real Bihar fields.

**Conversion elements present or absent:**
- Present: a click-to-call link `tel:+917942959837` in the nav (line 632) and in contact (line 972); mailto `biropowr@gmail.com` (lines 979, 1001); a registered address in text only (line 986), with no map embed and no link to a Google Maps or Business Profile.
- Absent (grep for whatsapp|wa.me|youtube|brochure|subsid|<form|testimon|₹ returned no matches in src/BiroPowerSite.jsx):
  - No price or ₹ amount
  - No spec table
  - No video
  - No brochure PDF
  - No lead or enquiry form (the only "form" is mailto)
  - No WhatsApp link
  - No dealer or distributor list
  - No subsidy or SMAM / Bihar Krishi Yantrikaran information
  - No testimonials or reviews
  - No FAQ
- Language: `<html lang="en">` (index.html:2). All copy is English. No Hindi content and no language toggle.
- The founder LinkedIn link is a placeholder: `href="https://www.linkedin.com/"` (line 993). It points to the LinkedIn homepage, not Rajnish Kumar's profile.
- The email is a Gmail address with an unusual spelling, "biropowr@gmail.com" (line 979), with no "e" in "power". Visitors may find that less trustworthy than an address on the company's own domain.
- The phone number +91 79429 59837 uses an 07942xxxxxx series, which is commonly an IndiaMART virtual/PNS number. This is an inference and needs checking with the client.

**SEO technical (index.html and build):**
- Title: "Biro Power Private Limited — Smart Harvesting for Bihar's Fields" (index.html:10). It does not contain "reaper", "Byjo" or any product keyword.
- Meta description (index.html:7-8): "Biro Power builds smart, eco-friendly harvesting machinery and assistive mobility equipment for small and marginal farmers, out of Patna, Bihar." It also lacks "reaper" and "Byjo".
- No Open Graph or Twitter tags, no canonical, no hreflang, no theme-color, and no structured data (JSON-LD Organization/Product/LocalBusiness) in index.html (all 16 lines) or in the built dist/index.html.
- No robots.txt or sitemap.xml in public/ or dist/ (`find` returned nothing; public/ holds only favicon.svg and images/).
- The SPA renders on the client side. The `<body>` holds only `<div id="root"></div>` (dist/index.html:14-16) plus a JS bundle. All headings, product names and copy exist only after JS runs. Google can render JS, but slowly and with a budget, and many crawlers (social previews, WhatsApp link previews, some AI crawlers) do not run JS. A shared link would therefore show no preview image.
- There are no per-product URLs, only hash anchors (#products and so on, lines 626-630). Nothing like "/byjo-harvester-reaper" can rank on its own, collect links or be shared.
- Heading structure: one h1 (line 641, "Machines built for the small farmer's field"), then h2/h3/h4. In total there are 21 h1-h4 elements. The reaper name is only an h4 (line 771). No heading contains "reaper".
- Alt text: every `<img>` has descriptive alt text (for example line 768, which describes the reaper in detail). This is a strength. One problem: the "Byjo Smart Harvester" image alt text says "processing drum ... under incubation of ICIIT Patna" (line 776), which does not match its heading.
- Performance: images use `loading="lazy"`, including the above-the-fold hero image (line 650). That is an LCP anti-pattern. Google Fonts load via CSS `@import` inside a runtime `<style>` block (line 29), which blocks rendering and loads late. Hero and gallery images are hot-linked from images.pexels.com (lines 650, 736, 741, 888-898), adding a third-party dependency. Product images are local .webp files (good).
- The footer says "© 2026" and "Developed by Kynyx Solution" (lines 1016-1017).

### Inferences
- Someone searching "Byjo reaper", "reaper machine Bihar" or "हार्वेस्टर रीपर" has little chance of landing here. Product keywords are missing from the title, meta and headings, there is no product URL, and there is no Hindi text.
- A farmer who does land here cannot learn the price, see the machine working, check subsidy eligibility or message on WhatsApp, which is how most rural Indian buyers prefer to enquire. The only path is a phone call.
- The "Top 5 national agri-tech startups" stat (line 692) and the "ranked among the top 5 startups nationally by the Startup Bihar initiative" claim (line 923) go further than the press source, which says Biro was "one of five startups selected" for the At Home reception (see Q3). The wording should be corrected so it holds up to scrutiny.

### Gaps
- The new site does not appear to be deployed. No live URL was found (see Q2), so no Lighthouse or Core Web Vitals measurement or Google index check was possible.
- Reaper specs and price are not in the repo, on IndiaMART or in the press coverage. The client must supply them.

## Q2. Online footprint today (domain, IndiaMART, GBP, YouTube, social, news, govt portals)

### Takeaway
Biro's footprint is thin and spread across several places. There is no live company website: biropower.in resolves to a Hostinger "Parked Domain" page. The strongest owned listing is an IndiaMART catalogue (GST-verified, 3.8 stars from 31 reviews). It lists tricycles, shredders, a baler and gym equipment, but no reaper or harvester. Brand searches return mostly company-registry aggregators, and "Byjo reaper" returns nothing about Biro.

### Cited Findings
- **Domain:** https://biropower.in and https://www.biropower.in return HTTP 200 with `<title>Parked Domain name on Hostinger DNS system</title>` (curl, 28 Nov 2026; DNS 88.222.243.102 / 91.108.106.157). https://www.biropower.com does not resolve. byjo.in does not resolve. byjo.com resolves to 64.190.63.222, which looks like a third-party parking IP. Who owns biropower.in is unverified.
- **IndiaMART:** https://www.indiamart.com/biropower/ has the page title "Electric Bicycle and Shredder Machine Manufacturer | Biro Power Private Limited, Patna" and the meta description "Electric Bicycle, Shredder Machine & Handicap Tricycles Manufacturer from Patna, Bihar". It also shows:
  - GST 10AAJCB5488M1ZC (verified icon), established 2021, Manufacturer, Limited company, 11-25 employees
  - Contact person "RAJNISH KUMAR (CEO)"
  - Rating 3.8 from 31 reviews (`"ratingValue":"3.8","ratingCount":"31"`)
  - No TrustSEAL mention
  - No website link
  - No reaper or harvester listed
- **IndiaMART products and prices** (from the page's embedded product JSON; a WebFetch summary said "no prices listed", but the raw HTML contains these productPrice values):
  - Handicapped Tricycle Battery ₹71,000
  - Hand Operated Tricycle ₹10,000
  - Handicapped Tricycle ₹8,900
  - Handicapped Motorized Tricycle ₹35,000
  - Plastic Shredder Machine ₹2 Lakh
  - Waste Plastic Baler Machine ₹2 Lakh
  - Dust Remover Machine ₹1.10 Lakh
  - Leg Press ₹67,000

  Also listed: Organic Shredder, Waist exerciser, Battery operated tricycle. Source: https://www.indiamart.com/biropower/
- **Registry aggregators** take the top brand results: https://www.registerkaro.in/company/biro-power-private-limited-U31900BR2021PTC049916, https://www.registrationwala.com/company/biro-power-private-limited/U31900BR2021PTC049916 and https://www.tofler.in/biro-power-private-limited/company/U31900BR2021PTC049916. They confirm incorporation on 6 Jan 2021, RoC-Patna, NIC 31900, directors Rajnish Kumar and Maya, authorised capital ₹16 L, paid-up capital ₹10.5K, and a "BYJO" device mark in Class 12, "Accepted & Advertised". The aggregators disagree on AGM and balance-sheet dates, so those are unreliable.
- **Searches:**
  - "Biro Power" Patna mostly returns registry pages plus unrelated Bihar state power utilities (WebSearch, 28 Nov 2026).
  - "Byjo harvester reaper Biro Power" returns no Biro or Byjo results at all, only generic reaper listings from TradeIndia, BigHaat, Kirloskar and others.
  - "Biro Power" indiamart does not surface the /biropower/ page in search results. It was found only by guessing the URL directly.
- **News/press:**
  - YourStory feature (June 2025): https://yourstory.com/2025/06/biro-power-smart-harvesters (HTTP 403 to the fetcher; facts here come from search snippets).
  - Patna Press article (31 Jul 2026): https://patnapress.com/bihar-biro-power-president-reception/
- **Social/YouTube/LinkedIn:** searches for Byjo/Biro Power with YouTube, Facebook, Instagram or LinkedIn returned no official channels. The Patna Press article has no website or social links.
- **Google Business Profile:** not verifiable with these tools. The site's address block (src/BiroPowerSite.jsx:986) does not link to one.
- **Govt subsidy portal:** a search surfaced the Bihar farm mechanisation manufacturer lists (https://farmech.bihar.gov.in/Citizen/Manu_ModelActList.aspx, https://farmech.bihar.gov.in/Citizen/Manu_List_WStatus.aspx), but no evidence that Biro or the Byjo reaper is on them. Those pages are ASP.NET lists that were not fetched or searched.

### Inferences
- Today a buyer googling the brand finds registry pages and an IndiaMART catalogue with no reaper on it. The reaper has effectively no searchable online presence.
- The IndiaMART title and meta description describe an "Electric Bicycle and Shredder" maker, which conflicts with the agri-tech harvester positioning. The cheapest quick win is to add the reaper to IndiaMART with price, photos and video.
- The parked biropower.in domain is probably the intended home for the new site (inference; confirm with the client). Deploying there with a domain-based email would remove the "Gmail plus parked domain" trust gap.

### Gaps
- GBP existence, YouTube or Instagram videos posted by dealers or farmers, and listing on the farmech.bihar.gov.in empanelment or subsidy portal (or on the SMAM/agrimachinery.nic.in portal) were not confirmed. These need manual checks in a browser or Google Maps.
- No Google Search Console or analytics data is available.

## Q3. Strengths Biro can use as trust signals

### Takeaway
Biro has unusually strong credibility material for a small reaper maker:
- A farmer's-son founder who is an IIM Kashipur alumnus
- Selection by the President's Secretariat as one of five startups at the 2026 Independence Day "At Home" reception
- Top 100 at IIT Ropar AWaDH and Top 50 in the Tata Social Enterprise Challenge
- Bihar Startup Cell backing
- Work with Bihar Agricultural University, Sabour
- A Bihta manufacturing facility
- A registered Byjo trademark and a design patent
- A GST-verified IndiaMART profile with 31 reviews

Several of these are missing from the new site or misstated on it.

### Cited Findings
- Founder Rajnish Kumar is an IIM Kashipur alumnus with 14 years of industry experience and the son of a farmer — https://patnapress.com/bihar-biro-power-president-reception/ ; https://yourstory.com/2025/06/biro-power-smart-harvesters (via search snippet). The site already uses the farmer's-son story and the IIM Kashipur detail (src/BiroPowerSite.jsx:674, 703, 710), but leaves out the 14 years of experience.
- Biro was one of five startups selected nationally for the President's Independence Day "At Home" reception on 15 Aug 2026. Co-founder Maya Ramsamujh Verma represented the company, and the invitation came via the Department of Posts — https://patnapress.com/bihar-biro-power-president-reception/ . The site mentions this (lines 715, 923) but frames it as a "top 5 startups nationally by the Startup Bihar initiative" ranking, a phrase the article does not use.
- Top 100 Innovative Startups by IIT Ropar's AWaDH programme, and Top 50 in the Tata Social Enterprise Challenge — https://patnapress.com/bihar-biro-power-president-reception/ . Neither appears on the site.
- Supported by the Bihar Startup Cell (mentorship, infrastructure, early-stage debt funding) — https://yourstory.com/2025/06/biro-power-smart-harvesters (snippet). Not on the site.
- Develops agri technologies with SABAGRIs and Bihar Agricultural University, Sabour, and manufactures at Sikandarpur, Bihta (Patna district) — https://patnapress.com/bihar-biro-power-president-reception/ . The site gives only the registered residential address (line 986). It shows no factory address or photos and does not mention BAU.
- Holds a granted design patent with two more under review, and a registered "Byjo" trademark. Products are battery-powered harvesters for smallholders, FPOs, cooperatives and rural entrepreneurs. Stated goals: 1 lakh harvesters and 1 million farmers by 2030, and expansion to Jharkhand, Odisha and Eastern UP — https://yourstory.com/2025/06/biro-power-smart-harvesters (snippets). The site has "1M farmers by 2030" (lines 728, 919) but leaves out the patent, the FPO/cooperative audience and the "battery-powered" angle.
- The "BYJO" trademark appears in Class 12, "Accepted & Advertised" — https://www.registrationwala.com/company/biro-power-private-limited/U31900BR2021PTC049916 (via search snippet).
- IndiaMART shows GST verification and a 3.8★ rating from 31 reviews — https://www.indiamart.com/biropower/ . These could be shown on the site as social proof.
- The ICIIT Patna incubation claim appears only in an image alt text on the site (src/BiroPowerSite.jsx:776). A web search found no public record of Biro or Byjo in the IIT Patna incubation centre's portfolio (search results only pointed to iciitp.com general pages). This is unverified.

### Inferences
- A dedicated "Recognition" strip with logos or links (President's At Home 2026, AWaDH IIT Ropar Top 100, Tata Social Enterprise Challenge Top 50, Startup Bihar, BAU Sabour, design patent, Byjo™) would be a real advantage. Most small reaper makers sell through IndiaMART and have nothing like it. Each claim should link to its source and avoid overstating.
- Real photos of the reaper in a Bihar paddy or wheat field, the Bihta workshop and the founder should replace the Pexels stock images to back up the "built in Bihar" story.

### Gaps
- The YourStory article could not be fetched in full (HTTP 403). Details such as whether the reaper is the battery-powered harvester, patent numbers, units sold and price come from search snippets and could not be checked fully.
- ICIIT Patna incubation and any SMAM or Bihar subsidy empanelment still need documents from the client.

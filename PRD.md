# PRD: Biro Power website v2, built to sell the Byjo Harvester Reaper

| | |
|---|---|
| **Owner** | Biro Power Pvt Ltd (product + marketing) |
| **Status** | Draft v2, 28 Nov 2026 |
| **Live site** | https://biro-power.vercel.app/ (React + Vite single-page app, this repo). Target domain: **biropower.in** (owned by Biro Power) |
| **Product** | Byjo Harvester Reaper: **lithium battery, 48V 100Ah** (≈4.8 kWh), **8 hr run time, 4 hr charging**, walk-behind, multi-row. Price: **on request** |
| **Based on** | [reports/Indian reaper competitor website audit.md](reports/Indian%20reaper%20competitor%20website%20audit.md) |

---

## 1. Why we are doing this

Biro now sells the **Byjo Harvester Reaper**, a **lithium battery-operated (48V 100Ah, 8 hr run time)** walk-behind multi-row crop reaper for small and marginal farmers. The current website is a corporate brochure. It does not sell the reaper:

- The reaper is a single photo card with no price, specs or button.
- The site is a client-side app. Crawlers and WhatsApp link previews see an empty page, and there is no reaper URL to rank.
- The title and meta description never mention "reaper" or "Byjo". There is no robots.txt, sitemap or schema.
- The site runs only on a `vercel.app` subdomain and uses a Gmail contact address, while Biro's own domain `biropower.in` shows a parked page.
- Leads arrive by phone and Gmail only. There is no place to track who enquired, who got a demo and who bought.
- The hero image is a stock photo of a combine harvester labelled "Byjo Series". The "Top 5 national agri-tech startups" stat overstates the source.

The competitor audit found that **no reaper brand in India brings together price, Hindi, subsidy info, a test report and farmer videos on one page**, and **no Bihar manufacturer competes online at all**. Search results for the main terms are held by aggregators (IndiaMART, TractorJunction, TractorGyan). The opening is in long-tail and Hindi searches with a Bihar angle.

**Positioning:** *"Byjo, Bihar ka apna battery reaper. 8 ghante ek charge mein, no petrol, no smoke. Tested, subsidy-ready, demo in your own field, service from Bihta."*

Being battery-operated changes the comparison. Most walk-behind reapers (VST, Greaves, Balwaan, Shrachi, RBD) run on 4–7 HP petrol or diesel engines. The only national electric rival found is **KisanKraft's E-Reaper (launched 2026)**, which has no product page or public price on kisankraft.com. Byjo can lead on:
- **A full working day on one charge:** 8 hours of run time, then 4 hours to recharge overnight, so no midday stop for fuel.
- **Running cost:** a full charge of a 48V 100Ah pack is about 4.8 kWh, roughly 5–6 units of electricity including charger losses. Publish a measured cost per acre from field demos; don't estimate it.
- **No fuel trips, quieter, no exhaust.** This matters for women farmers and for small plots near homes.
- **Lower maintenance:** no engine oil, spark plug or carburettor.

Battery questions buyers will ask, and that the product page must answer: acres per charge (in addition to the 8 hours), battery warranty and replacement cost, battery life in cycles or years, and whether it can be charged from a home socket, inverter or solar. Lithium chemistry, 8 hr run time and 4 hr charging are confirmed.

**Price is "on request".** The site will not show a price. Every price mention becomes a call to action ("Price jaanne ke liye WhatsApp karein" / "Get price on WhatsApp"), and each request is captured as a lead. This gives up the "price shown" advantage that Balwaan and RBD have, so the page must compensate with fast replies (target: within 2 working hours) and clear subsidy information.

## 2. Goals and success metrics

| Goal | Metric | Target (90 days after launch) |
|---|---|---|
| Reaper becomes findable | Indexed reaper pages in Google Search Console | All v2 pages indexed |
| | Ranking for "paddy reaper Bihar", "reaper machine Patna", "रीपर मशीन बिहार" | Top 10 on google.co.in |
| Generate leads | Reaper enquiries (form + WhatsApp + call clicks) | Baseline in month 1, then +50% |
| Build trust | Real photos/video, test report and approval status on the reaper page | 100% (no stock machine images) |
| No lead is lost | Leads in the admin dashboard with an owner and status | 100% of enquiries; first response within 2 working hours |
| | Lead → demo → sale funnel visible | Weekly conversion numbers available from the dashboard |
| Fast on rural mobile | Lighthouse mobile performance / SEO | ≥ 85 / ≥ 95 |

## 3. Users

1. **Small or marginal farmer in Bihar/UP (primary).** Hindi or Bhojpuri speaker on an Android phone with a patchy 4G connection. Wants to know: *how much will it cost, will I get the subsidy, when can I see a demo?*
2. **FPO / CHC (Custom Hiring Centre) manager.** Buys several units, needs a quote, GST invoice, subsidy paperwork and service terms.
3. **Dealer or distributor.** Wants margin, territory and the brochure.
4. **Agriculture officer, investor or press.** Checks credibility: registration, test report, recognitions.
5. **Biro admin team (internal).** Answers all leads and price requests. Uses the admin dashboard to answer leads, schedule demos, track sales and subsidy paperwork, and update prices, specs and content without a developer.

## 4. Scope

### In scope (website, this repo)

**P0: launch blockers**

1. **Real URLs + prerendered HTML.** Add routing and generate static HTML for each page at build time, so every page's content is in the HTML without JavaScript. Pages:
   - `/` home (English)
   - `/byjo-harvester-reaper` reaper product page (English)
   - `/hi` and `/hi/byjo-reaper` Hindi home and reaper page
   - `/contact`
2. **Reaper product page** with:
   - H1 containing "Byjo Harvester Reaper" + "paddy & wheat reaper"
   - Real photo gallery (start with `public/images/byjo-harvester-reaper.webp`) and a field demo video (YouTube embed, loaded lazily)
   - **One** spec table, so the numbers never contradict each other. Confirmed: lithium battery, 48V 100Ah (≈4.8 kWh), 8 hr run time, 4 hr charging time. To add when available: rows, cutting width, crops, field capacity (acres/hr), energy cost per acre, weight, machine and battery warranty, charger type. Motor power is not published (leave it out rather than show "NA")
   - A "Battery vs petrol reaper" block: 8 hr per charge, running cost per acre, maintenance items, noise/fumes, using measured figures only
   - Price: **"Price on request"** with a "Get price on WhatsApp" button and a "Get price" form. Add "subsidy available" text once approved
   - Calls to action: **WhatsApp**, **Call**, **Book a field demo** (form)
   - Trust strip: test report (once available), Bihar subsidy status, BAU Sabour work, President's At Home 2026, made in Bihta
   - FAQ (8–10 questions, which also feed FAQ schema)
   - Downloadable brochure PDF
3. **Lead form.** Fields: name, phone (required), district (dropdown of Bihar districts + "Other"), crop, acres, "I am a farmer / FPO / dealer". No login for the visitor. Each submission is saved as a lead in the **admin dashboard** (section 5), and the sales team gets an instant email/WhatsApp notification. WhatsApp and call clicks are logged as events too.
3a. **Admin dashboard v1** (see section 5): login, Overview, Leads, Lead detail, Demos.
4. **SEO basics on every page:**
   - unique `<title>` and meta description
   - canonical, `hreflang` (en/hi), Open Graph and Twitter card tags with the real reaper photo
   - `robots.txt` and `sitemap.xml`
   - JSON-LD: `Organization` + `LocalBusiness` (Bihta factory) site-wide, `Product` (name, brand, images, description, battery properties; no `offers` price, since price is on request) and `FAQPage` on the reaper page
5. **Content fixes on the existing site:**
   - Replace the stock combine-harvester hero with a real Byjo reaper photo
   - Change "Top 5 national agri-tech startups" to "One of 5 startups selected for the President's At Home 2026"
   - Fix the founder LinkedIn link, which currently points to linkedin.com
   - Remove the "ICIIT Patna incubation" claim from alt text unless it can be confirmed
   - Make the reaper the hero product. Move tricycles, shredder, baler and gym equipment into an "Other products" section lower on the page
6. **Sticky WhatsApp button** on mobile, on every page, with a pre-filled message: "Namaste, mujhe Byjo Reaper ke baare mein jaankari chahiye".
7. **Performance:**
   - Don't lazy-load the hero image
   - Self-host the fonts or load them with `<link rel="preconnect">` instead of `@import` inside the runtime style block
   - Serve images as WebP with `width`/`height` attributes

**P1: within 30 days of launch**

8. **Bihar subsidy guide** (`/hi/bihar-reaper-subsidy` + English version): who is eligible, the percentage (SMAM 40–50%), a step-by-step OFMAS application, documents needed, and links to farmech.bihar.gov.in.
9. **Reaper price guide** (`/reaper-machine-price`, en + hi): targets "reaper machine price" searches without publishing Byjo's price. It covers the market range for walk-behind reapers (with a "last updated" date), how subsidy cuts the cost (40–50% under SMAM), running cost of battery vs petrol, and a "Get Byjo price on WhatsApp" form.
10. **Testimonials section**: 5–10 farmer videos and quotes (Hindi/Bhojpuri/Maithili) with name, village and district, used only with the farmer's consent.
11. **Google Analytics 4 (or Plausible) + Search Console**, with events for WhatsApp click, call click, form submit and brochure download.
11a. **Admin dashboard v2** (section 5): Orders & subsidy, Content (specs/prices/FAQ/testimonials), Settings.

**P2: within 90 days**

12. Comparison page: "Byjo vs other walk-behind reapers" (factual, sourced, no disparaging claims).
13. District pages for dealers and service (Patna, Gaya, Muzaffarpur, Bhagalpur) as dealers sign up.
14. EMI or finance information once a partner is signed.
15. Badge reading "Approved under Bihar Krishi Yantrikaran Yojana" with the model ID and test report number.
16. **Admin dashboard v3** (section 5): Dealers, Service tickets, weekly report on WhatsApp/email.

### Out of scope for the website build (business tasks the site depends on)

These are owned by the Biro team, not developers, but they decide whether the site can succeed:

| # | Task | Owner | Deadline |
|---|---|---|---|
| B1 | **Confirm and apply in the Bihar farmech manufacturer registration window (reported as 1–30 Nov 2026)** | Founder | **30 Nov 2026** |
| B2 | Get a test report from RPCAU Pusa or CFMTTI Budni if none exists | Founder / engineering | Start within 30 days |
| B3 | Point `biropower.in` (owned by Biro, currently parked at Hostinger) to Vercel via DNS; create `sales@biropower.in` | Founder + dev | This week |
| B4 | Add the Byjo reaper to IndiaMART with photos, video and battery specs (IndiaMART allows "Price on request", but listings with a price usually rank better there, so consider a "starting from" figure); change the IndiaMART title to agri-machinery | Sales | This week |
| B5 | Set up a Google Business Profile for the Bihta factory | Sales | 2 weeks |
| B6 | Shoot field demo video and real photos (paddy + wheat) | Marketing | 2 weeks |
| B7 | List on TractorJunction, TractorGyan, Kisanshop, Moglix | Sales | 90 days |

E-commerce checkout and online payment are **not** in v2. Farmers in this segment buy after a demo, often through subsidy, so the site's job is to generate leads.

## 5. Admin dashboard

An internal tool for the Biro team at `biropower.in/admin`. It follows the **same design system and screen patterns as the Kynyx Ops Dashboard** (see `KynyxV2.0/specs/06-dashboard-screens.md`): top navigation bar, KPI tiles with a 7-day comparison, a "Needs attention" list with one primary action per row, filterable tables with status pills, and detail pages with tabs. Desktop-first, but Leads and Demos must work on a phone, because the sales team works in the field.

### Navigation

```
┌───────────────────────────────────────────────────────────────────────────┐
│ Biro Admin  [Overview] [Leads (7)] [Demos] [Orders] [Content] [Settings]  │  search ⌕   user ▾
└───────────────────────────────────────────────────────────────────────────┘
```

### 5.1 Overview `/admin` (v1)

**Purpose:** see in 10 seconds whether any enquiry is being missed and how sales are moving.

```
┌ New leads (7d) ┐┌ Demos booked (7d) ┐┌ Units sold (30d) ┐┌ Needs attention ┐
│ 46   +18%      ││ 12   +3           ││ 9                ││ 6                │
└────────────────┘└───────────────────┘└──────────────────┘└──────────────────┘

Needs attention (severity, then age)
 ● critical  Ramesh Yadav · Gaya · new lead not contacted · 5h        [Call now]
 ● warning   Kisan FPO Nalanda · quote requested · 1d                  [Send quote]
 ● warning   Demo at Bihta tomorrow 10:00 · no field staff assigned    [Assign]
 ● info      Sunita Devi · subsidy docs pending · 6d                   [Send reminder]

Leads by source (7d): Website form 21 · WhatsApp 15 · Call 6 · IndiaMART 4
Leads by district (map or bar): Patna 14 · Gaya 8 · Nalanda 6 · …
```

- Every tile shows its number and its change against the previous 7 days.
- Each attention row has exactly one primary action, which runs inline and shows a toast.
- Data refreshes every 60 s without a full reload.

### 5.2 Leads `/admin/leads` (v1)

| Column | Notes |
|---|---|
| Name | Name, plus village/district in muted text |
| Phone | Masked by default (`98xxxxxx21`). Click to reveal or call; revealing is logged |
| Type | Farmer · FPO/CHC · Dealer |
| Source | Website form · WhatsApp click · Call · IndiaMART · Walk-in (manual). A "Price request" tag marks leads that came from a "Get price" button |
| Status | Pill: New · Contacted · Demo booked · Demo done · Quote sent · Won · Lost |
| Crop / acres | e.g. "Paddy · 3 ac" |
| Owner | Assigned salesperson |
| Created | Relative time ("2 h ago"), absolute time on hover (IST) |
| Next follow-up | Date. Red if overdue |

- **Filters:** status, district, type, source, assigned to me, overdue follow-up.
- **Default sort:** New first, then oldest uncontacted.
- **Actions:** `+ Add lead` (for calls and walk-ins), bulk assign, export CSV (admin only).

### 5.3 Lead detail `/admin/leads/:id` (v1)

The header shows name, status pill, owner, and actions: `Call`, `WhatsApp`, `Book demo`, `Mark lost`.

Tabs:
- **Summary:** contact info, crop, acres, district, source page, UTM, subsidy category (General / SC-ST / Small-marginal / Woman).
- **Timeline:** every call, WhatsApp, note, status change and demo, newest first, with who did it.
- **Quote:** create a quote (model, quantity, price, GST, estimated subsidy, net price) and share a PDF on WhatsApp.
- **Subsidy (v2):** OFMAS application number, document checklist (Aadhaar, land record, bank passbook, caste certificate if any), and status (Applied · Lottery/selected · Permit issued · Purchased · Subsidy credited).

A lost lead needs a reason (Price, Bought competitor, No subsidy, Not reachable, Other).

### 5.4 Demos `/admin/demos` (v1)

A calendar view plus a list. Each demo has a lead, date/time, village/district, crop, field staff, and status (Scheduled · Done · Cancelled · No-show). After the demo, staff fill a short form on their phone: farmer feedback, acres cut, a photo, and the outcome (Interested · Not interested · Wants quote).

### 5.5 Orders `/admin/orders` (v2)

Order number, customer, model, units, price, payment mode (Cash · Subsidy · EMI · FPO), subsidy status, delivery date, serial number of machine and battery, and warranty start date. This also feeds the testimonial and service lists.

### 5.6 Content `/admin/content` (v2)

Lets the team edit the site without a developer:
- Reaper specs (one source used by the spec table, price guide and JSON-LD), plus a price display setting ("On request" now; a "starting from" price can be switched on later) and a "last updated" date
- FAQs (en/hi)
- Testimonials (video URL, quote, name, village, consent checkbox)
- Recognitions (title, year, source link)
- Product photos

`Publish` saves the content and triggers a Vercel deploy hook, so the static pages are rebuilt (about 1–2 min) and stay crawlable.

### 5.7 Dealers and Service (v3)

- **Dealers:** name, district, phone, status (Prospect · Active · Paused), units sold. Active dealers appear on the public district pages.
- **Service tickets:** machine serial, issue (Battery · Motor · Blade · Other), status, assigned technician, resolution time.

### 5.8 Settings `/admin/settings` (admin role)

- Team users: invite by email, roles (**Admin** = everything; **Sales** = leads, demos, quotes; **Field** = assigned demos only; **Content** = content only), deactivate.
- Notification rules: who gets the WhatsApp/email alert for new leads, by district.
- Lost reasons, districts and price defaults.

### UI rules (same as Kynyx)

- Every status pill uses colour **and** text. No status is shown by colour alone.
- Phone numbers are masked by default; viewing one in full writes to the audit log.
- Show all times in IST, with relative times and the absolute time on hover.
- Empty states say what will appear and how to make it happen, e.g. "No leads yet. Leads from the website form and WhatsApp button will appear here, or [add a lead]."
- Destructive actions (delete lead, mark lost, deactivate user) need a confirm step on the page itself.
- The admin area is `noindex` and never appears in the sitemap.

## 6. Technical approach

- **Keep React + Vite.** Add `react-router` and pre-render pages to static HTML at build time with `vite-react-ssg` (or an equivalent prerender plugin). Moving to Next.js or Astro is not needed for about 6–10 pages.
- **Split `src/BiroPowerSite.jsx`** (currently about 1,000 lines with inline CSS) into page and section components. Move the styles to a CSS file or module and keep the existing design tokens and fonts.
- **Content in data files.** Keep specs, prices, FAQs and testimonials in `src/content/*.json` (en/hi). The spec table, JSON-LD and price page then all read from one source, so numbers can't drift apart.
- **Hindi.** Write proper Devanagari copy, not machine translation, and have a native speaker check it. Set `lang="hi"` on Hindi pages. Use Noto Sans Devanagari or Hind for Hindi text.
- **Forms.** The form posts to a Vercel serverless function (`/api/leads`) that saves the lead in the database and sends an email/WhatsApp alert. Add a spam honeypot and rate limit. Don't require email.
- **Admin dashboard.** Lives in the same repo under `/admin`, rendered client-side (not prerendered) and protected by login. It reuses the Kynyx dashboard UI components and design tokens. Recommended backend: **Supabase** (Postgres + auth + file storage + row-level security for the roles), with Vercel functions for webhooks and the deploy hook. If the team prefers the exact Kynyx stack, the dashboard can instead be a separate Next.js app at `admin.biropower.in` on the same database.
- **Data model (v1):** `users`, `leads`, `lead_events` (timeline), `demos`, `quotes`, `audit_log`. v2 adds `orders`, `subsidy_applications` and `content_*` tables. v3 adds `dealers` and `service_tickets`.
- **Privacy.** Farmer phone numbers and Aadhaar-related documents are personal data. Keep them only in the database (never in analytics), restrict access by role, log every view of a full number, and let a farmer ask to be deleted.
- **Hosting.** Vercel, with a custom domain, an HTTPS redirect from `biro-power.vercel.app` to `biropower.in` (301), and the sitemap submitted in Search Console.

## 7. Acceptance criteria (P0)

- [ ] `curl https://biropower.in/byjo-harvester-reaper` returns HTML that contains the H1, spec table, "Price on request" CTA and JSON-LD (no JavaScript needed).
- [ ] Each page has a unique title and meta description, and the reaper page's title includes "Byjo Harvester Reaper" and "Battery".
- [ ] `robots.txt` and `sitemap.xml` load, and the sitemap lists every page in both languages.
- [ ] The Google Rich Results Test passes for FAQPage and Organization, and Product JSON-LD validates without errors. (Google's Product rich result needs a price, review or rating, so it shows up once reviews are added.)
- [ ] Sharing the reaper URL on WhatsApp shows the real reaper photo and title.
- [ ] No stock photo shows a machine as if it were a Byjo product, and the "Top 5" claim is corrected.
- [ ] The WhatsApp button, call button and demo form work on a 360px-wide Android screen. Form submissions reach the sales inbox within 1 minute.
- [ ] Lighthouse mobile: Performance ≥ 85, SEO ≥ 95, Accessibility ≥ 90.
- [ ] Hindi pages are reviewed by a native speaker, and `hreflang` pairs are correct.
- [ ] Battery specs (lithium, 48V 100Ah, 8 hr run time, 4 hr charging) appear in the spec table, Product JSON-LD and the Hindi page, all read from the same content file. Motor power is not shown.
- [ ] Every "Get price" click (WhatsApp or form) creates a lead tagged "Price request" in `/admin/leads`.
- [ ] **Admin:** a form submission appears as a "New" lead in `/admin/leads` within 10 seconds, and the assigned salesperson gets an alert.
- [ ] **Admin:** a Sales user can't see Settings or export; a Field user sees only their assigned demos.
- [ ] **Admin:** `/admin` returns `noindex` and requires login; full phone numbers are masked until revealed, and each reveal is in the audit log.
- [ ] **Admin:** the Overview tiles match the counts in the Leads and Demos tables.

## 8. Open questions (needed from Biro before build)

**Answered on 28 Nov 2026:**

| Question | Answer |
|---|---|
| Power source | Lithium battery, 48V 100Ah |
| Run time / charging | 8 hr / 4 hr |
| Motor power | Not published |
| Price | On request |
| Domain | biropower.in (owned by Biro) |
| Who answers leads | Biro admin team |
| Dashboard | Admin dashboard designed like the Kynyx dashboard |

**Still open:**

1. **Battery extras:** battery warranty and replacement cost, cycle life, acres per charge, charger rating, and whether a spare battery is sold.
2. **Other specs:** number of rows, cutting width, crops, field capacity, weight, machine warranty.
3. **Test report and subsidy:** is there an existing test report? Was the Bihar portal application submitted before 30 Nov?
4. **Admin team:** names, email logins and WhatsApp numbers for lead alerts, and the role each person needs (Admin, Sales, Field, Content).
5. **Price requests:** what does the admin team send when someone asks for the price (a fixed price, a quote PDF, a call)? This sets up the Quote tab in the dashboard.
6. **Dashboard stack:** same repo with Supabase (recommended), or a separate Next.js app like Kynyx?
7. **Claims:** which recognitions can be cited, with links (President's At Home, AWaDH, Tata Social Enterprise Challenge, BAU Sabour, ICIIT Patna)?
8. **"Byjo Smart Harvester" card:** is it the same product as the reaper (merge the cards) or a different machine?
9. **Other product lines:** keep tricycles, shredders and gym equipment on the main site, or move them to a separate page?

## 9. Milestones

| Week | Deliverable |
|---|---|
| 0 (now) | B1 subsidy registration; B3 point biropower.in to Vercel; B4 IndiaMART; P0 content fixes (item 5) on the current site |
| 1–2 | Routing + prerendering, component split, SEO basics, reaper page (English) with battery specs; database + auth set up |
| 3 | Hindi pages, lead form + WhatsApp "Get price" flow, real photos/video, remaining specs; admin v1 (Overview, Leads, Lead detail, Demos) |
| 4 | QA against the acceptance criteria, launch on `biropower.in`, Search Console + analytics, team onboarded to admin |
| 5–8 | P1: subsidy guide, price page, testimonials; admin v2 (Orders & subsidy, Content, Settings) |
| 9–12 | P2: comparison page, district pages, EMI, approval badge; admin v3 (Dealers, Service, weekly report) |

## 10. Risks

| Risk | Mitigation |
|---|---|
| The Bihar registration window is missed, so there's no subsidy for a year | Apply now. If missed, use the year to get the test report and videos ready, and say "Subsidy approval in process" honestly instead of claiming it. |
| "Price on request" loses buyers who compare prices (Balwaan and RBD show theirs) | Reply to price requests within 2 working hours, show subsidy info and running-cost savings up front, and track "Lost: Price" in the dashboard. Revisit a "starting from" price after 60 days. |
| Remaining specs not supplied | Launch with the confirmed battery specs and add rows, width and capacity as soon as they arrive. |
| Unverified claims (subsidy %, awards) damage trust or create legal risk | Every claim on the site links to its source. Subsidy rates are shown as "as per farmech.bihar.gov.in, [date]". |
| Aggregators keep the main search terms | Target long-tail Bihar/Hindi terms, and list on the aggregators with links back to Biro's site. |
| Buyers doubt battery life and run time in the field | Publish measured acres per charge from real Bihar demos, state the battery warranty clearly, and offer a spare-battery option. |
| The sales team doesn't use the dashboard and leads go back to WhatsApp chats | Keep v1 small (Leads + Demos), make it work on a phone, send alerts that link straight to the lead, and review the Overview in a weekly sales meeting. |
| Farmer personal data leaks | Role-based access, masked phone numbers, audit log, no personal data in analytics, and regular access reviews. |

# Biro Power Private Limited — Website

A React + Vite site for Biro Power Private Limited, an agri-tech manufacturer
based in Patna, Bihar. Built as a single-page site covering the company
profile, product catalog, corporate/compliance record, leadership, and
contact details.

## Project structure

```
biro-power-site/
├── index.html              # HTML entry point (title, meta tags)
├── package.json            # dependencies & scripts
├── vite.config.js          # Vite + React plugin config
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx             # React entry point, mounts <App />
    ├── App.jsx               # renders <BiroPowerSite />
    ├── BiroPowerSite.jsx     # the entire site (markup + styles)
    └── index.css             # minimal global reset
```

All of the site's design — fonts, colors, layout — lives inside
`BiroPowerSite.jsx` in a `<style>` block, so the component is fully
self-contained. `index.css` only resets default browser margins.

## Getting started

Requires [Node.js](https://nodejs.org) (LTS version recommended).

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually `http://localhost:5173`).

## Other commands

```bash
npm run build      # production build, output in dist/
npm run preview    # preview the production build locally
npm run lint        # run oxlint
```

## Notes

- Fonts (Big Shoulders Display, IBM Plex Sans, IBM Plex Mono) load from
  Google Fonts via `@import` inside `BiroPowerSite.jsx`, so an internet
  connection is needed on first load for them to render correctly.
- All company details (pricing, corporate filings, leadership) are sourced
  from public listings as of August 2026 — verify anything customer-facing
  directly with the company before relying on it.

## Admin dashboard (`/admin`)

Leads, field demos and orders for the Biro team, built the same way as the other Kynyx admins
(separate `/admin` app + Express API under `/api`, Supabase Postgres).

- **Local:** `npm run dev`, then open http://localhost:5173/admin. The API runs inside the dev server.
  Credentials are in `server/.env` (git-ignored; copy `server/.env.example`). With `DATABASE_URL`
  empty, a local PGlite database is created in `server/.data` (delete that folder to start fresh).
- **Production (Vercel → Settings → Environment Variables):**
  - `DATABASE_URL`: Supabase → Project settings → Database → Connection string → **Transaction pooler** (port 6543)
  - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` (32+ random characters)
  The tables are created automatically on first request (`server/db/schema.sql`); in Supabase, turn on
  Row Level Security for each table (no policies) so the public anon key can read nothing.
- The website contact form posts every enquiry to `POST /api/leads`, so it appears in the dashboard as a New lead.

### Editing the website (Admin → Website)

- **Pages (block builder):** every page is an ordered list of blocks (`layouts` in the content). In Admin →
  Website → Page content each page shows its blocks: drag to reorder, hide/show, duplicate, remove, add from the
  block library, and expand a block to edit it.
  - *Designed sections* (`BUILTIN_BLOCKS` in `src/content/blocks.js`, components in `src/blocks/builtins.jsx`) are the
    site's custom sections (animated hero, day scene, …). Their words live in the content model and are edited with
    the forms in `src/admin/contentSchema.js`. Each can appear once per page.
  - *Content blocks* (`src/blocks/generic.jsx`, admin fields in `src/admin/blockTypes.js`): page heading, text,
    image + text, cards, numbers, Q&A, YouTube, gallery, call-to-action band, custom HTML, space. They keep their own data.
  - Defaults live in `src/content/defaults.js` and `DEFAULT_LAYOUTS`; only edits are saved (in the `settings` table)
    and merged over the defaults. "Reset layout" restores a page's original blocks.
- **Custom pages:** new pages built with the same block builder (stored in `pages.blocks`), draft/publish, optional
  menu link, SEO fields. Served at `/your-address`; the site's own addresses are reserved (`RESERVED_SLUGS`).
  Pages saved before the builder are converted to a heading + text block when opened.
- **Blog:** posts with cover, summary, tags, author, scheduled publishing, per-post SEO; `/blog` (tag filter) and
  `/blog/your-post` (share buttons, related posts, BlogPosting structured data). Both are in the sitemap.
- **Editors:** formatted-text fields use Tiptap (`src/admin/RichEditor.jsx`): headings, formatting, links, alignment,
  lists, quotes, tables, images (library, drag-and-drop or paste, with alt text) and YouTube embeds, plus an **HTML**
  button to edit the source. Image fields accept a dropped file and upload it; list fields reorder by dragging
  (dnd-kit). HTML is sanitised with DOMPurify on the website (`src/components/RichContent.jsx`): scripts and event
  handlers are removed; only YouTube, Google Maps and Google Forms iframes are allowed.
- **Drafts and "Publish changes":** nothing an admin edits goes live straight away. Page content, SEO, custom pages
  and blog posts are saved as drafts (`settings.site_content_draft`, and a `draft` column on `pages`/`posts`).
  Admin → Publish changes lists every pending change (each can be discarded), opens a preview of the website with
  the drafts (`/?preview=1`, only for a signed-in admin; never cached) and publishes everything at once. Each
  publish first saves a snapshot of the live site in `publish_history` (last 10 kept), so it can be undone.
  Server code: `server/src/routes/publish.js`, `server/src/drafts.js`; website side: `src/lib/preview.js`.
- **Media:** image uploads, resized to 1600px WebP in the browser and stored in the `media` table, served from `/api/media/:id`.
- **SEO:** per-page title, description, share image and noindex; site address, Search Console verification,
  Google Analytics 4 ID; a health score. Also automatic: `/sitemap.xml`, `/robots.txt`, JSON-LD
  (Organization/LocalBusiness, Product, FAQPage, BreadcrumbList).
- **How pages reach crawlers:** the production build renames `index.html` to `app.html`. `vercel.json` sends every
  page to `/api/render`, which puts that page's title, description, canonical, Open Graph tags, Search Console tag,
  JSON-LD and the saved content into `app.html`, and returns 404 for unknown paths. Responses are cached at the
  edge for 60 seconds. (`vite preview` does not use this; test production behaviour on a Vercel preview.)

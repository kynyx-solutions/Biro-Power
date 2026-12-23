import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Router } from 'express';
import { query, httpError, UUID_RE } from '../config/db.js';
import { getContent, getDraft, getOverrides } from '../content.js';
import { publicCache } from '../drafts.js';
import { PAGES } from '../../../src/content/defaults.js';
import { structuredData } from '../../../src/content/structuredData.js';
import { blocksText } from '../../../src/content/blocks.js';
import { findForRender, publishedPages, publishedPosts, textOf } from './cms.js';

const router = Router();

/* ── Content for the website (saved edits only; the site has the defaults built in) ── */
router.get('/site', async (req, res) => {
  let data = { content: {}, updatedAt: null };
  try {
    data = await getOverrides();
    // Admin preview: the content as it will be after "Publish changes".
    if (req.preview) {
      const { draft } = await getDraft();
      if (draft) data = { content: draft, updatedAt: data.updatedAt, preview: true };
    }
  } catch { /* database unavailable: site uses defaults */ }
  const pages = await publishedPages({ preview: req.preview });
  data.navPages = pages.filter((p) => p.show_in_nav).map((p) => ({ slug: p.slug, label: p.nav_label || p.title }));
  publicCache(req, res);
  res.json({ success: true, data });
});

/* ── Uploaded images ── */
router.get('/media/:id', async (req, res) => {
  if (!UUID_RE.test(req.params.id)) throw httpError(404, 'Not found.');
  const { rows } = await query('select type, data from media where id = $1', [req.params.id]);
  if (!rows[0]) throw httpError(404, 'Not found.');
  res.setHeader('Content-Type', rows[0].type);
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.send(Buffer.from(rows[0].data));
});

/* ── sitemap.xml and robots.txt (vercel.json sends /sitemap.xml and /robots.txt here) ── */
const siteBase = (c) => String(c.seo.global.siteUrl || '').replace(/\/+$/, '');

router.get('/seo/sitemap.xml', async (req, res) => {
  const { c, updatedAt } = await getContent();
  const base = siteBase(c);
  const lastmod = (updatedAt ? new Date(updatedAt) : new Date()).toISOString().slice(0, 10);
  const day = (d) => new Date(d).toISOString().slice(0, 10);
  const [pages, posts] = await Promise.all([publishedPages(), publishedPosts()]);
  const urls = [
    ...PAGES.filter((p) => !c.seo.pages[p.key]?.noindex)
      .map((p) => `  <url><loc>${base}${p.path}</loc><lastmod>${lastmod}</lastmod><priority>${p.key === 'home' ? '1.0' : '0.8'}</priority></url>`),
    ...pages.filter((p) => !p.noindex).map((p) => `  <url><loc>${base}/${p.slug}</loc><lastmod>${day(p.updated_at)}</lastmod><priority>0.7</priority></url>`),
    ...posts.filter((p) => !p.noindex).map((p) => `  <url><loc>${base}/blog/${p.slug}</loc><lastmod>${day(p.updated_at)}</lastmod><priority>0.6</priority></url>`),
  ].join('\n');
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
});

router.get('/seo/robots.txt', async (req, res) => {
  const { c } = await getContent();
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600');
  res.send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${siteBase(c)}/sitemap.xml\n`);
});

/* ── Page HTML with the right <head> for crawlers and link previews ──
 * vercel.json sends every page path here. The built app shell (app.html) is loaded once per instance,
 * and the title, description, canonical, Open Graph, robots, Search Console tag, JSON-LD and the saved
 * content are put into it. */
let shell = null;
const here = path.dirname(fileURLToPath(import.meta.url));
const isShell = (html) => typeof html === 'string' && html.includes('<div id="root"') && html.includes('</head>');

async function loadShell(req, base) {
  // On Vercel: the built file is bundled with the function (vercel.json includeFiles).
  if (process.env.VERCEL) {
    for (const file of [path.resolve(process.cwd(), 'dist/app.html'), path.resolve(here, '../../../dist/app.html')]) {
      try {
        const html = readFileSync(file, 'utf8');
        if (isShell(html)) return html;
      } catch { /* try the next one */ }
    }
  }
  // Otherwise fetch it. Never follow redirects: a protected deployment URL answers with a login page.
  const host = req.header('x-forwarded-host') || req.header('host');
  const origins = [...new Set([base, `${req.protocol}://${host}`].filter(Boolean))];
  for (const origin of origins) {
    for (const file of ['/app.html', '/index.html']) {
      const r = await fetch(`${origin}${file}`, { redirect: 'manual' }).catch(() => null);
      if (!r?.ok) continue;
      const html = await r.text();
      if (isShell(html)) return html;
    }
  }
  return null;
}
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (base, p) => (/^https?:\/\//.test(p || '') ? p : `${base}${p || '/'}`);

router.get('/render', async (req, res) => {
  const host = req.header('x-forwarded-host') || req.header('host');
  const proto = req.protocol; // honours x-forwarded-proto behind Vercel (trust proxy)
  // Read from the URL itself: on Vercel, req.query is the visitor's original query string (see api/index.js).
  const pagePath = String(new URL(req.originalUrl || req.url, 'http://local').searchParams.get('path') || '/').split('?')[0] || '/';

  const { c, overrides } = await getContent();
  if (!shell) {
    shell = await loadShell(req, siteBase(c));
    if (!shell) throw httpError(502, 'App shell not found.');
  }

  const page = PAGES.find((p) => p.path === pagePath.replace(/\/+$/, '') || (p.path === '/' && pagePath === '/'));
  const dyn = page ? null : await findForRender(pagePath);
  const g = c.seo.global;
  const base = siteBase(c) || `${proto}://${host}`;
  let title, description, noindex, url, image, ld;
  if (dyn) {
    const it = dyn.item;
    const itemPath = dyn.kind === 'post' ? `/blog/${it.slug}` : `/${it.slug}`;
    title = it.seo_title || `${it.title} | ${g.siteName}`;
    description = it.seo_description || it.excerpt || (textOf(it.content_html) || blocksText(it.blocks || [])).slice(0, 155);
    noindex = it.noindex;
    url = abs(base, itemPath);
    image = abs(base, it.og_image || it.cover_image || g.defaultOgImage);
    const graph = structuredData(c, null);
    if (dyn.kind === 'post') {
      graph['@graph'].push({
        '@type': 'BlogPosting',
        headline: it.title,
        description,
        image,
        datePublished: it.published_at,
        dateModified: it.updated_at,
        author: it.author ? { '@type': 'Person', name: it.author } : { '@id': `${base}/#organization` },
        publisher: { '@id': `${base}/#organization` },
        mainEntityOfPage: url,
        keywords: (it.tags || []).join(', '),
      });
    }
    graph['@graph'].push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/` },
        ...(dyn.kind === 'post' ? [{ '@type': 'ListItem', position: 2, name: 'Blog', item: `${base}/blog` }] : []),
        { '@type': 'ListItem', position: dyn.kind === 'post' ? 3 : 2, name: it.title, item: url },
      ],
    });
    ld = JSON.stringify(graph).replace(/</g, '\\u003c');
  } else {
    const s = (page && c.seo.pages[page.key]) || {};
    title = page ? s.title || g.siteName : `Page not found | ${g.siteName}`;
    description = page ? s.description || '' : 'This page does not exist.';
    noindex = !page || s.noindex;
    url = abs(base, page?.path || pagePath);
    image = abs(base, s.ogImage || g.defaultOgImage);
    ld = JSON.stringify(structuredData(c, page?.key)).replace(/</g, '\\u003c');
  }
  const found = Boolean(page || dyn);
  const content = JSON.stringify(overrides || {}).replace(/</g, '\\u003c');

  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta name="robots" content="${noindex ? 'noindex, nofollow' : 'index, follow'}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(g.siteName)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    g.gscVerification ? `<meta name="google-site-verification" content="${esc(g.gscVerification)}" />` : '',
    `<script type="application/ld+json" id="ld-json">${ld}</script>`,
    `<script>window.__SITE_CONTENT__=${content}</script>`,
  ].filter(Boolean).join('\n    ');

  const html = shell
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="description"[\s\S]*?\/>/i, '')
    .replace(/<meta\s+property="og:image"[\s\S]*?\/>/i, '')
    .replace('</head>', `    ${head}\n  </head>`);

  res.status(found ? 200 : 404);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=600');
  res.send(html);
});

export default router;

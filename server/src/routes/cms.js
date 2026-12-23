import { Router } from 'express';
import { query, toApi, httpError, UUID_RE } from '../config/db.js';
import { RESERVED_SLUGS } from '../../../src/content/defaults.js';
import { BUILTIN_BLOCKS, GENERIC_TYPES } from '../../../src/content/blocks.js';
import { clip } from '../constants.js';
import { adminView, applyDraft, dbValue, diffFromLive, publicCache, publicRow } from '../drafts.js';

/*
 * Custom pages and blog posts.
 * Public: published items only (with ?preview=1 and an admin token, as they will look after publishing).
 * Admin (mounted behind requireAdmin): edits are saved as drafts (row.draft) and go live with
 * "Publish changes" (routes/publish.js).
 * Rich text is stored as HTML from the Tiptap editor and sanitised in the browser (DOMPurify) when shown.
 */

export const publicCms = Router();
export const adminCms = Router();

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const textOf = (html) => String(html || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const readingMinutes = (html) => Math.max(1, Math.round(textOf(html).split(' ').filter(Boolean).length / 200));

function slugify(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const listCols = 'id, slug, title, excerpt, cover_image, status, published_at, created_at, updated_at';

/* ── Shared field handling ─────────────────────────────────── */

function common(b, { partial }) {
  const out = {};
  if (!partial || 'title' in b) {
    const title = clip(b.title, 160);
    if (title.length < 2) throw httpError(400, 'Please add a title.');
    out.title = title;
  }
  if (!partial || 'slug' in b) {
    const slug = slugify(b.slug || b.title);
    if (!SLUG_RE.test(slug)) throw httpError(400, 'The web address can only use letters, numbers and dashes.');
    out.slug = slug;
  }
  if ('excerpt' in b) out.excerpt = clip(b.excerpt, 400);
  if ('contentHtml' in b) {
    const html = String(b.contentHtml || '');
    if (html.length > 400_000) throw httpError(413, 'This content is too long to save.');
    out.content_html = html;
  }
  if ('coverImage' in b) out.cover_image = clip(b.coverImage, 500);
  if ('seoTitle' in b) out.seo_title = clip(b.seoTitle, 160);
  if ('seoDescription' in b) out.seo_description = clip(b.seoDescription, 320);
  if ('ogImage' in b) out.og_image = clip(b.ogImage, 500);
  if ('noindex' in b) out.noindex = Boolean(b.noindex);
  if ('status' in b) {
    if (!['draft', 'published'].includes(b.status)) throw httpError(400, 'Unknown status.');
    out.status = b.status;
  }
  if ('publishedAt' in b) {
    const d = b.publishedAt ? new Date(b.publishedAt) : null;
    if (d && Number.isNaN(d.getTime())) throw httpError(400, 'Invalid publish date.');
    out.published_at = d ? d.toISOString() : null;
  }
  return out;
}

const mapDup = (err) => (err?.code === '23505' || /duplicate key|unique/i.test(err?.message || '') ? httpError(409, 'Another item already uses this web address. Choose a different one.') : err);

const idOf = (req) => {
  if (!UUID_RE.test(req.params.id)) throw httpError(404, 'Not found.');
  return req.params.id;
};

/* ── Field validation ──────────────────────────────────────── */

const BLOCK_TYPES = new Set([...Object.keys(BUILTIN_BLOCKS), ...GENERIC_TYPES]);
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** A page's blocks: [{ id, type, hidden?, data? }]. HTML inside is sanitised when shown. */
export function cleanBlocks(list) {
  if (!Array.isArray(list)) throw httpError(400, 'Blocks must be a list.');
  if (list.length > 80) throw httpError(400, 'A page can have at most 80 blocks.');
  const out = list.map((b, i) => {
    if (!isObj(b) || !BLOCK_TYPES.has(b.type)) throw httpError(400, `Block ${i + 1} has an unknown type.`);
    const block = { id: clip(b.id || `${b.type}-${i}`, 60), type: b.type };
    if (b.hidden) block.hidden = true;
    if (isObj(b.data)) block.data = b.data;
    return block;
  });
  if (JSON.stringify(out).length > 400_000) throw httpError(413, 'This page is too long to save.');
  return out;
}

function pageFields(b, opts) {
  const f = common(b, opts);
  if (f.slug && RESERVED_SLUGS.includes(f.slug)) throw httpError(400, `"${f.slug}" is already used by the website. Choose a different address.`);
  if ('showInNav' in b) f.show_in_nav = Boolean(b.showInNav);
  if ('navLabel' in b) f.nav_label = clip(b.navLabel, 40);
  if ('navOrder' in b) f.nav_order = Math.max(0, Math.min(99, Number(b.navOrder) || 0));
  if ('showCta' in b) f.show_cta = Boolean(b.showCta);
  if ('blocks' in b) f.blocks = cleanBlocks(b.blocks);
  return f;
}

function postFields(b, opts) {
  const f = common(b, opts);
  if ('author' in b) f.author = clip(b.author, 80);
  if ('tags' in b) f.tags = (Array.isArray(b.tags) ? b.tags : []).map((t) => clip(t, 40)).filter(Boolean).slice(0, 8);
  if ('content_html' in f) f.reading_minutes = readingMinutes(f.content_html);
  return f;
}

/* ── Admin: create / edit / delete as drafts ───────────────── */

const NO_ID = '00000000-0000-0000-0000-000000000000';

async function assertSlugFree(table, slug, exceptId = NO_ID) {
  if (!slug) return;
  const { rows } = await query(`select title from ${table} where id <> $2 and (slug = $1 or draft->>'slug' = $1) limit 1`, [slug, exceptId]);
  if (rows[0]) throw httpError(409, `"${rows[0].title}" already uses this web address. Choose a different one.`);
}

async function setDraft(table, id, draft) {
  const { rows } = await query(`update ${table} set draft = $2, updated_at = now() where id = $1 returning *`, [id, draft ? JSON.stringify(draft) : null]);
  return rows[0];
}

const LIST_COLS = {
  pages: `${listCols}, show_in_nav, nav_label, nav_order, draft`,
  posts: `${listCols}, author, tags, reading_minutes, draft`,
};
const ORDER = { pages: 'nav_order asc, updated_at desc', posts: 'coalesce(published_at, created_at) desc' };

function adminCrud(table, fieldsOf, label) {
  const strip = (v) => { const { content_html: _h, blocks: _b, ...rest } = v; return rest; };

  adminCms.get(`/${table}`, async (req, res) => {
    const { rows } = await query(`select ${LIST_COLS[table]} from ${table} order by ${ORDER[table]}`);
    res.json({ success: true, data: rows.map((r) => toApi(strip(adminView(r)))) });
  });

  adminCms.get(`/${table}/:id`, async (req, res) => {
    const { rows } = await query(`select * from ${table} where id = $1`, [idOf(req)]);
    if (!rows[0]) throw httpError(404, `${label} not found.`);
    res.json({ success: true, data: toApi(adminView(rows[0])) });
  });

  // New items are stored hidden; what the admin chose (e.g. status "published") waits in the draft.
  adminCms.post(`/${table}`, async (req, res) => {
    const f = fieldsOf(req.body || {}, { partial: false });
    await assertSlugFree(table, f.slug);
    const wanted = { status: 'published', ...f };
    const live = { ...f, status: 'draft', published_at: null };
    const cols = Object.keys(live);
    let row;
    try {
      ({ rows: [row] } = await query(
        `insert into ${table} (${cols.join(', ')}) values (${cols.map((_, i) => `$${i + 1}`).join(', ')}) returning *`,
        cols.map((k) => dbValue(k, live[k]))
      ));
    } catch (err) {
      throw mapDup(err);
    }
    row = await setDraft(table, row.id, diffFromLive(row, wanted));
    res.status(201).json({ success: true, data: toApi(adminView(row)) });
  });

  adminCms.patch(`/${table}/:id`, async (req, res) => {
    const id = idOf(req);
    const cur = (await query(`select * from ${table} where id = $1`, [id])).rows[0];
    if (!cur) throw httpError(404, `${label} not found.`);
    const f = fieldsOf(req.body || {}, { partial: true });
    if (f.slug) await assertSlugFree(table, f.slug, id);
    const base = cur.draft && !cur.draft._delete ? cur.draft : {};
    const row = await setDraft(table, id, diffFromLive(cur, { ...base, ...f }));
    res.json({ success: true, data: toApi(adminView(row)) });
  });

  // Items not on the website are deleted at once; live ones are removed when changes are published.
  adminCms.delete(`/${table}/:id`, async (req, res) => {
    const id = idOf(req);
    const cur = (await query(`select status from ${table} where id = $1`, [id])).rows[0];
    if (!cur) throw httpError(404, `${label} not found.`);
    if (cur.status !== 'published') {
      await query(`delete from ${table} where id = $1`, [id]);
      return res.json({ success: true, deleted: true });
    }
    await setDraft(table, id, { _delete: true });
    res.json({ success: true, deleted: false });
  });
}

adminCrud('pages', pageFields, 'Page');
adminCrud('posts', postFields, 'Post');

/* ── Public ────────────────────────────────────────────────── */

const PUBLISHED = `status = 'published' and (published_at is null or published_at <= now())`;
const isPublished = (r) => r.status === 'published' && (!r.published_at || new Date(r.published_at) <= new Date());
const byDate = (a, b) => new Date(b.published_at || 0) - new Date(a.published_at || 0);

/** Every row as the website will show it after publishing (for previews). */
async function previewRows(table) {
  const { rows } = await query(`select * from ${table}`);
  return rows.map(applyDraft).filter(Boolean);
}

const listView = (r) => {
  const { content_html: _h, blocks: _b, draft: _d, ...rest } = r;
  return toApi(rest);
};

publicCms.get('/pages/:slug', async (req, res) => {
  const slug = String(req.params.slug);
  const row = req.preview
    ? (await previewRows('pages')).find((p) => p.slug === slug && p.status === 'published')
    : (await query(`select * from pages where slug = $1 and status = 'published'`, [slug])).rows[0];
  if (!row) throw httpError(404, 'Page not found.');
  publicCache(req, res);
  res.json({ success: true, data: toApi(publicRow(row)) });
});

publicCms.get('/posts', async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = 9;
  const tag = clip(req.query.tag, 40);
  publicCache(req, res);

  if (req.preview) {
    const all = (await previewRows('posts')).filter(isPublished).sort(byDate);
    const hits = tag ? all.filter((p) => (p.tags || []).includes(tag)) : all;
    const counts = {};
    all.forEach((p) => (p.tags || []).forEach((t) => { counts[t] = (counts[t] || 0) + 1; }));
    const tags = Object.entries(counts).map(([t, n]) => ({ tag: t, n })).sort((a, b) => b.n - a.n || a.tag.localeCompare(b.tag)).slice(0, 20);
    return res.json({ success: true, data: hits.slice((page - 1) * limit, page * limit).map(listView), total: hits.length, page, limit, tags });
  }

  const where = tag ? `${PUBLISHED} and $1 = any(tags)` : PUBLISHED;
  const params = tag ? [tag] : [];
  const [rows, count, tags] = await Promise.all([
    query(`select ${listCols}, author, tags, reading_minutes from posts where ${where} order by published_at desc nulls last limit ${limit} offset ${(page - 1) * limit}`, params),
    query(`select count(*)::int as n from posts where ${where}`, params),
    query(`select t as tag, count(*)::int as n from posts, unnest(tags) t where ${PUBLISHED} group by t order by n desc, t limit 20`),
  ]);
  res.json({ success: true, data: rows.rows.map(toApi), total: count.rows[0].n, page, limit, tags: tags.rows });
});

publicCms.get('/posts/:slug', async (req, res) => {
  const slug = String(req.params.slug);
  let post;
  let related;
  if (req.preview) {
    const all = (await previewRows('posts')).filter(isPublished);
    post = all.find((p) => p.slug === slug);
    if (post) {
      const shares = (p) => (p.tags || []).some((t) => (post.tags || []).includes(t));
      related = all.filter((p) => p.id !== post.id).sort((a, b) => Number(shares(b)) - Number(shares(a)) || byDate(a, b)).slice(0, 3);
    }
  } else {
    post = (await query(`select * from posts where slug = $1 and ${PUBLISHED}`, [slug])).rows[0];
    if (post) {
      related = (await query(
        `select ${listCols}, author, tags, reading_minutes from posts where ${PUBLISHED} and id <> $1
         order by (tags && $2::text[]) desc, published_at desc nulls last limit 3`,
        [post.id, post.tags]
      )).rows;
    }
  }
  if (!post) throw httpError(404, 'Post not found.');
  publicCache(req, res);
  res.json({ success: true, data: { ...toApi(publicRow(post)), related: related.map(listView) } });
});

/* ── Helpers for the sitemap, page renderer and site menu ──── */

export async function publishedPages({ preview = false } = {}) {
  try {
    if (preview) return (await previewRows('pages')).filter((p) => p.status === 'published').sort((a, b) => a.nav_order - b.nav_order || a.title.localeCompare(b.title));
    return (await query(`select slug, title, nav_label, nav_order, show_in_nav, noindex, updated_at from pages where status = 'published' order by nav_order asc, title asc`)).rows;
  } catch {
    return [];
  }
}

export async function publishedPosts() {
  try {
    return (await query(`select slug, noindex, updated_at from posts where ${PUBLISHED} order by published_at desc`)).rows;
  } catch {
    return [];
  }
}

export async function findForRender(path) {
  try {
    const blog = path.match(/^\/blog\/([a-z0-9-]+)\/?$/);
    if (blog) {
      const { rows } = await query(`select * from posts where slug = $1 and ${PUBLISHED}`, [blog[1]]);
      return rows[0] ? { kind: 'post', item: publicRow(rows[0]) } : null;
    }
    const page = path.match(/^\/([a-z0-9-]+)\/?$/);
    if (page && !RESERVED_SLUGS.includes(page[1])) {
      const { rows } = await query(`select * from pages where slug = $1 and status = 'published'`, [page[1]]);
      return rows[0] ? { kind: 'page', item: publicRow(rows[0]) } : null;
    }
  } catch {
    /* database unavailable */
  }
  return null;
}

export { textOf };

import { Router } from 'express';
import { query, httpError } from '../config/db.js';
import { getDraft, getOverrides, saveDraft, saveOverrides } from '../content.js';
import { DEFAULT_CONTENT, mergeContent } from '../../../src/content/defaults.js';
import { dbValue } from '../drafts.js';

/*
 * "Publish changes": everything the admin edits is saved as a draft first
 * (website text/SEO in settings.site_content_draft, pages/posts in their draft column).
 * GET    /api/admin/publish            pending changes + publish history
 * POST   /api/admin/publish            put every pending change live at once (saves an undo snapshot first)
 * POST   /api/admin/publish/discard    { all } | { type: 'site', path } | { type: 'page'|'post', id }
 * POST   /api/admin/publish/restore/:id  put the website back to how it was just before that publish
 */

const router = Router();
const KEEP_HISTORY = 10;
const TABLES = { page: 'pages', post: 'posts' };

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const getIn = (o, path) => path.reduce((v, k) => (v == null ? v : v[k]), o);
function setIn(o, [k, ...rest], value) {
  const base = { ...(o || {}) };
  if (!rest.length) {
    if (value === undefined) delete base[k];
    else base[k] = value;
  } else {
    base[k] = setIn(base[k], rest, value);
    if (!Object.keys(base[k]).length) delete base[k];
  }
  return base;
}

/** Which parts of the website content differ between live and draft (e.g. ['layouts','home'], ['faq']). */
function contentChanges(live, draft) {
  const a = mergeContent(DEFAULT_CONTENT, live || {});
  const b = mergeContent(DEFAULT_CONTENT, draft || {});
  const out = [];
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (same(a[key], b[key])) continue;
    if (key === 'layouts') {
      for (const k of new Set([...Object.keys(a.layouts || {}), ...Object.keys(b.layouts || {})])) if (!same(a.layouts?.[k], b.layouts?.[k])) out.push(['layouts', k]);
    } else if (key === 'seo') {
      if (!same(a.seo?.global, b.seo?.global)) out.push(['seo', 'global']);
      for (const k of new Set([...Object.keys(a.seo?.pages || {}), ...Object.keys(b.seo?.pages || {})])) if (!same(a.seo?.pages?.[k], b.seo?.pages?.[k])) out.push(['seo', 'pages', k]);
    } else {
      out.push([key]);
    }
  }
  return out;
}

function itemAction(row) {
  const d = row.draft;
  if (d._delete) return 'delete';
  if (row.status !== 'published') return (d.status ?? row.status) === 'published' ? 'new' : 'hidden';
  return d.status === 'draft' ? 'unpublish' : 'edit';
}

async function pendingChanges() {
  const [{ content: live }, { draft, draftUpdatedAt }] = await Promise.all([getOverrides(), getDraft()]);
  const site = draft ? contentChanges(live, draft).map((path) => ({ type: 'site', path })) : [];
  const items = [];
  for (const [type, table] of Object.entries(TABLES)) {
    const { rows } = await query(`select id, title, slug, status, draft, updated_at from ${table} where draft is not null order by updated_at desc`);
    for (const r of rows) items.push({ type, id: r.id, title: r.draft.title || r.title, slug: r.draft.slug || r.slug, action: itemAction(r), updatedAt: r.updated_at });
  }
  return { changes: [...site, ...items], draftUpdatedAt, live, draft };
}

async function snapshot() {
  const { content } = await getOverrides();
  const strip = (rows) => rows.map(({ draft: _d, ...r }) => r);
  const [pages, posts] = await Promise.all([query('select * from pages'), query('select * from posts')]);
  return { site: content, pages: strip(pages.rows), posts: strip(posts.rows) };
}

async function saveHistory(summary) {
  await query('insert into publish_history (summary, snapshot) values ($1, $2)', [JSON.stringify(summary), JSON.stringify(await snapshot())]);
  await query(`delete from publish_history where id not in (select id from publish_history order by id desc limit ${KEEP_HISTORY})`);
}

/** Two items may not end up on the same address. */
async function checkSlugs() {
  for (const table of Object.values(TABLES)) {
    const { rows } = await query(`select id, title, slug, draft from ${table}`);
    const seen = new Map();
    for (const r of rows) {
      if (r.draft?._delete) continue;
      const slug = r.draft?.slug || r.slug;
      if (seen.has(slug)) throw httpError(409, `"${seen.get(slug)}" and "${r.draft?.title || r.title}" use the same web address (/${slug}). Change one of them, then publish again.`);
      seen.set(slug, r.draft?.title || r.title);
    }
  }
}

router.get('/', async (req, res) => {
  const { changes, draftUpdatedAt } = await pendingChanges();
  const history = (await query('select id, created_at, summary from publish_history order by id desc')).rows;
  res.json({ success: true, data: { changes, count: changes.length, draftUpdatedAt, history } });
});

router.post('/', async (req, res) => {
  const { changes, draft } = await pendingChanges();
  if (!changes.length) throw httpError(400, 'There is nothing to publish.');
  await checkSlugs();
  await saveHistory(changes.map(({ updatedAt: _u, ...c }) => c));

  if (draft) {
    await saveOverrides(draft);
    await saveDraft(null);
  }
  for (const table of Object.values(TABLES)) {
    const { rows } = await query(`select id, status, published_at, draft from ${table} where draft is not null`);
    for (const r of rows) {
      if (r.draft._delete) {
        await query(`delete from ${table} where id = $1`, [r.id]);
        continue;
      }
      const f = { ...r.draft };
      if (f.status === 'published' && !f.published_at && !r.published_at) f.published_at = new Date().toISOString();
      const cols = Object.keys(f);
      await query(
        `update ${table} set ${cols.map((k, i) => `${k} = $${i + 2}`).join(', ')}${cols.length ? ', ' : ''}draft = null, updated_at = now() where id = $1`,
        [r.id, ...cols.map((k) => dbValue(k, f[k]))]
      );
    }
  }
  res.json({ success: true, data: { published: changes.length } });
});

router.post('/discard', async (req, res) => {
  const b = req.body || {};
  if (b.all) {
    await saveDraft(null);
    await query('update pages set draft = null where draft is not null');
    await query('update posts set draft = null where draft is not null');
  } else if (b.type === 'site') {
    if (!Array.isArray(b.path) || !b.path.length) throw httpError(400, 'Which change?');
    const [{ content: live }, { draft }] = await Promise.all([getOverrides(), getDraft()]);
    if (draft) await saveDraft(setIn(draft, b.path.map(String), getIn(live, b.path)));
  } else if (TABLES[b.type]) {
    await query(`update ${TABLES[b.type]} set draft = null where id = $1`, [String(b.id)]);
  } else {
    throw httpError(400, 'Which change?');
  }
  res.json({ success: true });
});

/** Upsert snapshot rows; remove live rows that did not exist then (hidden drafts are kept). */
async function restoreTable(table, rows) {
  const ids = rows.map((r) => r.id);
  await query(`delete from ${table} where status = 'published' and not (id = any($1::uuid[]))`, [ids]);
  for (const r of rows) {
    const cols = Object.keys(r);
    await query(
      `insert into ${table} (${cols.join(', ')}) values (${cols.map((_, i) => `$${i + 1}`).join(', ')})
       on conflict (id) do update set ${cols.filter((c) => c !== 'id').map((c) => `${c} = excluded.${c}`).join(', ')}`,
      cols.map((k) => dbValue(k, r[k]))
    );
  }
}

router.post('/restore/:id', async (req, res) => {
  const { rows } = await query('select id, created_at, snapshot from publish_history where id = $1', [Number(req.params.id) || 0]);
  if (!rows[0]) throw httpError(404, 'That version is no longer available.');
  const snap = rows[0].snapshot;
  await saveHistory([{ type: 'restore', from: rows[0].created_at }]);
  await saveDraft(null);
  await query('update pages set draft = null where draft is not null');
  await query('update posts set draft = null where draft is not null');
  await saveOverrides(snap.site || {});
  await restoreTable('pages', snap.pages || []);
  await restoreTable('posts', snap.posts || []);
  res.json({ success: true });
});

export default router;

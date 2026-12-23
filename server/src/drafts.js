import { verifyToken } from './auth.js';

/*
 * Drafts for custom pages and blog posts.
 * A row's live columns are what the website shows. Admin edits go to row.draft (pending column values);
 * "Publish changes" copies them over. row.draft = { _delete: true } removes the row on publish.
 */

const JSON_COLS = new Set(['blocks']);

/** Value for a SQL parameter (jsonb columns need a JSON string). */
export const dbValue = (k, v) => (JSON_COLS.has(k) ? JSON.stringify(v ?? []) : v);

/** The row as it will look after publishing (null if it will be deleted). */
export function applyDraft(row) {
  if (!row) return row;
  const { draft, ...live } = row;
  if (!draft) return live;
  if (draft._delete) return null;
  return { ...live, ...draft };
}

/** What publishing will do to this row: new | edit | unpublish | delete | null (nothing pending). */
export function pendingOf(row) {
  const d = row?.draft;
  if (!d) return null;
  if (d._delete) return 'delete';
  if (row.status !== 'published') return (d.status ?? row.status) === 'published' ? 'new' : 'edit';
  return d.status === 'draft' ? 'unpublish' : 'edit';
}

/** For the admin editor: the draft version of the row, plus what is pending and the live status. */
export function adminView(row) {
  const { draft, ...live } = row;
  const merged = draft && !draft._delete ? { ...live, ...draft } : live;
  return { ...merged, pending: pendingOf(row), live_status: row.status };
}

const norm = (k, v) => {
  if (v instanceof Date) return v.toISOString();
  if (k === 'published_at' && v) return new Date(v).toISOString();
  return JSON.stringify(v ?? null);
};

/** Only the values that differ from the live row; null when nothing differs. */
export function diffFromLive(row, wanted) {
  const out = {};
  for (const [k, v] of Object.entries(wanted)) if (norm(k, v) !== norm(k, row[k])) out[k] = v;
  return Object.keys(out).length ? out : null;
}

/** Strip the draft before sending a row to the public website. */
export const publicRow = (row) => {
  if (!row) return row;
  const { draft: _draft, ...live } = row;
  return live;
};

/*
 * ?preview=1 with a valid admin token (header x-preview-token) shows drafts on the website.
 * The preview query string keeps those responses apart from the cached public ones; they are never cached.
 */
export async function previewMode(req, res, next) {
  req.preview = false;
  if (req.query.preview === '1') {
    res.setHeader('Cache-Control', 'private, no-store');
    const token = req.header('x-preview-token');
    if (token && (await verifyToken(token).catch(() => null))) req.preview = true;
  }
  next();
}

/** Short CDN caching for public responses (never for previews). */
export function publicCache(req, res) {
  if (req.query.preview === '1') return;
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30, stale-while-revalidate=300');
}

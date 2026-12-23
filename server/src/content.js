import { query } from './config/db.js';
import { DEFAULT_CONTENT, mergeContent } from '../../src/content/defaults.js';

/** Saved website edits (only what was changed in the admin). */
export async function getOverrides() {
  const { rows } = await query("select value, updated_at from settings where key = 'site_content'");
  return { content: rows[0]?.value || {}, updatedAt: rows[0]?.updated_at || null };
}

/** Defaults merged with the saved edits; falls back to defaults if the database is unavailable. */
export async function getContent() {
  try {
    const { content, updatedAt } = await getOverrides();
    return { c: mergeContent(DEFAULT_CONTENT, content), overrides: content, updatedAt };
  } catch (err) {
    console.error('[content] using defaults:', err.message);
    return { c: DEFAULT_CONTENT, overrides: {}, updatedAt: null };
  }
}

export async function saveOverrides(content) {
  await query(
    `insert into settings (key, value, updated_at) values ('site_content', $1, now())
     on conflict (key) do update set value = excluded.value, updated_at = now()`,
    [JSON.stringify(content)]
  );
}

/* ── Draft of the website content (Admin saves here; "Publish changes" copies it to site_content) ── */

export async function getDraft() {
  const { rows } = await query("select value, updated_at from settings where key = 'site_content_draft'");
  return { draft: rows[0]?.value ?? null, draftUpdatedAt: rows[0]?.updated_at || null };
}

/** Saves the draft; null (or a draft equal to the live content) removes it. */
export async function saveDraft(content) {
  const { content: live } = await getOverrides();
  if (content == null || JSON.stringify(content) === JSON.stringify(live)) {
    await query("delete from settings where key = 'site_content_draft'");
    return;
  }
  await query(
    `insert into settings (key, value, updated_at) values ('site_content_draft', $1, now())
     on conflict (key) do update set value = excluded.value, updated_at = now()`,
    [JSON.stringify(content)]
  );
}

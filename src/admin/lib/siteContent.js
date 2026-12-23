import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import { DEFAULT_CONTENT, mergeContent } from '../../content/defaults';
import { diffContent } from '../contentSchema';
import { draftsChanged } from './publish';

/**
 * Loads the website content for editing. Editing starts from the saved draft (if any), else the live content.
 * save() stores a draft only; Admin → Publish changes puts it on the website.
 */
export function useSiteContent() {
  const [saved, setSaved] = useState(null); // merged content as last saved (draft or live)
  const [draft, setDraft] = useState(null); // what is on screen
  const [live, setLive] = useState(null);
  const [meta, setMeta] = useState({ updatedAt: null, draftUpdatedAt: null, hasDraft: false });
  const [error, setError] = useState('');

  const apply = useCallback((data) => {
    const merged = mergeContent(DEFAULT_CONTENT, data.draft ?? data.content ?? {});
    setSaved(merged);
    setDraft(merged);
    setLive(mergeContent(DEFAULT_CONTENT, data.content || {}));
    setMeta({ updatedAt: data.updatedAt, draftUpdatedAt: data.draftUpdatedAt, hasDraft: data.draft != null });
  }, []);

  const load = useCallback(() => api('/admin/content').then(({ data }) => apply(data)).catch((e) => setError(e.message)), [apply]);
  useEffect(() => { load(); }, [load]);
  // Reload when changes are published or discarded elsewhere (e.g. the Publish page in another view).
  useEffect(() => {
    const onPublished = () => load();
    window.addEventListener('admin:published', onPublished);
    return () => window.removeEventListener('admin:published', onPublished);
  }, [load]);

  const dirty = Boolean(saved && draft && JSON.stringify(saved) !== JSON.stringify(draft));

  // Warn before leaving the page with unsaved edits.
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const save = useCallback(async () => {
    const overrides = diffContent(DEFAULT_CONTENT, draft) || {};
    const { data } = await api('/admin/content', { method: 'PUT', body: { content: overrides } });
    apply(data);
    draftsChanged();
  }, [draft, apply]);

  return {
    draft, setDraft, saved, live, dirty, save, discard: () => setDraft(saved),
    updatedAt: meta.updatedAt, draftUpdatedAt: meta.draftUpdatedAt, hasDraft: meta.hasDraft,
    error, defaults: DEFAULT_CONTENT,
  };
}

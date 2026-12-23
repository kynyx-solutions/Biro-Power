import { useEffect, useState } from 'react';
import { ContentContext } from './context';
import { DEFAULT_CONTENT, mergeContent } from './defaults';
import { apiGet, inPreview } from '../lib/preview';

const CACHE_KEY = 'biro-site-content-v1';

function cached() {
  if (inPreview()) return null; // wait for the draft instead of flashing the live text
  // Pages rendered by the server (production) carry the latest edits inline.
  if (window.__SITE_CONTENT__ && typeof window.__SITE_CONTENT__ === 'object') return window.__SITE_CONTENT__;
  try {
    const v = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    return v && typeof v === 'object' ? v : null;
  } catch {
    return null;
  }
}

/**
 * Renders straight away with the built-in defaults (or the last saved edits this browser saw),
 * then swaps in the latest edits from the admin dashboard.
 */
export default function ContentProvider({ children }) {
  const [overrides, setOverrides] = useState(cached);
  const [navPages, setNavPages] = useState([]);

  useEffect(() => {
    let alive = true;
    apiGet('/api/site')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!alive || !d?.data) return;
        setOverrides(d.data.content || {});
        setNavPages(Array.isArray(d.data.navPages) ? d.data.navPages : []);
        // Never cache a preview as if it were the live site.
        if (!inPreview()) try { localStorage.setItem(CACHE_KEY, JSON.stringify(d.data.content || {})); } catch { /* storage blocked */ }
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  const value = { ...(overrides ? mergeContent(DEFAULT_CONTENT, overrides) : DEFAULT_CONTENT), navPages };
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

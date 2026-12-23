import { useCallback, useEffect, useState } from 'react';
import { api } from './api';

/** Tell the admin that drafts changed (refreshes the "Publish changes" count). */
export const draftsChanged = () => window.dispatchEvent(new Event('admin:drafts-changed'));
/** Tell open editors that drafts were published, discarded or restored (they reload). */
export const published = () => {
  window.dispatchEvent(new Event('admin:published'));
  draftsChanged();
};

/** Number of unpublished changes, kept fresh after saves and every minute. */
export function usePendingCount() {
  const [count, setCount] = useState(0);
  const refresh = useCallback(() => api('/admin/publish').then(({ data }) => setCount(data.count)).catch(() => {}), []);
  useEffect(() => {
    refresh();
    window.addEventListener('admin:drafts-changed', refresh);
    const t = setInterval(refresh, 60_000);
    return () => { window.removeEventListener('admin:drafts-changed', refresh); clearInterval(t); };
  }, [refresh]);
  return count;
}

/*
 * Admin preview of unpublished changes. Opening the website with ?preview=1 (Admin → Publish changes → Preview)
 * switches this tab into preview: API calls carry the admin login token and return drafts.
 * Visitors never see drafts: the server only honours the token of a signed-in admin.
 */
const FLAG = 'biro-preview';
const SESSION = 'biro-admin-session'; // written by the admin app (same site)

function adminToken() {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION) || 'null');
    return s?.token && s.expiresAt > Date.now() ? s.token : null;
  } catch {
    return null;
  }
}

/** Call once at start-up: ?preview=1 turns preview on for this tab, ?preview=0 turns it off. */
export function initPreview() {
  try {
    const q = new URLSearchParams(window.location.search).get('preview');
    if (q === '1') sessionStorage.setItem(FLAG, '1');
    if (q === '0') sessionStorage.removeItem(FLAG);
  } catch { /* storage blocked */ }
}

export function inPreview() {
  try {
    return sessionStorage.getItem(FLAG) === '1' && Boolean(adminToken());
  } catch {
    return false;
  }
}

export function exitPreview() {
  try { sessionStorage.removeItem(FLAG); } catch { /* storage blocked */ }
  window.location.href = window.location.pathname;
}

/** GET from the public API; in preview, asks for the unpublished version. */
export function apiGet(url) {
  if (!inPreview()) return fetch(url);
  const sep = url.includes('?') ? '&' : '?';
  return fetch(`${url}${sep}preview=1`, { headers: { 'x-preview-token': adminToken() }, cache: 'no-store' });
}

/** Talks to the Biro Power API (server/) with the admin login token. Same origin: /api. */
const STORAGE_KEY = 'biro-admin-session';

export const loadSession = () => {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    return s && s.token && s.expiresAt > Date.now() ? s : null;
  } catch {
    return null;
  }
};

export const clearSession = () => {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* storage blocked */ }
  window.dispatchEvent(new Event('admin:signed-out'));
};

export async function login(email, password) {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || 'Could not sign in. Please try again.');
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data.data)); } catch { /* storage blocked */ }
  return data.data;
}

async function request(path, { method = 'GET', body } = {}) {
  const session = loadSession();
  if (!session) {
    clearSession();
    throw new Error('Please sign in again.');
  }
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: { Authorization: `Bearer ${session.token}`, ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('No connection. Check your internet and try again.');
  }
  if (res.status === 401) {
    clearSession();
    throw new Error('Your session has expired. Please sign in again.');
  }
  return res;
}

export async function api(path, opts) {
  const res = await request(path, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || 'Something went wrong.');
  return data;
}

/** Downloads a file (CSV) with the login token. */
export async function download(path, filename) {
  const res = await request(path);
  if (!res.ok) throw new Error('Could not download the file.');
  const url = URL.createObjectURL(await res.blob());
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}

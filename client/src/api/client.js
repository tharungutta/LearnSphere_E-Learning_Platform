const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const TOKEN_KEY = 'ls_access_token';

function getStoredToken() {
  try { return localStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; }
}
function setStoredToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {}
}

let refreshPromise = null;

async function tryRefresh() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${BASE}/api/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    }).then(async (res) => {
      if (res.ok) {
        const d = await res.json().catch(() => ({}));
        if (d.token) setStoredToken(d.token);
      }
      return res;
    }).finally(() => {
      refreshPromise = null;
    });
  }
  const res = await refreshPromise;
  return res.ok;
}

export async function api(path, opts = {}) {
  const { body, headers, _retried, _netRetried, ...rest } = opts;
  const method = (rest.method || 'GET').toUpperCase();
  const token = getStoredToken();
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      credentials: 'include',
      headers: {
        ...(body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      ...(body !== undefined ? { body: body instanceof FormData ? body : JSON.stringify(body) } : {}),
      ...rest,
    });
  } catch (networkErr) {
    if (method === 'GET' && !_netRetried) {
      await new Promise((r) => setTimeout(r, 1500));
      return api(path, { ...opts, _netRetried: true });
    }
    throw networkErr;
  }

  if (method === 'GET' && [502, 503, 504].includes(res.status) && !_netRetried) {
    await new Promise((r) => setTimeout(r, 1800));
    return api(path, { ...opts, _netRetried: true });
  }

  if (res.status === 401 && !_retried && !path.startsWith('/api/auth/login') && !path.startsWith('/api/auth/refresh')) {
    const refreshed = await tryRefresh();
    if (refreshed) return api(path, { ...opts, _retried: true });
  }

  const data = await res.json().catch(() => ({}));
  if (res.ok) {
    if (path.startsWith('/api/auth/logout')) setStoredToken('');
    else if (data.token) setStoredToken(data.token);
  }
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const get = (p) => api(p);
export const post = (p, body) => api(p, { method: 'POST', body });
export const put = (p, body) => api(p, { method: 'PUT', body });
export const patch = (p, body) => api(p, { method: 'PATCH', body });
export const del = (p) => api(p, { method: 'DELETE' });

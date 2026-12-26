const BASE = import.meta.env.VITE_API_BASE_URL || '';

export class ApiError extends Error {
  constructor(message, status, fieldErrors) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors || {};
  }
}

// The auth layer registers these so every request carries the JWT and a 401 logs the user out.
let token = null;
let onUnauthorized = null;
export const setAuthToken = (t) => { token = t; };
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

// One place for every HTTP call. Handles: query params, JSON bodies, 204 responses,
// the Authorization header, and the backend's { success, message, data } error envelope.
// Pass auth:false for public endpoints (login, register, health).
export async function request(path, { method = 'GET', body, params, signal, auth = true } = {}) {
  const url = new URL(BASE + path, window.location.origin);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
    });
  }

  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined, signal });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new ApiError('Cannot reach the server. Check that the backend is running on port 8088.', 0);
  }

  if (res.status === 204) return null;

  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { /* non-JSON body */ }

  if (!res.ok) {
    let message = (data && data.message) || `Request failed (${res.status})`;
    if (res.status === 401 && auth) {
      message = 'Your session has expired. Please sign in again.';
      if (onUnauthorized) onUnauthorized();
    } else if (res.status === 403) {
      message = 'You do not have permission to do this.';
    }
    const fields = data && data.data && typeof data.data === 'object' ? data.data : {};
    throw new ApiError(message, res.status, fields);
  }
  return data;
}

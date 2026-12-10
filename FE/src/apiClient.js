const API_BASE = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? 'https://hackitt-api.onrender.com/api' : 'http://localhost:5000/api');
export async function api(path, options = {}) {
  const token = sessionStorage.getItem('hackittToken');
  const headers = { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers };
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const payload = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload?.message || `Request failed (${response.status})`);
  return payload;
}
export const json = (method, body) => ({ method, body: JSON.stringify(body) });

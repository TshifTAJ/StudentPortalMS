const GATEWAY = 'http://localhost:5000';

// ── Token helpers (sessionStorage - cleared on tab close) ─────────────────────
export const saveToken  = (data) => sessionStorage.setItem('auth', JSON.stringify(data));
export const getToken   = ()     => JSON.parse(sessionStorage.getItem('auth') || 'null');
export const clearToken = ()     => sessionStorage.removeItem('auth');

// ── Base fetch with JWT header ────────────────────────────────────────────────
async function apiFetch(path, options = {}) {
  const auth    = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (auth?.token) headers['Authorization'] = `Bearer ${auth.token}`;

  const res = await fetch(`${GATEWAY}${path}`, { ...options, headers });

  if (res.status === 401) { clearToken(); window.location.reload(); }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || 'Request failed');
  }
  if (res.status === 204) return null;
  return res.json();
}

// ── Auth endpoints ────────────────────────────────────────────────────────────
export const login    = (username, password) =>
  apiFetch('/api/auth/login',    { method: 'POST', body: JSON.stringify({ username, password }) });

export const register = (username, password, email, role) =>
  apiFetch('/api/auth/register', { method: 'POST', body: JSON.stringify({ username, password, email, role }) });

export const getMe = () => apiFetch('/api/auth/me');

// ── Student endpoints ─────────────────────────────────────────────────────────
export const getStudents   = ()         => apiFetch('/api/students');
export const getStudent    = (id)       => apiFetch(`/api/students/${id}`);
export const createStudent = (data)     => apiFetch('/api/students',     { method: 'POST',   body: JSON.stringify(data) });
export const updateStudent = (id, data) => apiFetch(`/api/students/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteStudent = (id)       => apiFetch(`/api/students/${id}`, { method: 'DELETE' });

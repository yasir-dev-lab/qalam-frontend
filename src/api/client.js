const BASE = (import.meta.env.VITE_API_BASE_URL || 'https://qalam-backend.leapcell.app/api').replace(/\/$/, '');

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (res.status === 204) return null;
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Request failed');
  }
  return res.json();
}

// ── Notes ──────────────────────────────────────────
export const getNotes = (params = {}) => {
  const q = new URLSearchParams();
  if (params.q) q.set('q', params.q);
  if (params.tag_id) q.set('tag_id', params.tag_id);
  if (params.offset != null) q.set('offset', params.offset);
  if (params.limit != null) q.set('limit', params.limit);
  const qs = q.toString();
  return request(`/notes/${qs ? '?' + qs : ''}`);
};

export const getNote = (id) => request(`/notes/${id}`);

export const createNote = (data) =>
  request('/notes/', { method: 'POST', body: JSON.stringify(data) });

export const updateNote = (id, data) =>
  request(`/notes/${id}`, { method: 'PATCH', body: JSON.stringify(data) });

export const deleteNote = (id) =>
  request(`/notes/${id}`, { method: 'DELETE' });

export const attachTag = (noteId, tagId) =>
  request(`/notes/${noteId}/tags/${tagId}`, { method: 'POST' });

export const detachTag = (noteId, tagId) =>
  request(`/notes/${noteId}/tags/${tagId}`, { method: 'DELETE' });

// ── Tags ───────────────────────────────────────────
export const getTags = () => request('/tags/');

export const getTag = (id) => request(`/tags/${id}`);

export const createTag = (data) =>
  request('/tags/', { method: 'POST', body: JSON.stringify(data) });

export const updateTag = (id, data) =>
  request(`/tags/${id}`, { method: 'PATCH', body: JSON.stringify(data) });

export const deleteTag = (id) =>
  request(`/tags/${id}`, { method: 'DELETE' });

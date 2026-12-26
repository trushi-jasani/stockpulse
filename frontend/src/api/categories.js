import { request } from './client.js';

export const categoriesApi = {
  list: (signal) => request('/api/categories', { signal }),
  get: (id, signal) => request(`/api/categories/${id}`, { signal }),
  create: (body) => request('/api/categories', { method: 'POST', body }),
  update: (id, body) => request(`/api/categories/${id}`, { method: 'PUT', body }),
  setActive: (id, active) => request(`/api/categories/${id}/status`, { method: 'PATCH', body: { active } }),
};

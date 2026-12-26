import { request } from './client.js';

export const warehousesApi = {
  list: (signal) => request('/api/warehouses', { signal }),
  get: (id, signal) => request(`/api/warehouses/${id}`, { signal }),
  create: (body) => request('/api/warehouses', { method: 'POST', body }),
  update: (id, body) => request(`/api/warehouses/${id}`, { method: 'PUT', body }),
  remove: (id) => request(`/api/warehouses/${id}`, { method: 'DELETE' }),
};

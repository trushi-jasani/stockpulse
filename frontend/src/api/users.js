import { request } from './client.js';

export const ROLES = ['ADMIN', 'MANAGER', 'WAREHOUSE_EMPLOYEE', 'USER'];

// Admin-only endpoints. Role and warehouse use raw JSON bodies ("MANAGER" and 5), as the backend expects.
export const usersApi = {
  list: (signal) => request('/api/users', { signal }),
  setActive: (id, active) => request(`/api/users/${id}/status`, { method: 'PATCH', body: { active } }),
  setRole: (id, role) => request(`/api/users/${id}/role`, { method: 'PATCH', body: role }),
  assignWarehouse: (id, warehouseId) => request(`/api/users/${id}/warehouse`, { method: 'PATCH', body: warehouseId }),
};

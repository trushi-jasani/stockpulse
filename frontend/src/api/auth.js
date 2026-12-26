import { request } from './client.js';

export const authApi = {
  // -> { token, tokenType }
  login: (email, password) => request('/api/auth/login', { method: 'POST', body: { email, password }, auth: false }),
  // -> UserResponse (new accounts are created as WAREHOUSE_EMPLOYEE)
  register: (name, email, password) => request('/api/auth/register', { method: 'POST', body: { name, email, password }, auth: false }),
};

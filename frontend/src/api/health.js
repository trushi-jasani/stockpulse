import { request } from './client.js';

// Public Spring Actuator endpoint -> { status: 'UP' }. (/api/health now needs a login token.)
export const healthApi = { get: (signal) => request('/actuator/health', { signal, auth: false }) };

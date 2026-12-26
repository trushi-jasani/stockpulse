// Central place for who can do what in the UI.
// The backend currently enforces only: /api/users/** = ADMIN, everything else = any signed-in user.
// Change these rules here if you add stricter backend rules later.
export const ROLE_LABELS = {
  ADMIN: 'Admin',
  MANAGER: 'Manager',
  WAREHOUSE_EMPLOYEE: 'Warehouse employee',
  USER: 'User',
};
export const isAdmin = (role) => role === 'ADMIN';
export const canWrite = (role) => role === 'ADMIN' || role === 'MANAGER'; // create / edit master data

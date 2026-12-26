import { useState } from 'react';
import useFetch from '../hooks/useFetch.js';
import { usersApi, ROLES } from '../api/users.js';
import { warehousesApi } from '../api/warehouses.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { ROLE_LABELS } from '../auth/permissions.js';
import { useToast } from '../components/Toast.jsx';
import { Empty, ErrorBanner, StatusChip } from '../components/ui.jsx';

export default function Users() {
  const toast = useToast();
  const { user: me } = useAuth();
  const [busyId, setBusyId] = useState(null);
  const users = useFetch((s) => usersApi.list(s), []);
  const whs = useFetch((s) => warehousesApi.list(s), []);

  async function run(u, fn, okMsg) {
    setBusyId(u.id);
    try { await fn(); toast(okMsg); users.reload(); }
    catch (e) { toast(e.message, 'err'); users.reload(); }
    finally { setBusyId(null); }
  }

  const warehouses = whs.data || [];
  return (
    <>
      <p className="tip" style={{ marginTop: 0 }}>New sign-ups start as “Warehouse employee”. Change the role or assign a warehouse here. You cannot change your own role or status.</p>
      <ErrorBanner error={users.error} onRetry={users.reload} />
      <div className="tw">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Warehouse</th><th>Status</th><th>Joined</th><th></th></tr></thead>
          <tbody>
            {(users.data || []).map((u) => {
              const self = u.email === me.email;
              const disabled = self || busyId === u.id;
              const knownWh = warehouses.some((w) => w.id === u.warehouseId);
              return (
                <tr key={u.id}>
                  <td>{u.name}{self && <span className="muted small"> (you)</span>}</td>
                  <td>{u.email}</td>
                  <td>
                    <select value={u.role} disabled={disabled} aria-label={`Role for ${u.email}`}
                      onChange={(e) => run(u, () => usersApi.setRole(u.id, e.target.value), `${u.email} is now ${ROLE_LABELS[e.target.value]}`)}>
                      {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                    </select>
                  </td>
                  <td>
                    <select value={u.warehouseId ?? ''} disabled={busyId === u.id} aria-label={`Warehouse for ${u.email}`}
                      onChange={(e) => e.target.value && run(u, () => usersApi.assignWarehouse(u.id, Number(e.target.value)), 'Warehouse assigned')}>
                      <option value="" disabled>Unassigned</option>
                      {u.warehouseId && !knownWh && <option value={u.warehouseId}>Warehouse #{u.warehouseId}</option>}
                      {warehouses.map((w) => <option key={w.id} value={w.id}>{w.code} · {w.name}</option>)}
                    </select>
                  </td>
                  <td><StatusChip active={u.active} /></td>
                  <td className="muted small">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : ''}</td>
                  <td className="acts">
                    <button className="btn" disabled={disabled}
                      onClick={() => run(u, () => usersApi.setActive(u.id, !u.active), `${u.email} ${u.active ? 'deactivated' : 'activated'}`)}>
                      {u.active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {users.loading && !users.data && <Empty>Loading users…</Empty>}
        {!users.loading && !users.error && users.data?.length === 0 && <Empty>No users found.</Empty>}
      </div>
    </>
  );
}

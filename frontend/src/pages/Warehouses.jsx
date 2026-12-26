import { useState } from 'react';
import useFetch from '../hooks/useFetch.js';
import { warehousesApi } from '../api/warehouses.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { canWrite } from '../auth/permissions.js';
import Drawer from '../components/Drawer.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useToast } from '../components/Toast.jsx';
import { Empty, ErrorBanner, Field } from '../components/ui.jsx';

export default function Warehouses() {
  const toast = useToast();
  const { user } = useAuth();
  const writable = canWrite(user.role);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const { data, loading, error, reload } = useFetch((s) => warehousesApi.list(s), []);

  async function confirmDelete() {
    setBusy(true);
    try {
      await warehousesApi.remove(deleting.id);
      toast(`${deleting.code} removed`);
      setDeleting(null);
      reload();
    } catch (e) { toast(e.message, 'err'); }
    finally { setBusy(false); }
  }

  return (
    <>
      {writable && <div className="toolbar"><button className="btn p push" onClick={() => setEditing('new')}>+ New warehouse</button></div>}
      <ErrorBanner error={error} onRetry={reload} />
      <div className="tw">
        <table>
          <thead><tr><th>Code</th><th>Name</th><th>City</th><th>Address</th><th></th></tr></thead>
          <tbody>
            {(data || []).map((w) => (
              <tr key={w.id}>
                <td className="mono">{w.code}</td><td>{w.name}</td><td>{w.city}</td><td>{w.address}</td>
                <td className="acts">
                  {writable && (<>
                    <button className="btn" onClick={() => setEditing(w)}>Edit</button>
                    <button className="btn danger-o" onClick={() => setDeleting(w)}>Remove</button>
                  </>)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && !data && <Empty>Loading warehouses…</Empty>}
        {!loading && !error && data?.length === 0 && <Empty>No warehouses yet.</Empty>}
      </div>
      {editing && <WarehouseDrawer warehouse={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
      {deleting && (
        <ConfirmDialog title={`Remove ${deleting.code}?`} message="The warehouse will be hidden from all lists. This is a soft delete on the server." confirmLabel="Remove" busy={busy} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
      )}
    </>
  );
}

function WarehouseDrawer({ warehouse, onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState({ code: warehouse?.code || '', name: warehouse?.name || '', address: warehouse?.address || '', city: warehouse?.city || '' });
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const local = {};
    [['code', 'Code'], ['name', 'Name'], ['address', 'Address'], ['city', 'City']].forEach(([k, l]) => { if (!f[k].trim()) local[k] = `${l} is required`; });
    setErrs(local);
    if (Object.keys(local).length) return;
    setBusy(true);
    try {
      const body = { code: f.code.trim(), name: f.name.trim(), address: f.address.trim(), city: f.city.trim() };
      warehouse ? await warehousesApi.update(warehouse.id, body) : await warehousesApi.create(body);
      toast(warehouse ? 'Warehouse updated' : 'Warehouse created');
      onSaved();
    } catch (err) { setErrs(err.fieldErrors || {}); toast(err.message, 'err'); }
    finally { setBusy(false); }
  }

  return (
    <Drawer title={warehouse ? `Edit ${warehouse.code}` : 'New warehouse'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <Field label="Code" error={errs.code}><input value={f.code} onChange={set('code')} maxLength={30} autoFocus /></Field>
        <Field label="Name" error={errs.name}><input value={f.name} onChange={set('name')} maxLength={100} /></Field>
        <Field label="City" error={errs.city}><input value={f.city} onChange={set('city')} maxLength={80} /></Field>
        <Field label="Address" error={errs.address}><input value={f.address} onChange={set('address')} maxLength={255} /></Field>
        <div className="row end">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn p" disabled={busy}>{busy ? 'Saving…' : 'Save warehouse'}</button>
        </div>
      </form>
    </Drawer>
  );
}

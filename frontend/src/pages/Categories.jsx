import { useState } from 'react';
import useFetch from '../hooks/useFetch.js';
import { categoriesApi } from '../api/categories.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { canWrite } from '../auth/permissions.js';
import Drawer from '../components/Drawer.jsx';
import { useToast } from '../components/Toast.jsx';
import { Empty, ErrorBanner, Field, StatusChip } from '../components/ui.jsx';

export default function Categories() {
  const toast = useToast();
  const { user } = useAuth();
  const writable = canWrite(user.role);
  const [editing, setEditing] = useState(null);
  const { data, loading, error, reload } = useFetch((s) => categoriesApi.list(s), []);

  async function toggle(c) {
    try {
      await categoriesApi.setActive(c.id, !c.active);
      toast(`${c.name} ${c.active ? 'deactivated' : 'activated'}`);
      reload();
    } catch (e) { toast(e.message, 'err'); }
  }

  return (
    <>
      {writable && <div className="toolbar"><button className="btn p push" onClick={() => setEditing('new')}>+ New category</button></div>}
      <ErrorBanner error={error} onRetry={reload} />
      <div className="tw">
        <table>
          <thead><tr><th className="n" style={{ width: 80 }}>ID</th><th>Name</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {(data || []).map((c) => (
              <tr key={c.id}>
                <td className="n">{c.id}</td><td>{c.name}</td><td><StatusChip active={c.active} /></td>
                <td className="acts">
                  {writable && (<>
                    <button className="btn" onClick={() => setEditing(c)}>Rename</button>
                    <button className="btn" onClick={() => toggle(c)}>{c.active ? 'Deactivate' : 'Activate'}</button>
                  </>)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && !data && <Empty>Loading categories…</Empty>}
        {!loading && !error && data?.length === 0 && <Empty>No categories yet. Create one before adding products.</Empty>}
      </div>
      {editing && <CategoryDrawer category={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}

function CategoryDrawer({ category, onClose, onSaved }) {
  const toast = useToast();
  const [name, setName] = useState(category?.name || '');
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!name.trim()) return setErrs({ name: 'Name is required' });
    setBusy(true);
    try {
      const body = { name: name.trim() };
      category ? await categoriesApi.update(category.id, body) : await categoriesApi.create(body);
      toast(category ? 'Category updated' : 'Category created');
      onSaved();
    } catch (err) { setErrs(err.fieldErrors || {}); toast(err.message, 'err'); }
    finally { setBusy(false); }
  }

  return (
    <Drawer title={category ? 'Rename category' : 'New category'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <Field label="Name" error={errs.name}><input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoFocus /></Field>
        <div className="row end">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn p" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </Drawer>
  );
}

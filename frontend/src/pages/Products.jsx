import { useEffect, useState } from 'react';
import useFetch, { useDebounced } from '../hooks/useFetch.js';
import { productsApi, PRODUCT_UNITS } from '../api/products.js';
import { categoriesApi } from '../api/categories.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { canWrite } from '../auth/permissions.js';
import Drawer from '../components/Drawer.jsx';
import { useToast } from '../components/Toast.jsx';
import { Empty, ErrorBanner, Field, Pagination, StatusChip } from '../components/ui.jsx';

const SORTS = [['id,asc', 'Oldest first'], ['id,desc', 'Newest first'], ['name,asc', 'Name A–Z'], ['sku,asc', 'SKU A–Z'], ['reorderThreshold,asc', 'Reorder level']];

export default function Products() {
  const toast = useToast();
  const { user } = useAuth();
  const writable = canWrite(user.role);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [active, setActive] = useState('');
  const [sort, setSort] = useState('id,desc');
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState(null); // null | 'new' | product
  const q = useDebounced(search);

  useEffect(() => setPage(0), [q, categoryId, active, sort]);

  const cats = useFetch((s) => categoriesApi.list(s), []);
  const list = useFetch(
    (s) => productsApi.list({ search: q.trim(), categoryId, active, page, sort, size: 20 }, s),
    [q, categoryId, active, page, sort]
  );

  async function toggle(p) {
    try {
      await productsApi.setActive(p.id, !p.active);
      toast(`${p.sku} ${p.active ? 'deactivated' : 'activated'}`);
      list.reload();
    } catch (e) { toast(e.message, 'err'); }
  }

  const d = list.data;
  return (
    <>
      <div className="toolbar">
        <input type="search" placeholder="Search name or SKU" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search products" />
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} aria-label="Category">
          <option value="">All categories</option>
          {(cats.data || []).map((c) => <option key={c.id} value={c.id}>{c.name}{c.active ? '' : ' (inactive)'}</option>)}
        </select>
        <select value={active} onChange={(e) => setActive(e.target.value)} aria-label="Status">
          <option value="">Any status</option><option value="true">Active</option><option value="false">Inactive</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        {writable && <button className="btn p push" onClick={() => setEditing('new')}>+ New product</button>}
      </div>

      <ErrorBanner error={list.error} onRetry={list.reload} />
      <div className="tw">
        <table>
          <thead><tr><th>SKU</th><th>Name</th><th>Category</th><th>Unit</th><th className="n">Reorder at</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {(d?.content || []).map((p) => (
              <tr key={p.id}>
                <td className="mono">{p.sku}</td>
                <td>{p.name}{p.description && <div className="muted small">{p.description}</div>}</td>
                <td>{p.categoryName}</td><td>{p.unit}</td><td className="n">{p.reorderThreshold}</td>
                <td><StatusChip active={p.active} /></td>
                <td className="acts">
                  {writable && (<>
                    <button className="btn" onClick={() => setEditing(p)}>Edit</button>
                    <button className="btn" onClick={() => toggle(p)}>{p.active ? 'Deactivate' : 'Activate'}</button>
                  </>)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.loading && !d && <Empty>Loading products…</Empty>}
        {!list.loading && !list.error && d?.content.length === 0 && <Empty>No products match these filters.</Empty>}
      </div>
      {d && <Pagination page={d.number} totalPages={d.totalPages} totalElements={d.totalElements} onPage={setPage} />}

      {editing && (
        <ProductDrawer
          product={editing === 'new' ? null : editing}
          categories={(cats.data || []).filter((c) => c.active || (editing !== 'new' && c.id === editing.categoryId))}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); list.reload(); }}
        />
      )}
    </>
  );
}

function ProductDrawer({ product, categories, onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState({
    sku: product?.sku || '', name: product?.name || '', description: product?.description || '',
    categoryId: product?.categoryId || '', unit: product?.unit || 'PIECE', reorderThreshold: product?.reorderThreshold ?? 0,
  });
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const local = {};
    if (!f.sku.trim()) local.sku = 'SKU is required';
    if (!f.name.trim()) local.name = 'Name is required';
    if (!f.categoryId) local.categoryId = 'Choose a category';
    if (f.reorderThreshold === '' || Number(f.reorderThreshold) < 0) local.reorderThreshold = 'Must be 0 or more';
    setErrs(local);
    if (Object.keys(local).length) return;

    const body = {
      sku: f.sku.trim(), name: f.name.trim(), description: f.description.trim() || null,
      categoryId: Number(f.categoryId), unit: f.unit, reorderThreshold: Number(f.reorderThreshold),
    };
    setBusy(true);
    try {
      product ? await productsApi.update(product.id, body) : await productsApi.create(body);
      toast(product ? 'Product updated' : 'Product created');
      onSaved();
    } catch (err) {
      setErrs(err.fieldErrors || {});
      toast(err.message, 'err');
    } finally { setBusy(false); }
  }

  return (
    <Drawer title={product ? `Edit ${product.sku}` : 'New product'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <Field label="SKU" error={errs.sku}><input value={f.sku} onChange={set('sku')} maxLength={50} autoFocus /></Field>
        <Field label="Name" error={errs.name}><input value={f.name} onChange={set('name')} maxLength={150} /></Field>
        <Field label="Description" error={errs.description}><textarea rows="3" value={f.description} onChange={set('description')} /></Field>
        <Field label="Category" error={errs.categoryId}>
          <select value={f.categoryId} onChange={set('categoryId')}>
            <option value="">Select…</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <div className="two">
          <Field label="Unit" error={errs.unit}>
            <select value={f.unit} onChange={set('unit')}>{PRODUCT_UNITS.map((u) => <option key={u}>{u}</option>)}</select>
          </Field>
          <Field label="Reorder threshold" error={errs.reorderThreshold}>
            <input type="number" min="0" step="1" value={f.reorderThreshold} onChange={set('reorderThreshold')} />
          </Field>
        </div>
        <div className="row end">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn p" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</button>
        </div>
      </form>
    </Drawer>
  );
}

import { Link } from 'react-router-dom';
import useFetch from '../hooks/useFetch.js';
import { productsApi } from '../api/products.js';
import { categoriesApi } from '../api/categories.js';
import { warehousesApi } from '../api/warehouses.js';
import { usersApi } from '../api/users.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { ROLE_LABELS, isAdmin } from '../auth/permissions.js';
import { ErrorBanner, StatusChip } from '../components/ui.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(async (signal) => {
    const [all, inactive, latest, categories, warehouses, users] = await Promise.all([
      productsApi.list({ size: 1, active: true }, signal),
      productsApi.list({ size: 1, active: false }, signal),
      productsApi.list({ size: 6, sort: 'id,desc' }, signal),
      categoriesApi.list(signal),
      warehousesApi.list(signal),
      isAdmin(user.role) ? usersApi.list(signal) : Promise.resolve(null),
    ]);
    return {
      activeProducts: all.totalElements,
      inactiveProducts: inactive.totalElements,
      latest: latest.content,
      categories: categories.filter((c) => c.active).length,
      warehouses: warehouses.length,
      users: users ? users.length : null,
    };
  }, []);

  if (error) return <ErrorBanner error={error} onRetry={reload} />;

  const kpis = [
    ['Active products', data?.activeProducts, '/products'],
    ['Inactive products', data?.inactiveProducts, '/products'],
    ['Active categories', data?.categories, '/categories'],
    ['Warehouses', data?.warehouses, '/warehouses'],
    ...(isAdmin(user.role) ? [['Users', data?.users, '/users']] : []),
  ];

  return (
    <>
      <p className="tip" style={{ marginTop: 0 }}>Signed in as {user.email} ({ROLE_LABELS[user.role] || user.role}).</p>
      <div className="kpis">
        {kpis.map(([label, value, to]) => (
          <Link className="kpi" to={to} key={label}>
            <small>{label}</small>
            <strong>{loading ? '…' : value}</strong>
          </Link>
        ))}
      </div>
      <h2 className="sec">Recently added products</h2>
      <div className="tw">
        <table>
          <thead><tr><th>SKU</th><th>Name</th><th>Category</th><th className="n">Reorder at</th><th>Status</th></tr></thead>
          <tbody>
            {(data?.latest || []).map((p) => (
              <tr key={p.id}>
                <td className="mono">{p.sku}</td><td>{p.name}</td><td>{p.categoryName}</td>
                <td className="n">{p.reorderThreshold} {p.unit}</td><td><StatusChip active={p.active} /></td>
              </tr>
            ))}
            {!loading && data?.latest.length === 0 && <tr><td colSpan="5" className="muted">No products yet. Add your first one on the Products page.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="tip">Live stock levels, batches and AI forecasts will appear here once the backend exposes those endpoints.</p>
    </>
  );
}

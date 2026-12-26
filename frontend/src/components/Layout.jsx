import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { healthApi } from '../api/health.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { ROLE_LABELS, isAdmin } from '../auth/permissions.js';

const NAV = [
  { to: '/', label: 'Command Center', icon: '▦', end: true },
  { group: 'Stock' },
  { to: '/products', label: 'Products', icon: '▤' },
  { to: '/categories', label: 'Categories', icon: '▥' },
  { to: '/warehouses', label: 'Warehouses', icon: '⌂' },
  { group: 'Admin', admin: true },
  { to: '/users', label: 'Users', icon: '☺', admin: true },
];

const TITLES = { '/': 'Command Center', '/products': 'Products', '/categories': 'Categories', '/warehouses': 'Warehouses', '/users': 'Users' };

export default function Layout() {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const [theme, setTheme] = useState(() => localStorage.getItem('sp-theme') || 'light');
  const [apiUp, setApiUp] = useState(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('sp-theme', theme);
  }, [theme]);

  useEffect(() => {
    const check = () => healthApi.get().then((r) => setApiUp(r?.status === 'UP')).catch(() => setApiUp(false));
    check();
    const t = setInterval(check, 30000);
    return () => clearInterval(t);
  }, []);

  const items = NAV.filter((n) => !n.admin || isAdmin(user.role));

  return (
    <div className="shell">
      <aside className="rail">
        <div className="logo">Stock<i>Pulse</i></div>
        {items.map((n, i) =>
          n.group ? (
            <div className="grp" key={i}>{n.group}</div>
          ) : (
            <NavLink key={n.to} to={n.to} end={n.end} className="nav">
              <span aria-hidden="true">{n.icon}</span>
              <span className="lbl">{n.label}</span>
            </NavLink>
          )
        )}
      </aside>
      <main className="main">
        <header className="top">
          <h1>{TITLES[pathname] || 'StockPulse'}</h1>
          <span className={`chip ${apiUp === null ? '' : apiUp ? 'ok' : 'dn'}`}>
            {apiUp === null ? '… Checking API' : apiUp ? '✔ API online' : '▲ API offline'}
          </span>
          <span className="who" title={user.email}>{user.email} <span className="chip">{ROLE_LABELS[user.role] || user.role}</span></span>
          <button className="btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
          <button className="btn" onClick={() => logout()}>Sign out</button>
        </header>
        <div className="content"><Outlet /></div>
      </main>
    </div>
  );
}

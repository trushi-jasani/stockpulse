import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { authApi } from '../api/auth.js';
import { setAuthToken, setUnauthorizedHandler } from '../api/client.js';

const KEY = 'sp-token';
const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

// The backend has no "who am I" endpoint, so we read email, role and expiry from the JWT payload.
function decode(token) {
  try {
    const p = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return { email: p.sub, role: p.role, exp: p.exp * 1000 };
  } catch { return null; }
}

function loadSession() {
  const token = localStorage.getItem(KEY);
  const user = token ? decode(token) : null;
  if (!user || user.exp <= Date.now()) { localStorage.removeItem(KEY); return { token: null, user: null }; }
  setAuthToken(token); // must be set before the first API call
  return { token, user };
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession);
  const [notice, setNotice] = useState('');

  const logout = useCallback((message = '') => {
    localStorage.removeItem(KEY);
    setAuthToken(null);
    setSession({ token: null, user: null });
    setNotice(message);
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await authApi.login(email.trim(), password);
    const user = decode(res.token);
    if (!user) throw new Error('The server returned an invalid token.');
    localStorage.setItem(KEY, res.token);
    setAuthToken(res.token);
    setNotice('');
    setSession({ token: res.token, user });
  }, []);

  // Any 401 from a protected endpoint ends the session.
  useEffect(() => {
    setUnauthorizedHandler(() => logout('Your session has expired. Please sign in again.'));
  }, [logout]);

  // Auto sign-out when the token expires.
  useEffect(() => {
    if (!session.user) return;
    const t = setTimeout(() => logout('Your session has expired. Please sign in again.'), Math.max(session.user.exp - Date.now(), 0));
    return () => clearTimeout(t);
  }, [session.user, logout]);

  const value = useMemo(() => ({ user: session.user, login, logout, notice, setNotice }), [session.user, login, logout, notice]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function RequireAuth() {
  const { user } = useAuth();
  const loc = useLocation();
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: loc.pathname }} />;
}

export function RequireRole({ roles }) {
  const { user } = useAuth();
  if (!roles.includes(user.role)) {
    return <div className="empty">You do not have access to this page. It needs the role: {roles.join(', ')}.</div>;
  }
  return <Outlet />;
}

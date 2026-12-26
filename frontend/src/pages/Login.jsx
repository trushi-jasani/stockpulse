import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { Field } from '../components/ui.jsx';

export default function Login() {
  const { user, login, notice, setNotice } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [email, setEmail] = useState(loc.state?.email || '');
  const [password, setPassword] = useState('');
  const [errs, setErrs] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={loc.state?.from || '/'} replace />;

  async function submit(e) {
    e.preventDefault();
    const local = {};
    if (!email.trim()) local.email = 'Email is required';
    if (!password) local.password = 'Password is required';
    setErrs(local); setError(''); setNotice('');
    if (Object.keys(local).length) return;
    setBusy(true);
    try {
      await login(email, password);
      nav(loc.state?.from || '/', { replace: true });
    } catch (err) {
      setErrs(err.fieldErrors || {});
      setError(err.message);
    } finally { setBusy(false); }
  }

  const info = loc.state?.registered ? 'Account created. Sign in below. An admin must assign your role before you can edit data.' : notice;

  return (
    <div className="auth">
      <form className="auth-card" onSubmit={submit} noValidate>
        <div className="logo dark">Stock<i>Pulse</i></div>
        <h2>Sign in</h2>
        {info && <div className="note">{info}</div>}
        {error && <div className="banner" role="alert">▲ {error}</div>}
        <Field label="Email" error={errs.email}><input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus /></Field>
        <Field label="Password" error={errs.password}><input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        <button className="btn p wide" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="muted small center">No account? <Link to="/register">Create one</Link></p>
      </form>
    </div>
  );
}

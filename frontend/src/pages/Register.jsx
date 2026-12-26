import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { Field } from '../components/ui.jsx';

export default function Register() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errs, setErrs] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (user) return <Navigate to="/" replace />;

  async function submit(e) {
    e.preventDefault();
    const local = {};
    if (!f.name.trim()) local.name = 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) local.email = 'Enter a valid email';
    if (f.password.length < 8) local.password = 'Password must contain at least 8 characters';
    if (f.confirm !== f.password) local.confirm = 'Passwords do not match';
    setErrs(local); setError('');
    if (Object.keys(local).length) return;
    setBusy(true);
    try {
      await authApi.register(f.name.trim(), f.email.trim(), f.password);
      nav('/login', { replace: true, state: { registered: true, email: f.email.trim() } });
    } catch (err) {
      setErrs(err.fieldErrors || {});
      setError(err.message);
    } finally { setBusy(false); }
  }

  return (
    <div className="auth">
      <form className="auth-card" onSubmit={submit} noValidate>
        <div className="logo dark">Stock<i>Pulse</i></div>
        <h2>Create account</h2>
        {error && <div className="banner" role="alert">▲ {error}</div>}
        <Field label="Full name" error={errs.name}><input value={f.name} onChange={set('name')} maxLength={100} autoFocus /></Field>
        <Field label="Email" error={errs.email}><input type="email" autoComplete="username" value={f.email} onChange={set('email')} maxLength={150} /></Field>
        <Field label="Password (min 8 characters)" error={errs.password}><input type="password" autoComplete="new-password" value={f.password} onChange={set('password')} /></Field>
        <Field label="Confirm password" error={errs.confirm}><input type="password" autoComplete="new-password" value={f.confirm} onChange={set('confirm')} /></Field>
        <button className="btn p wide" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
        <p className="muted small center">Already registered? <Link to="/login">Sign in</Link></p>
      </form>
    </div>
  );
}

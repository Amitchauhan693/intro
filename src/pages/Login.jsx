import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { signIn } from '../services/authService';
import { isSupabaseConfigured } from '../services/supabase';
import useAuth from '../hooks/useAuth';
import { useNotification } from '../context/NotificationContext';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setSessionProfile } = useAuth();
  const { push } = useNotification();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const { profile } = await signIn(form.email.trim(), form.password);
      setSessionProfile(profile);
      push(`Welcome back, ${profile.full_name || 'friend'}.`);
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) { setError(err.message || 'Login failed.'); }
    finally { setBusy(false); }
  };
  const quick = async (email, password) => {
    setError(''); setBusy(true);
    try {
      const { profile } = await signIn(email, password);
      setSessionProfile(profile);
      navigate('/dashboard', { replace: true });
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="tt-auth-card">
      <div className="mb-1">
        <h1 className="h4 fw-bold mb-0">Welcome back</h1>
      </div>
      <p className="text-muted small mb-4">Sign in to your ROUTEX fleet dashboard.</p>
      {error && <div className="tt-error-box mb-3" role="alert">{error}</div>}
      <form onSubmit={submit} noValidate>
        <label className="form-label small fw-semibold" htmlFor="email">Email</label>
        <input id="email" type="email" className="form-control mb-3" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@company.com" />
        <label className="form-label small fw-semibold" htmlFor="password">Password</label>
        <input id="password" type="password" className="form-control mb-2" required autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
        <div className="text-end mb-3"><Link to="/forgot-password" className="small fw-semibold">Forgot password?</Link></div>
        <button className="btn btn-primary w-100 fw-bold" disabled={busy}>{busy ? 'Signing in…' : 'Login'}</button>
      </form>
      <p className="small text-muted text-center mt-3 mb-0">No account? <Link to="/register" className="fw-semibold">Create one</Link></p>
      {!isSupabaseConfigured && (
        <div className="mt-4 pt-3 border-top">
          <div className="small fw-bold text-muted mb-2">DEMO ACCOUNTS (local only — no Supabase configured)</div>
          <div className="d-grid gap-2">
            <button type="button" className="btn btn-outline-primary btn-sm" disabled={busy} onClick={() => quick('admin@demo.local', 'admin123')}>Admin — admin@demo.local</button>
            <button type="button" className="btn btn-outline-secondary btn-sm" disabled={busy} onClick={() => quick('manager@demo.local', 'manager123')}>Manager — manager@demo.local</button>
            <button type="button" className="btn btn-outline-secondary btn-sm" disabled={busy} onClick={() => quick('driver@demo.local', 'driver123')}>Driver — driver@demo.local</button>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signUp } from '../services/authService';
import { isSupabaseConfigured } from '../services/supabase';
import useAuth from '../hooks/useAuth';
import { useNotification } from '../context/NotificationContext';

export default function Register() {
  const navigate = useNavigate();
  const { setSessionProfile } = useAuth();
  const { push } = useNotification();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '', role: 'driver' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setError('');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    if (form.password !== form.confirm) return setError('Passwords do not match.');
    setBusy(true);
    try {
      const result = await signUp({ email: form.email.trim(), password: form.password, fullName: form.fullName.trim(), role: form.role });
      if (isSupabaseConfigured) {
        push('Account created. Please verify your email, then sign in.');
        navigate('/login');
      } else {
        setSessionProfile(result);
        push('Account created. Welcome to ROUTEX.');
        navigate('/dashboard', { replace: true });
      }
    } catch (err) { setError(err.message || 'Registration failed.'); }
    finally { setBusy(false); }
  };

  return (
    <div className="tt-auth-card">
      <h1 className="h4 fw-bold mb-1">Create account</h1>
      <p className="text-muted small mb-4">Join ROUTEX as Admin, Manager or Driver.</p>
      {error && <div className="tt-error-box mb-3" role="alert">{error}</div>}
      <form onSubmit={submit} noValidate>
        <label className="form-label small fw-semibold" htmlFor="fullName">Full name</label>
        <input id="fullName" className="form-control mb-3" required autoComplete="name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
        <label className="form-label small fw-semibold" htmlFor="email">Email</label>
        <input id="email" type="email" className="form-control mb-3" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <label className="form-label small fw-semibold" htmlFor="role">Role</label>
        <select id="role" className="form-select mb-3" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="driver">Driver</option>
          <option value="manager">Manager</option>
          <option value="admin">Admin</option>
        </select>
        <label className="form-label small fw-semibold" htmlFor="password">Password</label>
        <input id="password" type="password" className="form-control mb-3" required autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <label className="form-label small fw-semibold" htmlFor="confirm">Confirm password</label>
        <input id="confirm" type="password" className="form-control mb-3" required autoComplete="new-password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
        <button className="btn btn-primary w-100 fw-bold" disabled={busy}>{busy ? 'Creating…' : 'Register'}</button>
      </form>
      <p className="small text-muted text-center mt-3 mb-0">Already have an account? <Link to="/login" className="fw-semibold">Login</Link></p>
    </div>
  );
}

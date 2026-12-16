import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { updatePassword } from '../services/authService';
import { useNotification } from '../context/NotificationContext';

export default function ResetPassword() {
  const navigate = useNavigate();
  const { push } = useNotification();
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setError('');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    if (form.password !== form.confirm) return setError('Passwords do not match.');
    setBusy(true);
    try { await updatePassword(form.password); push('Password updated.'); navigate('/dashboard', { replace: true }); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  return (
    <div className="tt-auth-card">
      <h1 className="h4 fw-bold mb-1">Set a new password</h1>
      <p className="text-muted small mb-4">Choose a strong password you have not used before.</p>
      {error && <div className="tt-error-box mb-3">{error}</div>}
      <form onSubmit={submit}>
        <label className="form-label small fw-semibold" htmlFor="rp-pw">New password</label>
        <input id="rp-pw" type="password" className="form-control mb-3" required autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <label className="form-label small fw-semibold" htmlFor="rp-cf">Confirm password</label>
        <input id="rp-cf" type="password" className="form-control mb-3" required autoComplete="new-password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
        <button className="btn btn-primary w-100 fw-bold" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button>
      </form>
      <p className="small text-muted text-center mt-3 mb-0"><Link to="/login" className="fw-semibold">Back to login</Link></p>
    </div>
  );
}

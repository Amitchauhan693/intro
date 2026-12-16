import { useState } from 'react';
import { Link } from 'react-router-dom';
import { resetPassword } from '../services/authService';
import { isSupabaseConfigured } from '../services/supabase';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setMsg(''); setError(''); setBusy(true);
    try {
      await resetPassword(email.trim());
      setMsg(isSupabaseConfigured ? 'If an account exists, a reset link was sent to your email.' : 'Demo mode: your demo password can be changed from Settings after signing in, or use a demo account on the login page.');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  return (
    <div className="tt-auth-card">
      <h1 className="h4 fw-bold mb-1">Forgot password</h1>
      <p className="text-muted small mb-4">We will email you a secure reset link.</p>
      {msg && <div className="alert alert-success small">{msg}</div>}
      {error && <div className="tt-error-box mb-3">{error}</div>}
      <form onSubmit={submit}>
        <label className="form-label small fw-semibold" htmlFor="fp-email">Email</label>
        <input id="fp-email" type="email" className="form-control mb-3" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="btn btn-primary w-100 fw-bold" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
      </form>
      <p className="small text-muted text-center mt-3 mb-0"><Link to="/login" className="fw-semibold">Back to login</Link></p>
    </div>
  );
}

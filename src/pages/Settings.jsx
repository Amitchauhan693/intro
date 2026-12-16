import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { signOut, updatePassword } from '../services/authService';
import { isSupabaseConfigured } from '../services/supabase';
import { resetDb } from '../services/localDb';
import { useNotification } from '../context/NotificationContext';

export default function Settings() {
  const { profile, setSessionProfile } = useAuth();
  const navigate = useNavigate();
  const { push } = useNotification();
  const [pw, setPw] = useState({ next: '', confirm: '' });
  const [pwError, setPwError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const changePassword = async (e) => {
    e.preventDefault(); setPwError('');
    if (pw.next.length < 6) return setPwError('Password must be at least 6 characters.');
    if (pw.next !== pw.confirm) return setPwError('Passwords do not match.');
    setBusy(true);
    try { await updatePassword(pw.next); push('Password updated.'); setPw({ next: '', confirm: '' }); }
    catch (err) { setPwError(err.message); } finally { setBusy(false); }
  };
  const doResetDemo = () => {
    if (isSupabaseConfigured) return;
    resetDb();
    push('Demo data reset to seed records. You will be signed out.');
    signOut().then(() => { setSessionProfile(null); navigate('/login', { replace: true }); });
  };
  const doLogout = async () => { await signOut(); setSessionProfile(null); navigate('/login', { replace: true }); };

  return (
    <div>
      <h1 className="tt-page-title mb-1">Settings</h1>
      <p className="tt-page-sub mb-3">Account, security and connection status.</p>
      <div className="row g-3" style={{ maxWidth: 960 }}>
        <div className="col-md-6">
          <div className="tt-card p-3 h-100">
            <h2 className="h6 fw-bold mb-3">Profile</h2>
            <dl className="row small mb-0">
              <dt className="col-4 text-muted">Name</dt><dd className="col-8">{profile?.full_name || '—'}</dd>
              <dt className="col-4 text-muted">Email</dt><dd className="col-8">{profile?.email || '—'}</dd>
              <dt className="col-4 text-muted">Role</dt><dd className="col-8 text-capitalize">{profile?.role || '—'}</dd>
              <dt className="col-4 text-muted">Backend</dt><dd className="col-8">{isSupabaseConfigured ? 'Supabase (configured)' : 'Local demo store (Supabase not configured)'}</dd>
            </dl>
            <button type="button" className="btn btn-outline-danger btn-sm fw-bold mt-3" onClick={doLogout}>Logout</button>
          </div>
        </div>
        <div className="col-md-6">
          <div className="tt-card p-3 h-100">
            <h2 className="h6 fw-bold mb-3">Change password</h2>
            {pwError && <div className="tt-error-box mb-3">{pwError}</div>}
            <form onSubmit={changePassword}>
              <label className="form-label small fw-semibold">New password</label>
              <input type="password" className="form-control mb-3" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
              <label className="form-label small fw-semibold">Confirm password</label>
              <input type="password" className="form-control mb-3" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
              <button className="btn btn-primary fw-bold" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button>
            </form>
          </div>
        </div>
        <div className="col-12">
          <div className="tt-card p-3">
            <h2 className="h6 fw-bold mb-2">Connection &amp; GPS</h2>
            {isSupabaseConfigured ? (
              <p className="small text-muted mb-0">Supabase is configured. Realtime location updates are enabled, and Row Level Security policies enforce role-based access in PostgreSQL. Hardware GPS devices should POST to the <code>gps-ingest</code> Edge Function (see <code>supabase/functions/</code> in the repo).</p>
            ) : (
              <div>
                <p className="small text-muted">Supabase environment variables are not set, so the app is running in <strong>local demo mode</strong> (data in this browser only). To go live: copy <code>.env.example</code> to <code>.env</code>, add your Supabase URL + publishable/anon key, run <code>supabase/migrations/001_initial_schema.sql</code>, then restart/redeploy.</p>
                {profile?.role === 'admin' && (
                  <>
                    {!confirmReset ? (
                      <button type="button" className="btn btn-warning btn-sm fw-bold" onClick={() => setConfirmReset(true)}>Reset demo data to seed records</button>
                    ) : (
                      <span className="d-inline-flex gap-2 align-items-center">
                        <span className="small fw-bold">Reset all local demo data?</span>
                        <button type="button" className="btn btn-danger btn-sm fw-bold" onClick={doResetDemo}>Yes, reset</button>
                        <button type="button" className="btn btn-light border btn-sm" onClick={() => setConfirmReset(false)}>Cancel</button>
                      </span>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

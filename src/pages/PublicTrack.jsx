import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import { getPublicShipment } from '../services/shipmentService';
import BrandLockup from '../components/Brand';
import Seo from '../components/Seo';

const steps = ['Pending', 'Assigned', 'Picked Up', 'In Transit', 'Delivered'];
const badge = (s) => ({ Pending: 'secondary', Assigned: 'info', 'Picked Up': 'warning text-dark', 'In Transit': 'primary', Delivered: 'success', Delayed: 'danger', Cancelled: 'dark' }[s] || 'secondary');

export default function PublicTrack() {
  const [params] = useSearchParams();
  const [value, setValue] = useState(params.get('q') || '');
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const lookup = async (tn) => {
    if (!tn.trim()) return;
    setLoading(true); setError(''); setResult(null);
    try {
      const s = await getPublicShipment(tn);
      setResult(s);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); setSearched(true); }
  };
  useEffect(() => { if (params.get('q')) lookup(params.get('q')); }, [params]);

  return (
    <div className="tt-auth-wrap" style={{ alignItems: 'start' }}>
      <Seo
        title="Track Your Shipment | ROUTEX – Smart Fleet Management"
        description="Track a ROUTEX shipment by tracking number. Current status, route and expected delivery — safe public information only, no phone numbers or driver details."
        path="/track"
      />
      <div className="w-100" style={{ maxWidth: 620 }}>
        <div className="d-flex justify-content-center mb-3">
          <BrandLockup variant="light" size={54} />
        </div>
        <div className="tt-auth-card">
          <h1 className="h5 fw-bold mb-1">Track your shipment</h1>
          <p className="text-muted small mb-3">Enter the tracking number from your booking. Only safe delivery status is shown — no phone numbers or driver details.</p>
          <form onSubmit={(e) => { e.preventDefault(); lookup(value); }}>
            <div className="input-group">
              <input className="form-control form-control-lg" placeholder="e.g. TT-2026-1001" value={value} onChange={(e) => setValue(e.target.value)} aria-label="Tracking number" />
              <button className="btn btn-primary fw-bold" disabled={loading}><FiSearch className="me-1" />{loading ? 'Searching…' : 'Track'}</button>
            </div>
          </form>
          {error && <div className="tt-error-box mt-3">{error}</div>}
          {searched && !loading && !result && !error && <div className="alert alert-warning small mt-3 mb-0">No shipment found for “{value}”. Check the tracking number and try again.</div>}
          {result && (
            <div className="mt-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div><div className="fw-bold fs-5">{result.tracking_number}</div><div className="text-muted small">Last updated {new Date(result.updated_at).toLocaleString()}</div></div>
                <span className={`badge bg-${badge(result.status)} fs-6`}>{result.status}</span>
              </div>
              <ol className="d-flex flex-wrap gap-2 list-unstyled mb-3" aria-label="Delivery progress">
                {steps.map((s) => {
                  const done = steps.indexOf(s) <= steps.indexOf(result.status);
                  const cancelled = result.status === 'Cancelled';
                  return <li key={s} className={`badge ${cancelled ? 'bg-dark' : done ? 'bg-success' : 'bg-light text-dark border'}`}>{done && !cancelled ? '✓ ' : ''}{s}</li>;
                })}
                {result.status === 'Delayed' && <li className="badge bg-danger">Delayed</li>}
              </ol>
              <dl className="row small mb-0">
                <dt className="col-4 text-muted">Pickup</dt><dd className="col-8">{result.pickup_address}</dd>
                <dt className="col-4 text-muted">Destination</dt><dd className="col-8">{result.destination_address}</dd>
                <dt className="col-4 text-muted">Expected delivery</dt><dd className="col-8">{result.expected_delivery_date ? new Date(result.expected_delivery_date).toLocaleString() : '—'}</dd>
              </dl>
            </div>
          )}
          <p className="small text-muted text-center mt-4 mb-0">Fleet staff? <Link to="/login" className="fw-semibold">Sign in to ROUTEX dashboard</Link></p>
          <p className="rx-tagline text-center mt-3 mb-0" style={{ color: '#4f83ad' }}>Smart routes. Smarter logistics.</p>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { FiNavigation, FiMapPin, FiSquare } from 'react-icons/fi';
import useAuth from '../hooks/useAuth';
import { getDrivers } from '../services/driverService';
import { getTrucks } from '../services/truckService';
import { getShipments } from '../services/shipmentService';
import { pushLocation } from '../services/trackingService';
import MapView from '../components/MapView';
import Loading from '../components/Loading';
import { useNotification } from '../context/NotificationContext';
import { isSupabaseConfigured } from '../services/supabase';

function geoErrorMessage(code) {
  switch (code) {
    case 1: return 'Location permission denied. Allow location access for this site in your browser settings, then try again.';
    case 2: return 'Location is unavailable on this device (GPS signal or network).';
    case 3: return 'Location request timed out. Move outdoors or check your connection and retry.';
    default: return 'Could not get your location.';
  }
}

export default function DriverLocation() {
  const { profile } = useAuth();
  const { push } = useNotification();
  const [drivers, setDrivers] = useState([]);
  const [trucks, setTrucks] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [driverId, setDriverId] = useState(profile?.driver_id || '');
  const [sharing, setSharing] = useState(false);
  const [fix, setFix] = useState(null);
  const [error, setError] = useState('');
  const [lastSent, setLastSent] = useState(null);
  const [loading, setLoading] = useState(true);
  const watchId = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const [d, t, s] = await Promise.all([getDrivers(), getTrucks(), getShipments()]);
        setDrivers(d); setTrucks(t); setShipments(s);
        if (!profile?.driver_id && d.length === 1) setDriverId(d[0].id);
      } catch (e) { setError(e.message); } finally { setLoading(false); }
    })();
    return () => { if (watchId.current != null) navigator.geolocation?.clearWatch(watchId.current); };
  }, [profile]);

  const driver = drivers.find((d) => d.id === driverId);
  const truck = trucks.find((t) => t.id === driver?.assigned_truck_id) || trucks.find((t) => t.assigned_driver_id === driverId);
  const activeShipment = shipments.find((s) => s.driver_id === driverId && !['Delivered', 'Cancelled'].includes(s.status));

  const start = () => {
    setError('');
    if (!navigator.geolocation) { setError('Geolocation is not supported by this browser/device.'); return; }
    if (!driverId) { setError('Select your driver profile first (or sign in with a linked driver account).'); return; }
    setSharing(true);
    watchId.current = navigator.geolocation.watchPosition(
      async (pos) => {
        const { latitude, longitude, speed, heading } = pos.coords;
        const speedKmh = speed != null ? Math.round(speed * 3.6) : null;
        setFix({ latitude, longitude, speed: speedKmh, accuracy: Math.round(pos.coords.accuracy || 0) });
        try {
          const saved = await pushLocation({ truckId: truck?.id || null, driverId, latitude, longitude, speed: speedKmh, heading, simulated: false });
          setLastSent(saved.recorded_at || new Date().toISOString());
        } catch (e) { setError(`Location captured but could not be sent: ${e.message}`); }
      },
      (err) => {
        if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current);
        watchId.current = null;
        setError(geoErrorMessage(err.code));
        setSharing(false);
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
    );
  };
  const stop = () => {
    if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current);
    watchId.current = null;
    setSharing(false);
    push('Location sharing stopped.');
  };
  const sendOnce = () => {
    setError('');
    if (!navigator.geolocation) { setError('Geolocation is not supported by this browser/device.'); return; }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude, speed, heading } = pos.coords;
        const speedKmh = speed != null ? Math.round(speed * 3.6) : null;
        setFix({ latitude, longitude, speed: speedKmh, accuracy: Math.round(pos.coords.accuracy || 0) });
        try {
          const saved = await pushLocation({ truckId: truck?.id || null, driverId, latitude, longitude, speed: speedKmh, heading, simulated: false });
          setLastSent(saved.recorded_at || new Date().toISOString());
          push('Location sent to dispatch.');
        } catch (e) { setError(e.message); }
      },
      (err) => setError(geoErrorMessage(err.code)),
      { enableHighAccuracy: true, timeout: 20000 },
    );
  };

  if (loading) return <Loading label="Loading driver profile…" />;

  return (
    <div>
      <h1 className="tt-page-title mb-1">Share My Location</h1>
      <p className="tt-page-sub mb-3">Real device GPS — your position is sent to {isSupabaseConfigured ? 'Supabase (visible live on the ops map)' : 'the local demo store (visible on Live Tracking in this browser)'}. Nothing is simulated here.</p>
      {error && <div className="tt-error-box mb-3" role="alert">{error}</div>}
      <div className="row g-3">
        <div className="col-lg-5">
          <div className="tt-card p-3">
            <label className="form-label small fw-semibold" htmlFor="drv-select">Driver profile</label>
            <select id="drv-select" className="form-select mb-3" value={driverId} onChange={(e) => setDriverId(e.target.value)} disabled={sharing}>
              <option value="">Select driver…</option>
              {drivers.map((d) => <option key={d.id} value={d.id}>{d.full_name}</option>)}
            </select>
            <dl className="row small mb-3">
              <dt className="col-5 text-muted">Assigned truck</dt><dd className="col-7">{truck ? `${truck.registration_number} — ${truck.name}` : 'Unassigned'}</dd>
              <dt className="col-5 text-muted">Active shipment</dt><dd className="col-7">{activeShipment ? `${activeShipment.tracking_number} (${activeShipment.status})` : 'None'}</dd>
              <dt className="col-5 text-muted">Pickup → Destination</dt><dd className="col-7">{activeShipment ? `${activeShipment.pickup_address} → ${activeShipment.destination_address}` : '—'}</dd>
            </dl>
            <div className="d-grid gap-2">
              {!sharing ? (
                <button type="button" className="btn btn-success fw-bold py-2" onClick={start}><FiNavigation className="me-1" /> Start sharing live GPS</button>
              ) : (
                <button type="button" className="btn btn-danger fw-bold py-2" onClick={stop}><FiSquare className="me-1" /> Stop sharing</button>
              )}
              <button type="button" className="btn btn-outline-primary fw-bold" onClick={sendOnce} disabled={sharing}>Send one location now</button>
            </div>
            <div className="tt-gps-panel mt-3 small">
              <div className="fw-bold mb-1"><FiMapPin className="me-1" /> Current fix</div>
              {fix ? (
                <div>
                  <div>Latitude: <strong>{fix.latitude.toFixed(6)}</strong></div>
                  <div>Longitude: <strong>{fix.longitude.toFixed(6)}</strong></div>
                  <div>Speed: <strong>{fix.speed != null ? `${fix.speed} km/h` : '—'}</strong> • Accuracy: <strong>±{fix.accuracy} m</strong></div>
                  <div className="text-muted mt-1">{sharing ? 'Sharing continuously…' : 'Last fix received.'}{lastSent ? ` Last sent: ${new Date(lastSent).toLocaleTimeString()}` : ''}</div>
                </div>
              ) : <div className="text-muted">No fix yet. Tap “Start sharing” and allow location permission.</div>}
            </div>
          </div>
        </div>
        <div className="col-lg-7">
          {fix ? (
            <MapView positions={[{ truck_id: truck?.id || 'me', latitude: fix.latitude, longitude: fix.longitude, speed: fix.speed, recorded_at: new Date().toISOString(), simulated: false }]} trucksById={truck ? { [truck.id]: truck } : {}} height={420} />
          ) : (
            <div className="tt-card tt-empty" style={{ minHeight: 320 }}>Your live position will appear here once GPS sharing starts.</div>
          )}
        </div>
      </div>
    </div>
  );
}

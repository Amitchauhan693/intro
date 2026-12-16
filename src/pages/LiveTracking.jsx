import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiRefreshCw, FiNavigation } from 'react-icons/fi';
import MapView from '../components/MapView';
import Loading from '../components/Loading';
import { getTrucks } from '../services/truckService';
import { getDrivers } from '../services/driverService';
import { getShipments } from '../services/shipmentService';
import { getTruckHistory } from '../services/trackingService';
import useTracking from '../hooks/useTracking';
import useAuth from '../hooks/useAuth';
import { isSupabaseConfigured } from '../services/supabase';

function ageLabel(iso) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  return `${Math.round(hrs / 24)} day(s) ago`;
}

export default function LiveTracking() {
  const { profile } = useAuth();
  const [params] = useSearchParams();
  const [trucks, setTrucks] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [history, setHistory] = useState([]);
  const [query, setQuery] = useState(params.get('q') || '');
  const [statusFilter, setStatusFilter] = useState('All');
  const [error, setError] = useState('');
  const { positions, loading, reload } = useTracking();

  useEffect(() => {
    let on = true;
    (async () => {
      try {
        const [t, d, s] = await Promise.all([getTrucks(), getDrivers(), getShipments()]);
        if (on) { setTrucks(t); setDrivers(d); setShipments(s); }
      } catch (e) { if (on) setError(e.message); }
    })();
    return () => { on = false; };
  }, []);

  useEffect(() => {
    if (!selectedId) { setHistory([]); return undefined; }
    let on = true;
    // Debounce: realtime pings can arrive frequently while driving; refetch
    // route history at most ~1s after the positions settle.
    const timer = setTimeout(() => {
      getTruckHistory(selectedId, 80).then((h) => { if (on) setHistory(h); }).catch(() => {});
    }, 800);
    return () => { on = false; clearTimeout(timer); };
  }, [selectedId, positions]);

  const trucksById = useMemo(() => Object.fromEntries(trucks.map((t) => [t.id, t])), [trucks]);
  const posByTruck = useMemo(() => Object.fromEntries(positions.map((p) => [p.truck_id, p])), [positions]);
  const visibleTrucks = trucks
    .filter((t) => (profile?.role !== 'driver' || !profile?.driver_id || t.assigned_driver_id === profile.driver_id))
    .filter((t) => statusFilter === 'All' || t.status === statusFilter)
    .filter((t) => !query || t.registration_number.toLowerCase().includes(query.toLowerCase()) || (t.name || '').toLowerCase().includes(query.toLowerCase()));
  const visiblePositions = positions.filter((p) => visibleTrucks.some((t) => t.id === p.truck_id));
  const selected = selectedId ? trucksById[selectedId] : null;
  const selectedPos = selectedId ? posByTruck[selectedId] : null;
  const selectedShipment = selectedId ? shipments.find((s) => s.truck_id === selectedId && !['Delivered', 'Cancelled'].includes(s.status)) : null;
  const anySimulated = positions.some((p) => p.simulated);

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
        <div>
          <h1 className="tt-page-title">Live Tracking</h1>
          <p className="tt-page-sub mb-0">
            {isSupabaseConfigured ? 'Positions arrive via Supabase Realtime.' : 'Demo mode: seeded positions are simulated (labelled). Drivers can share real GPS from “Share My Location”.'}
          </p>
        </div>
        <button type="button" className="btn btn-light border btn-sm fw-bold" onClick={reload}><FiRefreshCw className="me-1" /> Refresh</button>
      </div>
      {(anySimulated || !isSupabaseConfigured) && (
        <div className="alert alert-warning small fw-semibold py-2">Simulated/demo positions are clearly labelled below — they are <strong>not</strong> live GPS hardware data.</div>
      )}
      {error && <div className="tt-error-box mb-3">{error}</div>}
      <div className="tt-toolbar tt-card p-3 mb-3 no-print">
        <input className="form-control" placeholder="Search registration number…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search trucks" style={{ minWidth: 220 }} />
        <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
          <option>All</option><option>Active</option><option>Idle</option><option>Offline</option><option>Maintenance</option>
        </select>
        <span className="text-muted small">{visibleTrucks.length} truck(s) • {visiblePositions.length} with a position</span>
      </div>

      <div className="row g-3">
        <div className="col-lg-8">
          {loading && trucks.length === 0 ? <Loading label="Loading map positions…" /> : (
            <MapView positions={visiblePositions} trucksById={trucksById} selectedTruckId={selectedId} onSelect={setSelectedId} history={selectedId ? history : []} height={520} />
          )}
        </div>
        <div className="col-lg-4">
          <div className="tt-card p-3 mb-3">
            <h2 className="h6 fw-bold mb-2">Trucks</h2>
            <div className="overflow-auto" style={{ maxHeight: 250 }}>
              {visibleTrucks.map((t) => {
                const p = posByTruck[t.id];
                return (
                  <button key={t.id} type="button" className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center border-0 border-top px-1 py-2 w-100 text-start ${selectedId === t.id ? 'active' : ''}`} onClick={() => setSelectedId(t.id)}>
                    <span>
                      <span className="fw-semibold d-block small">{t.registration_number}</span>
                      <span className="text-muted small">{t.name} • {p ? ageLabel(p.recorded_at) : 'no position'}</span>
                    </span>
                    <span className={`badge bg-${t.status === 'Active' ? 'success' : t.status === 'Idle' ? 'warning text-dark' : 'secondary'}`}>{t.status}</span>
                  </button>
                );
              })}
              {visibleTrucks.length === 0 && <div className="tt-empty py-3">No trucks match.</div>}
            </div>
          </div>
          <div className="tt-card p-3">
            <h2 className="h6 fw-bold mb-2"><FiNavigation className="me-1" /> Truck details</h2>
            {!selected ? <p className="text-muted small mb-0">Select a truck marker or row to view details, pickup/destination and route history.</p> : (
              <div className="small">
                <div className="fw-bold fs-6">{selected.registration_number}</div>
                <div className="text-muted mb-2">{selected.name} • {selected.brand} {selected.model} • {selected.type}</div>
                <dl className="row mb-0">
                  <dt className="col-5 text-muted">Status</dt><dd className="col-7">{selected.status}</dd>
                  <dt className="col-5 text-muted">Driver</dt><dd className="col-7">{drivers.find((d) => d.id === selected.assigned_driver_id)?.full_name || 'Unassigned'}</dd>
                  <dt className="col-5 text-muted">Latitude</dt><dd className="col-7">{selectedPos ? Number(selectedPos.latitude).toFixed(5) : '—'}</dd>
                  <dt className="col-5 text-muted">Longitude</dt><dd className="col-7">{selectedPos ? Number(selectedPos.longitude).toFixed(5) : '—'}</dd>
                  <dt className="col-5 text-muted">Speed</dt><dd className="col-7">{selectedPos?.speed != null ? `${selectedPos.speed} km/h` : '—'}</dd>
                  <dt className="col-5 text-muted">Last update</dt><dd className="col-7">{selectedPos ? `${new Date(selectedPos.recorded_at).toLocaleString()} (${ageLabel(selectedPos.recorded_at)})` : '—'}</dd>
                  <dt className="col-5 text-muted">Source</dt><dd className="col-7">{selectedPos ? (selectedPos.simulated ? 'Simulated demo position' : 'Device / hardware GPS') : '—'}</dd>
                  <dt className="col-5 text-muted">Pickup</dt><dd className="col-7">{selectedShipment?.pickup_address || '—'}</dd>
                  <dt className="col-5 text-muted">Destination</dt><dd className="col-7">{selectedShipment?.destination_address || '—'}</dd>
                  <dt className="col-5 text-muted">Shipment</dt><dd className="col-7">{selectedShipment ? `${selectedShipment.tracking_number} (${selectedShipment.status})` : 'None active'}</dd>
                </dl>
                {history.length > 0 && <div className="text-muted mt-2">Route history: {history.length} point(s) drawn on the map.</div>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

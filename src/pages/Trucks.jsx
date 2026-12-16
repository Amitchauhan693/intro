import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiEdit2, FiTrash2, FiMapPin } from 'react-icons/fi';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import Loading from '../components/Loading';
import { getTrucks, deleteTruck } from '../services/truckService';
import { getDrivers } from '../services/driverService';
import { useNotification } from '../context/NotificationContext';
import useAuth from '../hooks/useAuth';

const badge = (s) => ({ Active: 'success', Idle: 'warning text-dark', Offline: 'secondary', Maintenance: 'danger' }[s] || 'secondary');
const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString() : '—');
const expiryBadge = (iso) => {
  if (!iso) return null;
  const days = Math.round((new Date(iso) - Date.now()) / 864e5);
  if (days < 0) return <span className="badge bg-danger ms-1">expired</span>;
  if (days <= 30) return <span className="badge bg-warning text-dark ms-1">≤30d</span>;
  return null;
};

export default function Trucks() {
  const { isManager } = useAuth();
  const { push } = useNotification();
  const [trucks, setTrucks] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [t, d] = await Promise.all([getTrucks(), getDrivers()]);
      setTrucks(t); setDrivers(d); setError('');
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => trucks.filter((t) =>
    (status === 'All' || t.status === status) &&
    (!query || `${t.registration_number} ${t.name} ${t.brand} ${t.model}`.toLowerCase().includes(query.toLowerCase()))), [trucks, query, status]);

  const doDelete = async () => {
    setBusy(true);
    try { await deleteTruck(confirmDelete.id); push(`Truck ${confirmDelete.registration_number} deleted.`); setConfirmDelete(null); load(); }
    catch (e) { push(e.message, 'danger'); }
    finally { setBusy(false); }
  };

  const columns = [
    { key: 'registration_number', label: 'Registration', render: (r) => <span className="fw-bold">{r.registration_number}</span> },
    { key: 'name', label: 'Truck', render: (r) => <span><span className="d-block fw-semibold">{r.name}</span><span className="text-muted small">{r.brand} {r.model} • {r.type}</span></span> },
    { key: 'capacity', label: 'Capacity', render: (r) => `${Number(r.capacity || 0).toLocaleString()} kg` },
    { key: 'fuel_type', label: 'Fuel' },
    { key: 'status', label: 'Status', render: (r) => <span className={`badge bg-${badge(r.status)}`}>{r.status}</span> },
    { key: 'assigned_driver_id', label: 'Driver', render: (r) => drivers.find((d) => d.id === r.assigned_driver_id)?.full_name || 'Unassigned' },
    { key: 'insurance_expiry', label: 'Insurance', render: (r) => <span>{fmtDate(r.insurance_expiry)}{expiryBadge(r.insurance_expiry)}</span> },
    { key: 'registration_expiry', label: 'Registration Expiry', render: (r) => <span>{fmtDate(r.registration_expiry)}{expiryBadge(r.registration_expiry)}</span> },
    ...(isManager ? [{
      key: 'actions', label: 'Actions',
      render: (r) => (
        <span className="d-flex gap-1" onClick={(e) => e.stopPropagation()}>
          <Link to={`/trucks/new?edit=${r.id}`} className="btn btn-sm btn-outline-primary" title="Edit"><FiEdit2 /></Link>
          <Link to={`/live-tracking?q=${encodeURIComponent(r.registration_number)}`} className="btn btn-sm btn-outline-secondary" title="Track"><FiMapPin /></Link>
          <button type="button" className="btn btn-sm btn-outline-danger" title="Delete" onClick={() => setConfirmDelete(r)}><FiTrash2 /></button>
        </span>
      ),
    }] : []),
  ];

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
        <div><h1 className="tt-page-title">Trucks</h1><p className="tt-page-sub mb-0">{trucks.length} vehicle(s) in fleet</p></div>
        {isManager && <Link to="/trucks/new" className="btn btn-primary btn-sm fw-bold"><FiPlus className="me-1" /> Add Truck</Link>}
      </div>
      {error && <div className="tt-error-box mb-3">{error}</div>}
      <div className="tt-toolbar tt-card p-3 mb-3 no-print">
        <input className="form-control" placeholder="Search registration, brand, model…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search trucks" style={{ minWidth: 240 }} />
        <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option>All</option><option>Active</option><option>Idle</option><option>Offline</option><option>Maintenance</option>
        </select>
      </div>
      <div className="tt-card p-2 p-md-3">
        {loading ? <Loading label="Loading trucks…" /> : <DataTable columns={columns} rows={filtered} emptyText="No trucks found. Add your first truck to get started." />}
      </div>
      <Modal show={!!confirmDelete} title="Delete truck" onClose={() => setConfirmDelete(null)}>
        <p>Delete truck <strong>{confirmDelete?.registration_number}</strong>? Assignments referencing it will be cleared.</p>
        <div className="d-flex justify-content-end gap-2">
          <button type="button" className="btn btn-light border" onClick={() => setConfirmDelete(null)}>Cancel</button>
          <button type="button" className="btn btn-danger fw-bold" disabled={busy} onClick={doDelete}>{busy ? 'Deleting…' : 'Delete'}</button>
        </div>
      </Modal>
    </div>
  );
}

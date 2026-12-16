import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiEdit2, FiTrash2, FiMapPin } from 'react-icons/fi';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import Loading from '../components/Loading';
import { getShipments, deleteShipment, updateShipment } from '../services/shipmentService';
import { getTrucks } from '../services/truckService';
import { getDrivers } from '../services/driverService';
import { useNotification } from '../context/NotificationContext';
import useAuth from '../hooks/useAuth';

export const SHIPMENT_STATUSES = ['Pending', 'Assigned', 'Picked Up', 'In Transit', 'Delivered', 'Delayed', 'Cancelled'];
const badge = (s) => ({ Pending: 'secondary', Assigned: 'info', 'Picked Up': 'warning text-dark', 'In Transit': 'primary', Delivered: 'success', Delayed: 'danger', Cancelled: 'dark' }[s] || 'secondary');

export default function Shipments() {
  const { isManager, profile } = useAuth();
  const { push } = useNotification();
  const [shipments, setShipments] = useState([]);
  const [trucks, setTrucks] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [selected, setSelected] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [s, t, d] = await Promise.all([getShipments(), getTrucks(), getDrivers()]);
      const visible = profile?.role === 'driver' && profile?.driver_id ? s.filter((x) => x.driver_id === profile.driver_id) : s;
      setShipments(visible); setTrucks(t); setDrivers(d); setError('');
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [profile]);

  const filtered = useMemo(() => shipments.filter((s) =>
    (status === 'All' || s.status === status) &&
    (!query || `${s.tracking_number} ${s.customer_name}`.toLowerCase().includes(query.toLowerCase()))), [shipments, query, status]);

  const changeStatus = async (row, next) => {
    try { await updateShipment(row.id, { status: next }); push(`Shipment ${row.tracking_number} → ${next}`); load(); }
    catch (e) { push(e.message, 'danger'); }
  };
  const doDelete = async () => {
    setBusy(true);
    try { await deleteShipment(confirmDelete.id); push(`Shipment ${confirmDelete.tracking_number} deleted.`); setConfirmDelete(null); load(); }
    catch (e) { push(e.message, 'danger'); } finally { setBusy(false); }
  };

  const truckReg = (id) => trucks.find((t) => t.id === id)?.registration_number || '—';
  const driverName = (id) => drivers.find((d) => d.id === id)?.full_name || '—';

  const columns = [
    { key: 'tracking_number', label: 'Tracking No.', render: (r) => <span className="fw-bold">{r.tracking_number}</span> },
    { key: 'customer_name', label: 'Customer', render: (r) => <span>{r.customer_name}<span className="text-muted small d-block">{r.customer_phone}</span></span> },
    { key: 'route', label: 'Route', render: (r) => <span className="small">{r.pickup_address} → {r.destination_address}</span> },
    { key: 'expected_delivery_date', label: 'Expected', render: (r) => <span className="small">{r.expected_delivery_date ? new Date(r.expected_delivery_date).toLocaleDateString() : '—'}</span> },
    { key: 'truck_id', label: 'Truck / Driver', render: (r) => <span className="small">{truckReg(r.truck_id)}<span className="text-muted d-block">{driverName(r.driver_id)}</span></span> },
    { key: 'status', label: 'Status', render: (r) => <span className={`badge bg-${badge(r.status)}`}>{r.status}</span> },
    {
      key: 'actions', label: 'Actions',
      render: (r) => (
        <span className="d-flex gap-1 flex-nowrap" onClick={(e) => e.stopPropagation()}>
          <Link to={`/track?q=${encodeURIComponent(r.tracking_number)}`} className="btn btn-sm btn-outline-secondary" title="Public tracking"><FiMapPin /></Link>
          {isManager && <Link to={`/shipments/new?edit=${r.id}`} className="btn btn-sm btn-outline-primary" title="Edit"><FiEdit2 /></Link>}
          {isManager && <button type="button" className="btn btn-sm btn-outline-danger" title="Delete" onClick={() => setConfirmDelete(r)}><FiTrash2 /></button>}
        </span>
      ),
    },
  ];

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
        <div><h1 className="tt-page-title">Shipments</h1><p className="tt-page-sub mb-0">{shipments.length} shipment(s)</p></div>
        {isManager && <Link to="/shipments/new" className="btn btn-primary btn-sm fw-bold"><FiPlus className="me-1" /> New Shipment</Link>}
      </div>
      {error && <div className="tt-error-box mb-3">{error}</div>}
      <div className="tt-toolbar tt-card p-3 mb-3 no-print">
        <input className="form-control" placeholder="Search tracking number / customer…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search shipments" style={{ minWidth: 240 }} />
        <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option>All</option>{SHIPMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="tt-card p-2 p-md-3">
        {loading ? <Loading label="Loading shipments…" /> : <DataTable columns={columns} rows={filtered} emptyText="No shipments found." onRowClick={(r) => setSelected(r)} />}
      </div>

      <Modal show={!!selected} title={selected ? `Shipment ${selected.tracking_number}` : ''} onClose={() => setSelected(null)} size="modal-lg">
        {selected && (
          <div>
            <dl className="row small mb-3">
              <dt className="col-4 text-muted">Customer</dt><dd className="col-8">{selected.customer_name} • {selected.customer_phone}</dd>
              <dt className="col-4 text-muted">Pickup</dt><dd className="col-8">{selected.pickup_address}</dd>
              <dt className="col-4 text-muted">Destination</dt><dd className="col-8">{selected.destination_address}</dd>
              <dt className="col-4 text-muted">Pickup date</dt><dd className="col-8">{selected.pickup_date ? new Date(selected.pickup_date).toLocaleString() : '—'}</dd>
              <dt className="col-4 text-muted">Expected delivery</dt><dd className="col-8">{selected.expected_delivery_date ? new Date(selected.expected_delivery_date).toLocaleString() : '—'}</dd>
              <dt className="col-4 text-muted">Truck</dt><dd className="col-8">{truckReg(selected.truck_id)}</dd>
              <dt className="col-4 text-muted">Driver</dt><dd className="col-8">{driverName(selected.driver_id)}</dd>
              <dt className="col-4 text-muted">Created</dt><dd className="col-8">{new Date(selected.created_at).toLocaleString()}</dd>
            </dl>
            <label className="form-label small fw-semibold" htmlFor="ship-status">Update delivery status</label>
            <div className="d-flex gap-2 flex-wrap" id="ship-status">
              {SHIPMENT_STATUSES.map((s) => (
                <button key={s} type="button" className={`btn btn-sm ${selected.status === s ? 'btn-primary' : 'btn-light border'}`} onClick={() => { changeStatus(selected, s); setSelected({ ...selected, status: s }); }}>{s}</button>
              ))}
            </div>
            <div className="mt-3">
              <Link to={`/track?q=${encodeURIComponent(selected.tracking_number)}`} className="btn btn-outline-secondary btn-sm fw-bold">Open public tracking page</Link>
              {isManager && <Link to={`/shipments/new?edit=${selected.id}`} className="btn btn-outline-primary btn-sm fw-bold ms-2">Edit shipment</Link>}
            </div>
          </div>
        )}
      </Modal>

      <Modal show={!!confirmDelete} title="Delete shipment" onClose={() => setConfirmDelete(null)}>
        <p>Delete shipment <strong>{confirmDelete?.tracking_number}</strong>?</p>
        <div className="d-flex justify-content-end gap-2">
          <button type="button" className="btn btn-light border" onClick={() => setConfirmDelete(null)}>Cancel</button>
          <button type="button" className="btn btn-danger fw-bold" disabled={busy} onClick={doDelete}>{busy ? 'Deleting…' : 'Delete'}</button>
        </div>
      </Modal>
    </div>
  );
}

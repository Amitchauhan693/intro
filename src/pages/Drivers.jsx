import { useEffect, useMemo, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import Loading from '../components/Loading';
import { getDrivers, createDriver, updateDriver, deleteDriver } from '../services/driverService';
import { getTrucks } from '../services/truckService';
import { useNotification } from '../context/NotificationContext';
import useAuth from '../hooks/useAuth';

const badge = (s) => ({ Active: 'success', Available: 'info', 'On Duty': 'primary', 'On Leave': 'warning text-dark', Suspended: 'danger' }[s] || 'secondary');
const toDateInput = (iso) => (iso ? new Date(iso).toISOString().slice(0, 10) : '');
const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString() : '—');
const empty = { full_name: '', email: '', phone: '', license_number: '', license_expiry: '', address: '', assigned_truck_id: '', status: 'Available' };

export default function Drivers() {
  const { isManager } = useAuth();
  const { push } = useNotification();
  const [drivers, setDrivers] = useState([]);
  const [trucks, setTrucks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = async () => {
    setLoading(true);
    try { const [d, t] = await Promise.all([getDrivers(), getTrucks()]); setDrivers(d); setTrucks(t); setError(''); }
    catch (e) { setError(e.message); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => drivers.filter((d) =>
    (status === 'All' || d.status === status) &&
    (!query || `${d.full_name} ${d.email} ${d.phone} ${d.license_number}`.toLowerCase().includes(query.toLowerCase()))), [drivers, query, status]);

  const openAdd = () => { setEditing({}); setForm(empty); setFormError(''); };
  const openEdit = (d) => { setEditing(d); setForm({ ...empty, ...d, assigned_truck_id: d.assigned_truck_id || '', license_expiry: toDateInput(d.license_expiry) }); setFormError(''); };

  const submit = async (e) => {
    e.preventDefault(); setFormError('');
    if (!form.full_name.trim()) return setFormError('Full name is required.');
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) return setFormError('Enter a valid email address, or leave it blank.');
    const payload = { ...form, assigned_truck_id: form.assigned_truck_id || null, license_expiry: form.license_expiry ? new Date(`${form.license_expiry}T00:00:00`).toISOString() : null };
    setBusy(true);
    try {
      if (editing?.id) { await updateDriver(editing.id, payload); push('Driver updated.'); }
      else { await createDriver(payload); push('Driver added.'); }
      setEditing(null); load();
    } catch (err) { setFormError(err.message); } finally { setBusy(false); }
  };
  const doDelete = async () => {
    setBusy(true);
    try { await deleteDriver(confirmDelete.id); push(`Driver ${confirmDelete.full_name} deleted.`); setConfirmDelete(null); load(); }
    catch (e) { push(e.message, 'danger'); } finally { setBusy(false); }
  };

  const columns = [
    { key: 'full_name', label: 'Driver', render: (r) => <span><span className="fw-bold d-block">{r.full_name}</span><span className="text-muted small">{r.email}</span></span> },
    { key: 'phone', label: 'Phone' },
    { key: 'license_number', label: 'License', render: (r) => <span>{r.license_number || '—'}<span className="text-muted small d-block">exp {fmtDate(r.license_expiry)}</span></span> },
    { key: 'assigned_truck_id', label: 'Assigned Truck', render: (r) => trucks.find((t) => t.id === r.assigned_truck_id)?.registration_number || 'Unassigned' },
    { key: 'status', label: 'Status', render: (r) => <span className={`badge bg-${badge(r.status)}`}>{r.status}</span> },
    ...(isManager ? [{
      key: 'actions', label: 'Actions',
      render: (r) => (
        <span className="d-flex gap-1" onClick={(e) => e.stopPropagation()}>
          <button type="button" className="btn btn-sm btn-outline-primary" title="Edit" onClick={() => openEdit(r)}><FiEdit2 /></button>
          <button type="button" className="btn btn-sm btn-outline-danger" title="Delete" onClick={() => setConfirmDelete(r)}><FiTrash2 /></button>
        </span>
      ),
    }] : []),
  ];

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
        <div><h1 className="tt-page-title">Drivers</h1><p className="tt-page-sub mb-0">{drivers.length} driver(s) • {drivers.filter((d) => d.status === 'Active').length} active</p></div>
        {isManager && <button type="button" className="btn btn-primary btn-sm fw-bold" onClick={openAdd}><FiPlus className="me-1" /> Add Driver</button>}
      </div>
      {error && <div className="tt-error-box mb-3">{error}</div>}
      <div className="tt-toolbar tt-card p-3 mb-3 no-print">
        <input className="form-control" placeholder="Search name, email, phone, license…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search drivers" style={{ minWidth: 240 }} />
        <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option>All</option><option>Active</option><option>Available</option><option>On Duty</option><option>On Leave</option><option>Suspended</option>
        </select>
      </div>
      <div className="tt-card p-2 p-md-3">
        {loading ? <Loading label="Loading drivers…" /> : <DataTable columns={columns} rows={filtered} emptyText="No drivers found." />}
      </div>

      <Modal show={editing !== null} title={editing?.id ? 'Edit Driver' : 'Add Driver'} onClose={() => setEditing(null)} size="modal-lg">
        {formError && <div className="tt-error-box mb-3">{formError}</div>}
        <form onSubmit={submit} noValidate>
          <div className="row g-3">
            <div className="col-md-6"><label className="form-label small fw-semibold">Full Name *</label><input className="form-control" required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">Status</label><select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>Available</option><option>Active</option><option>On Duty</option><option>On Leave</option><option>Suspended</option></select></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">Email</label><input type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">Phone</label><input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">License Number</label><input className="form-control" value={form.license_number} onChange={(e) => setForm({ ...form, license_number: e.target.value })} /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">License Expiry</label><input type="date" className="form-control" value={form.license_expiry} onChange={(e) => setForm({ ...form, license_expiry: e.target.value })} /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">Assigned Truck</label><select className="form-select" value={form.assigned_truck_id} onChange={(e) => setForm({ ...form, assigned_truck_id: e.target.value })}><option value="">Unassigned</option>{trucks.map((t) => <option key={t.id} value={t.id}>{t.registration_number} — {t.name}</option>)}</select></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">Address</label><input className="form-control" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          </div>
          <div className="d-flex justify-content-end gap-2 mt-4">
            <button type="button" className="btn btn-light border" onClick={() => setEditing(null)}>Cancel</button>
            <button className="btn btn-primary fw-bold" disabled={busy}>{busy ? 'Saving…' : 'Save driver'}</button>
          </div>
        </form>
      </Modal>

      <Modal show={!!confirmDelete} title="Delete driver" onClose={() => setConfirmDelete(null)}>
        <p>Delete driver <strong>{confirmDelete?.full_name}</strong>?</p>
        <div className="d-flex justify-content-end gap-2">
          <button type="button" className="btn btn-light border" onClick={() => setConfirmDelete(null)}>Cancel</button>
          <button type="button" className="btn btn-danger fw-bold" disabled={busy} onClick={doDelete}>{busy ? 'Deleting…' : 'Delete'}</button>
        </div>
      </Modal>
    </div>
  );
}

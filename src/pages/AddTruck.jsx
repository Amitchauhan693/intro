import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { createTruck, updateTruck, getTrucks } from '../services/truckService';
import { getDrivers } from '../services/driverService';
import { useNotification } from '../context/NotificationContext';
import Loading from '../components/Loading';

const empty = { registration_number: '', name: '', type: 'Container', brand: '', model: '', capacity: '', fuel_type: 'Diesel', insurance_expiry: '', registration_expiry: '', status: 'Idle', assigned_driver_id: '' };
const toDateInput = (iso) => (iso ? new Date(iso).toISOString().slice(0, 10) : '');

export default function AddTruck() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const editId = params.get('edit');
  const { push } = useNotification();
  const [form, setForm] = useState(empty);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(!!editId);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setDrivers(await getDrivers());
        if (editId) {
          const trucks = await getTrucks();
          const t = trucks.find((x) => x.id === editId);
          if (!t) throw new Error('Truck not found.');
          setForm({ ...empty, ...t, capacity: t.capacity ?? '', assigned_driver_id: t.assigned_driver_id || '', insurance_expiry: toDateInput(t.insurance_expiry), registration_expiry: toDateInput(t.registration_expiry) });
        }
      } catch (e) { setError(e.message); }
      finally { setLoading(false); }
    })();
  }, [editId]);

  const submit = async (e) => {
    e.preventDefault(); setError('');
    if (!form.registration_number.trim() || !form.name.trim()) return setError('Registration number and truck name are required.');
    setBusy(true);
    const payload = {
      ...form,
      registration_number: form.registration_number.trim().toUpperCase(),
      capacity: form.capacity === '' ? null : Number(form.capacity),
      assigned_driver_id: form.assigned_driver_id || null,
      insurance_expiry: form.insurance_expiry ? new Date(`${form.insurance_expiry}T00:00:00`).toISOString() : null,
      registration_expiry: form.registration_expiry ? new Date(`${form.registration_expiry}T00:00:00`).toISOString() : null,
    };
    try {
      if (editId) { await updateTruck(editId, payload); push('Truck updated.'); }
      else { await createTruck(payload); push('Truck added.'); }
      navigate('/trucks');
    } catch (err) { setError(err.message || 'Could not save truck.'); }
    finally { setBusy(false); }
  };

  if (loading) return <Loading label="Loading truck…" />;
  const f = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  return (
    <div>
      <h1 className="tt-page-title mb-1">{editId ? 'Edit Truck' : 'Add Truck'}</h1>
      <p className="tt-page-sub mb-3"><Link to="/trucks">Back to trucks</Link></p>
      {error && <div className="tt-error-box mb-3">{error}</div>}
      <div className="tt-card p-3 p-md-4" style={{ maxWidth: 820 }}>
        <form onSubmit={submit} noValidate>
          <div className="row g-3">
            <div className="col-md-6"><label className="form-label small fw-semibold">Registration Number *</label><input className="form-control" required value={form.registration_number} onChange={(e) => f('registration_number', e.target.value)} placeholder="MH 12 AB 4521" /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">Truck Name *</label><input className="form-control" required value={form.name} onChange={(e) => f('name', e.target.value)} placeholder="Tata Signa 5530" /></div>
            <div className="col-md-4"><label className="form-label small fw-semibold">Truck Type</label><select className="form-select" value={form.type} onChange={(e) => f('type', e.target.value)}><option>Container</option><option>Flatbed</option><option>Tanker</option><option>Open Body</option><option>Refrigerated</option></select></div>
            <div className="col-md-4"><label className="form-label small fw-semibold">Brand</label><input className="form-control" value={form.brand} onChange={(e) => f('brand', e.target.value)} /></div>
            <div className="col-md-4"><label className="form-label small fw-semibold">Model</label><input className="form-control" value={form.model} onChange={(e) => f('model', e.target.value)} /></div>
            <div className="col-md-4"><label className="form-label small fw-semibold">Capacity (kg)</label><input type="number" min="0" className="form-control" value={form.capacity} onChange={(e) => f('capacity', e.target.value)} /></div>
            <div className="col-md-4"><label className="form-label small fw-semibold">Fuel Type</label><select className="form-select" value={form.fuel_type} onChange={(e) => f('fuel_type', e.target.value)}><option>Diesel</option><option>Petrol</option><option>CNG</option><option>Electric</option><option>Hybrid</option></select></div>
            <div className="col-md-4"><label className="form-label small fw-semibold">Status</label><select className="form-select" value={form.status} onChange={(e) => f('status', e.target.value)}><option>Active</option><option>Idle</option><option>Offline</option><option>Maintenance</option></select></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">Insurance Expiry</label><input type="date" className="form-control" value={form.insurance_expiry} onChange={(e) => f('insurance_expiry', e.target.value)} /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">Registration Expiry</label><input type="date" className="form-control" value={form.registration_expiry} onChange={(e) => f('registration_expiry', e.target.value)} /></div>
            <div className="col-12"><label className="form-label small fw-semibold">Assigned Driver</label><select className="form-select" value={form.assigned_driver_id} onChange={(e) => f('assigned_driver_id', e.target.value)}><option value="">Unassigned</option>{drivers.map((d) => <option key={d.id} value={d.id}>{d.full_name}</option>)}</select></div>
          </div>
          <div className="d-flex gap-2 mt-4">
            <button className="btn btn-primary fw-bold" disabled={busy}>{busy ? 'Saving…' : editId ? 'Save changes' : 'Add truck'}</button>
            <Link to="/trucks" className="btn btn-light border">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { createShipment, updateShipment, getShipments } from '../services/shipmentService';
import { getTrucks } from '../services/truckService';
import { getDrivers } from '../services/driverService';
import { useNotification } from '../context/NotificationContext';
import Loading from '../components/Loading';
import { SHIPMENT_STATUSES } from './Shipments';

const empty = { customer_name: '', customer_phone: '', pickup_address: '', destination_address: '', pickup_date: '', expected_delivery_date: '', truck_id: '', driver_id: '', status: 'Pending', tracking_number: '' };
const toLocalInput = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export default function AddShipment() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const editId = params.get('edit');
  const { push } = useNotification();
  const [form, setForm] = useState(empty);
  const [trucks, setTrucks] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [t, d] = await Promise.all([getTrucks(), getDrivers()]);
        setTrucks(t); setDrivers(d);
        if (editId) {
          const shipments = await getShipments();
          const s = shipments.find((x) => x.id === editId);
          if (!s) throw new Error('Shipment not found.');
          setForm({ ...empty, ...s, truck_id: s.truck_id || '', driver_id: s.driver_id || '', pickup_date: toLocalInput(s.pickup_date), expected_delivery_date: toLocalInput(s.expected_delivery_date) });
        }
      } catch (e) { setError(e.message); } finally { setLoading(false); }
    })();
  }, [editId]);

  const submit = async (e) => {
    e.preventDefault(); setError('');
    if (!form.customer_name.trim() || !form.pickup_address.trim() || !form.destination_address.trim()) {
      return setError('Customer name, pickup address and destination address are required.');
    }
    setBusy(true);
    const payload = {
      customer_name: form.customer_name.trim(), customer_phone: form.customer_phone.trim(),
      pickup_address: form.pickup_address.trim(), destination_address: form.destination_address.trim(),
      pickup_date: form.pickup_date ? new Date(form.pickup_date).toISOString() : null,
      expected_delivery_date: form.expected_delivery_date ? new Date(form.expected_delivery_date).toISOString() : null,
      truck_id: form.truck_id || null, driver_id: form.driver_id || null,
      status: form.status,
      ...(form.tracking_number.trim() ? { tracking_number: form.tracking_number.trim().toUpperCase() } : {}),
    };
    try {
      const saved = editId ? await updateShipment(editId, payload) : await createShipment(payload);
      push(editId ? 'Shipment updated.' : `Shipment created — tracking no. ${saved.tracking_number}`);
      navigate('/shipments');
    } catch (err) { setError(err.message || 'Could not save shipment.'); } finally { setBusy(false); }
  };

  if (loading) return <Loading label="Loading shipment form…" />;
  const f = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  return (
    <div>
      <h1 className="tt-page-title mb-1">{editId ? 'Edit Shipment' : 'Create Shipment'}</h1>
      <p className="tt-page-sub mb-3"><Link to="/shipments">Back to shipments</Link></p>
      {error && <div className="tt-error-box mb-3">{error}</div>}
      <div className="tt-card p-3 p-md-4" style={{ maxWidth: 860 }}>
        <form onSubmit={submit} noValidate>
          <div className="row g-3">
            <div className="col-md-6"><label className="form-label small fw-semibold">Customer Name *</label><input className="form-control" required value={form.customer_name} onChange={(e) => f('customer_name', e.target.value)} /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">Customer Phone</label><input className="form-control" value={form.customer_phone} onChange={(e) => f('customer_phone', e.target.value)} /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">Pickup Address *</label><input className="form-control" required value={form.pickup_address} onChange={(e) => f('pickup_address', e.target.value)} placeholder="City — warehouse / area" /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">Destination Address *</label><input className="form-control" required value={form.destination_address} onChange={(e) => f('destination_address', e.target.value)} placeholder="City — delivery point" /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">Pickup Date</label><input type="datetime-local" className="form-control" value={form.pickup_date} onChange={(e) => f('pickup_date', e.target.value)} /></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">Expected Delivery Date</label><input type="datetime-local" className="form-control" value={form.expected_delivery_date} onChange={(e) => f('expected_delivery_date', e.target.value)} /></div>
            <div className="col-md-4"><label className="form-label small fw-semibold">Assigned Truck</label><select className="form-select" value={form.truck_id} onChange={(e) => f('truck_id', e.target.value)}><option value="">Unassigned</option>{trucks.map((t) => <option key={t.id} value={t.id}>{t.registration_number} — {t.name}</option>)}</select></div>
            <div className="col-md-4"><label className="form-label small fw-semibold">Assigned Driver</label><select className="form-select" value={form.driver_id} onChange={(e) => f('driver_id', e.target.value)}><option value="">Unassigned</option>{drivers.map((d) => <option key={d.id} value={d.id}>{d.full_name}</option>)}</select></div>
            <div className="col-md-4"><label className="form-label small fw-semibold">Shipment Status</label><select className="form-select" value={form.status} onChange={(e) => f('status', e.target.value)}>{SHIPMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
            <div className="col-md-6"><label className="form-label small fw-semibold">Tracking Number (leave blank to auto-generate)</label><input className="form-control" value={form.tracking_number} onChange={(e) => f('tracking_number', e.target.value)} placeholder="TT-2026-XXXX" /></div>
          </div>
          <div className="d-flex gap-2 mt-4">
            <button className="btn btn-primary fw-bold" disabled={busy}>{busy ? 'Saving…' : editId ? 'Save changes' : 'Create shipment'}</button>
            <Link to="/shipments" className="btn btn-light border">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiTruck, FiUsers, FiPackage, FiCheckCircle, FiClock, FiAlertTriangle, FiActivity } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, PieChart, Pie, Cell } from 'recharts';
import StatCard from '../components/StatCard';
import Loading from '../components/Loading';
import { getTrucks } from '../services/truckService';
import { getDrivers } from '../services/driverService';
import { getShipments } from '../services/shipmentService';
import { lastNMonths, monthKey, monthLabel } from '../services/reportService';
import { isSupabaseConfigured } from '../services/supabase';
import useAuth from '../hooks/useAuth';
import { BrandMark } from '../components/Brand';

const COLORS = ['#0071e3', '#1e9e5a', '#e8a13a', '#d9534f', '#7d8aa0', '#6c5ce7', '#00b8a9'];
const statusVariant = (s) => ({
  'Pending': 'secondary', 'Assigned': 'info', 'Picked Up': 'warning', 'In Transit': 'primary',
  'Delivered': 'success', 'Delayed': 'danger', 'Cancelled': 'dark',
}[s] || 'secondary');

export default function Dashboard() {
  const { profile } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let on = true;
    (async () => {
      try {
        const [trucks, drivers, shipments] = await Promise.all([getTrucks(), getDrivers(), getShipments()]);
        if (on) setData({ trucks, drivers, shipments });
      } catch (e) { if (on) setError(e.message); }
    })();
    return () => { on = false; };
  }, []);

  if (!data && !error) return <Loading label="Loading fleet statistics…" />;
  if (error) return <div className="tt-error-box">{error}</div>;

  const { trucks, drivers, shipments } = data;
  // Drivers only see their own shipments when a driver profile is linked.
  const visibleShipments = profile?.role === 'driver' && profile?.driver_id
    ? shipments.filter((s) => s.driver_id === profile.driver_id)
    : shipments;
  const months = lastNMonths(6);
  const monthly = months.map((key) => ({
    month: monthLabel(key),
    shipments: visibleShipments.filter((s) => monthKey(s.created_at) === key).length,
    delivered: visibleShipments.filter((s) => monthKey(s.created_at) === key && s.status === 'Delivered').length,
  }));
  const statusData = ['Pending', 'Assigned', 'Picked Up', 'In Transit', 'Delivered', 'Delayed', 'Cancelled']
    .map((status) => ({ name: status, value: visibleShipments.filter((s) => s.status === status).length }))
    .filter((r) => r.value > 0);
  const utilization = trucks.length ? Math.round((trucks.filter((t) => t.status === 'Active').length / trucks.length) * 100) : 0;
  const alerts = [
    ...trucks.filter((t) => t.insurance_expiry && new Date(t.insurance_expiry) < new Date()).map((t) => ({ id: `ins-${t.id}`, title: 'Insurance expired', msg: `${t.registration_number} — insurance expired ${new Date(t.insurance_expiry).toLocaleDateString()}.` })),
    ...visibleShipments.filter((s) => s.status === 'Delayed').map((s) => ({ id: `dly-${s.id}`, title: 'Shipment delayed', msg: `${s.tracking_number} is marked Delayed.` })),
  ];

  return (
    <div>
      <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
        <div>
          <span className="rx-eyebrow"><BrandMark size={16} /> ROUTEX — Smart Fleet Management</span>
          <h1 className="tt-page-title">Dashboard</h1>
          <p className="tt-page-sub mb-0">Smart routes. Smarter logistics. Fleet overview{profile?.full_name ? ` — welcome, ${profile.full_name}` : ''}</p>
        </div>
        <div className="d-flex gap-2 align-items-center">
          {!isSupabaseConfigured && <span className="tt-badge-demo">Demo mode — local data</span>}
          <Link to="/live-tracking" className="btn btn-primary btn-sm fw-bold">Open live map</Link>
        </div>
      </div>

      <div className="row g-3 mb-3">
        <div className="col-6 col-xl-3"><StatCard title="Total Trucks" value={trucks.length} icon={<FiTruck />} color="#0071e3" sub={`${trucks.filter((t) => t.status === 'Active').length} active • ${trucks.filter((t) => t.status === 'Idle').length} idle • ${trucks.filter((t) => t.status === 'Offline').length} offline`} /></div>
        <div className="col-6 col-xl-3"><StatCard title="Total Drivers" value={drivers.length} icon={<FiUsers />} color="#1e9e5a" sub={`${drivers.filter((d) => d.status === 'Active').length} active drivers`} /></div>
        <div className="col-6 col-xl-3"><StatCard title="Total Shipments" value={visibleShipments.length} icon={<FiPackage />} color="#6c5ce7" sub={`${visibleShipments.filter((s) => !['Delivered', 'Cancelled'].includes(s.status)).length} open`} /></div>
        <div className="col-6 col-xl-3"><StatCard title="Completed Deliveries" value={visibleShipments.filter((s) => s.status === 'Delivered').length} icon={<FiCheckCircle />} color="#00b8a9" sub={`${visibleShipments.filter((s) => s.status === 'Pending').length} pending`} /></div>
      </div>

      <div className="row g-3 mb-3">
        <div className="col-6 col-xl-3"><StatCard title="Active Trucks" value={trucks.filter((t) => t.status === 'Active').length} icon={<FiActivity />} color="#1e9e5a" /></div>
        <div className="col-6 col-xl-3"><StatCard title="Idle / Offline" value={`${trucks.filter((t) => t.status === 'Idle').length} / ${trucks.filter((t) => t.status === 'Offline').length}`} icon={<FiClock />} color="#e8a13a" /></div>
        <div className="col-6 col-xl-3"><StatCard title="Pending Deliveries" value={visibleShipments.filter((s) => ['Pending', 'Assigned', 'Picked Up'].includes(s.status)).length} icon={<FiPackage />} color="#0071e3" /></div>
        <div className="col-6 col-xl-3"><StatCard title="Fleet Utilization" value={`${utilization}%`} icon={<FiTruck />} color="#12294d" sub={`${trucks.filter((t) => t.status === 'Maintenance').length} in maintenance`} /></div>
      </div>

      <div className="row g-3 mb-3">
        <div className="col-lg-8">
          <div className="tt-card p-3 h-100">
            <h2 className="h6 fw-bold mb-3">Monthly shipment statistics</h2>
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <BarChart data={monthly}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="shipments" name="Shipments" fill="#0071e3" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="delivered" name="Delivered" fill="#1e9e5a" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="tt-card p-3 h-100">
            <h2 className="h6 fw-bold mb-3">Delivery performance</h2>
            {statusData.length === 0 ? <div className="tt-empty">No shipments yet.</div> : (
              <div style={{ width: '100%', height: 280 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={92} paddingAngle={2}>
                      {statusData.map((entry, i) => <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-7">
          <div className="tt-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h2 className="h6 fw-bold mb-0">Recent shipments</h2>
              <Link to="/shipments" className="small fw-semibold">View all</Link>
            </div>
            {visibleShipments.slice(0, 6).map((s) => (
              <div key={s.id} className="d-flex justify-content-between align-items-center py-2 border-top gap-2">
                <div className="min-w-0">
                  <div className="fw-semibold small text-truncate">{s.tracking_number} — {s.customer_name}</div>
                  <div className="text-muted small text-truncate">{s.pickup_address} → {s.destination_address}</div>
                </div>
                <span className={`badge bg-${statusVariant(s.status)}`}>{s.status}</span>
              </div>
            ))}
            {visibleShipments.length === 0 && <div className="tt-empty">No shipments yet.</div>}
          </div>
        </div>
        <div className="col-lg-5">
          <div className="tt-card p-3 h-100">
            <h2 className="h6 fw-bold mb-2"><FiAlertTriangle className="me-1 text-warning" /> Alerts</h2>
            {alerts.length === 0 ? <div className="tt-empty py-3">No active alerts.</div> : alerts.slice(0, 6).map((a) => (
              <div key={a.id} className="py-2 border-top">
                <div className="fw-semibold small">{a.title}</div>
                <div className="text-muted small">{a.msg}</div>
              </div>
            ))}
            <h2 className="h6 fw-bold mt-3 mb-2">Vehicle status overview</h2>
            {['Active', 'Idle', 'Offline', 'Maintenance'].map((st) => (
              <div key={st} className="d-flex justify-content-between small py-1 border-top">
                <span>{st}</span><strong>{trucks.filter((t) => t.status === st).length}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

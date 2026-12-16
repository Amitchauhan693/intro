import { useEffect, useState } from 'react';
import { FiDownload, FiPrinter } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import Loading from '../components/Loading';
import DataTable from '../components/DataTable';
import { getReportData, toCsv, downloadCsv } from '../services/reportService';

const rangePresets = {
  'Last 30 days': () => [new Date(Date.now() - 30 * 864e5), new Date()],
  'Last 90 days': () => [new Date(Date.now() - 90 * 864e5), new Date()],
  'All time': () => [null, null],
};

const GRANULARITIES = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' };

export default function Reports() {
  const [preset, setPreset] = useState('All time');
  const [granularity, setGranularity] = useState('monthly');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async (f, t, g = granularity) => {
    setLoading(true);
    try { setData(await getReportData({ from: f || undefined, to: t || undefined, granularity: g })); setError(''); }
    catch (e) { setError(e.message); } finally { setLoading(false); }
  };
  useEffect(() => { load('', '', 'monthly'); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const applyPreset = (name) => {
    setPreset(name);
    const [f, t] = rangePresets[name]();
    const iso = (d) => (d ? d.toISOString().slice(0, 10) : '');
    setFrom(iso(f)); setTo(iso(t)); load(iso(f), iso(t));
  };
  const applyCustom = () => { setPreset('Custom'); load(from, to); };
  const applyGranularity = (g) => { setGranularity(g); load(from, to, g); };

  const exportShipments = () => {
    if (!data) return;
    const csv = toCsv(data.shipments, [
      { key: 'tracking_number', label: 'Tracking Number' },
      { key: 'customer_name', label: 'Customer' },
      { key: 'status', label: 'Status' },
      { key: 'pickup_address', label: 'Pickup' },
      { key: 'destination_address', label: 'Destination' },
      { key: 'created_at', label: 'Created', value: (r) => new Date(r.created_at).toLocaleString() },
    ]);
    downloadCsv(`shipments-${new Date().toISOString().slice(0, 10)}.csv`, csv);
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3 no-print">
        <div><h1 className="tt-page-title">Reports &amp; Analytics</h1><p className="tt-page-sub mb-0">Daily, weekly and monthly views computed from live shipment data.</p></div>
        <div className="d-flex gap-2">
          <button type="button" className="btn btn-outline-primary btn-sm fw-bold" onClick={exportShipments} disabled={!data}><FiDownload className="me-1" /> Export CSV</button>
          <button type="button" className="btn btn-light border btn-sm fw-bold" onClick={() => window.print()}><FiPrinter className="me-1" /> Print</button>
        </div>
      </div>
      <div className="tt-print-only mb-3"><h2>ROUTEX Report — Smart Fleet Management — generated {new Date().toLocaleString()}</h2><p className="text-muted small">Smart Routes. Smarter Logistics.</p></div>
      {error && <div className="tt-error-box mb-3">{error}</div>}
      <div className="tt-card p-3 mb-3 no-print">
        <div className="tt-toolbar">
          {Object.keys(rangePresets).map((name) => (
            <button key={name} type="button" className={`btn btn-sm fw-bold ${preset === name ? 'btn-primary' : 'btn-light border'}`} onClick={() => applyPreset(name)}>{name}</button>
          ))}
          <input type="date" className="form-control" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From date" />
          <input type="date" className="form-control" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To date" />
          <button type="button" className="btn btn-primary btn-sm fw-bold" onClick={applyCustom}>Apply range</button>
          <select className="form-select form-select-sm fw-bold" style={{ width: 'auto' }} value={granularity} onChange={(e) => applyGranularity(e.target.value)} aria-label="Report granularity">
            {Object.entries(GRANULARITIES).map(([k, label]) => <option key={k} value={k}>{label} view</option>)}
          </select>
        </div>
      </div>

      {loading || !data ? <Loading label="Building report…" /> : (
        <>
          <div className="row g-3 mb-3">
            <div className="col-lg-7">
              <div className="tt-card p-3 h-100">
                <h2 className="h6 fw-bold mb-3">{GRANULARITIES[data.granularity] || 'Monthly'} shipments vs deliveries</h2>
                <div style={{ width: '100%', height: 270 }}>
                  <ResponsiveContainer>
                    <BarChart data={data.series}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip /><Legend />
                      <Bar dataKey="shipments" name="Shipments" fill="#0071e3" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="delivered" name="Delivered" fill="#1e9e5a" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
            <div className="col-lg-5">
              <div className="tt-card p-3 h-100">
                <h2 className="h6 fw-bold mb-2">Delivery performance</h2>
                {data.statusBreakdown.map((r) => (
                  <div key={r.status} className="d-flex justify-content-between small py-1 border-top"><span>{r.status}</span><strong>{r.count}</strong></div>
                ))}
                {data.statusBreakdown.length === 0 && <div className="tt-empty">No shipments in this range.</div>}
                <div className="small text-muted mt-2">Total in range: <strong>{data.shipments.length}</strong> • Delivered: <strong>{data.shipments.filter((s) => s.status === 'Delivered').length}</strong></div>
              </div>
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-lg-6">
              <div className="tt-card p-3 h-100">
                <h2 className="h6 fw-bold mb-2">Truck utilization</h2>
                <DataTable columns={[
                  { key: 'truck', label: 'Truck' },
                  { key: 'shipments', label: 'Shipments' },
                  { key: 'delivered', label: 'Delivered' },
                ]} rows={data.truckUtil} emptyText="No trucks." />
              </div>
            </div>
            <div className="col-lg-6">
              <div className="tt-card p-3 h-100">
                <h2 className="h6 fw-bold mb-2">Driver performance</h2>
                <DataTable columns={[
                  { key: 'driver', label: 'Driver' },
                  { key: 'shipments', label: 'Shipments' },
                  { key: 'delivered', label: 'Delivered' },
                ]} rows={data.driverPerf} emptyText="No drivers." />
              </div>
            </div>
          </div>

          <div className="tt-card p-3">
            <h2 className="h6 fw-bold mb-2">Shipment history</h2>
            <DataTable
              columns={[
                { key: 'tracking_number', label: 'Tracking No.', render: (r) => <span className="fw-bold">{r.tracking_number}</span> },
                { key: 'customer_name', label: 'Customer' },
                { key: 'status', label: 'Status' },
                { key: 'created_at', label: 'Created', render: (r) => new Date(r.created_at).toLocaleDateString() },
                { key: 'expected_delivery_date', label: 'Expected', render: (r) => (r.expected_delivery_date ? new Date(r.expected_delivery_date).toLocaleDateString() : '—') },
              ]}
              rows={data.shipments}
              emptyText="No shipments in the selected range."
            />
          </div>
        </>
      )}
    </div>
  );
}

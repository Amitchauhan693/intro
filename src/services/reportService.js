import { loadDb } from './localDb';
import { getShipments } from './shipmentService';
import { getTrucks } from './truckService';
import { getDrivers } from './driverService';

export function monthKey(iso) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
export function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
}
export function lastNMonths(n = 6) {
  const out = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return out;
}

const DAY = 864e5;
const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const fmtDay = (d) => d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

/** Buckets shipments/deliveries by day, week or month over the requested window. */
export function buildSeries(shipments, granularity = 'monthly', from, to) {
  const end = to ? startOfDay(new Date(new Date(to).getTime() + DAY)) : startOfDay(new Date(Date.now() + DAY));
  let start;
  if (from) start = startOfDay(new Date(from));
  else if (granularity === 'daily') start = startOfDay(new Date(end.getTime() - 30 * DAY));
  else if (granularity === 'weekly') start = startOfDay(new Date(end.getTime() - 12 * 7 * DAY));
  else start = new Date(end.getFullYear(), end.getMonth() - 5, 1);

  const buckets = [];
  const cursor = new Date(start);
  while (cursor < end && buckets.length < 366) {
    let label; let next;
    if (granularity === 'daily') {
      label = fmtDay(cursor);
      next = new Date(cursor.getTime() + DAY);
    } else if (granularity === 'weekly') {
      label = `w/c ${fmtDay(cursor)}`;
      next = new Date(cursor.getTime() + 7 * DAY);
    } else {
      label = monthLabel(`${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}`);
      next = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
    }
    buckets.push({ label, from: cursor.getTime(), to: next.getTime(), shipments: 0, delivered: 0 });
    cursor.setTime(next.getTime());
  }
  for (const s of shipments) {
    const t = new Date(s.created_at).getTime();
    const b = buckets.find((x) => t >= x.from && t < x.to);
    if (b) { b.shipments += 1; if (s.status === 'Delivered') b.delivered += 1; }
  }
  return buckets.map(({ label, shipments: sh, delivered }) => ({ month: label, shipments: sh, delivered }));
}

export async function getReportData({ from, to, granularity = 'monthly' } = {}) {
  const [shipments, trucks, drivers] = await Promise.all([getShipments(), getTrucks(), getDrivers()]);
  const inRange = (iso) => {
    if (!from && !to) return true;
    const t = new Date(iso).getTime();
    if (from && t < new Date(from).getTime()) return false;
    if (to && t > new Date(to).getTime() + 86399999) return false;
    return true;
  };
  const filtered = shipments.filter((s) => inRange(s.created_at));
  const months = lastNMonths(6);
  const monthly = months.map((key) => ({
    month: monthLabel(key),
    shipments: filtered.filter((s) => monthKey(s.created_at) === key).length,
    delivered: filtered.filter((s) => monthKey(s.created_at) === key && s.status === 'Delivered').length,
  }));
  const statusBreakdown = ['Pending', 'Assigned', 'Picked Up', 'In Transit', 'Delivered', 'Delayed', 'Cancelled']
    .map((status) => ({ status, count: filtered.filter((s) => s.status === status).length }))
    .filter((r) => r.count > 0);
  const truckUtil = trucks.map((t) => ({
    truck: t.registration_number,
    shipments: filtered.filter((s) => s.truck_id === t.id).length,
    delivered: filtered.filter((s) => s.truck_id === t.id && s.status === 'Delivered').length,
  }));
  const driverPerf = drivers.map((d) => ({
    driver: d.full_name,
    shipments: filtered.filter((s) => s.driver_id === d.id).length,
    delivered: filtered.filter((s) => s.driver_id === d.id && s.status === 'Delivered').length,
  }));
  const series = buildSeries(filtered, granularity, from, to);
  return { shipments: filtered, trucks, drivers, monthly, series, granularity, statusBreakdown, truckUtil, driverPerf };
}

export function toCsv(rows, columns) {
  // Quote cells and neutralise spreadsheet formula injection (=, +, -, @, tab).
  const esc = (v) => {
    let s = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const head = columns.map((c) => esc(c.label)).join(',');
  const body = rows.map((r) => columns.map((c) => esc(typeof c.value === 'function' ? c.value(r) : r[c.key])).join(','));
  return [head, ...body].join('\n');
}
export function downloadCsv(filename, csv) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
export { loadDb };

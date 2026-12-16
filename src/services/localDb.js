// Local demo store used ONLY when Supabase env vars are not configured.
// Clearly labelled in the UI as DEMO MODE. Data lives in localStorage.
const KEY = 'trucktrack_db_v1';
const uid = () => Math.random().toString(36).slice(2, 9);
const daysFromNow = (n) => new Date(Date.now() + n * 864e5).toISOString();
const daysAgoCreate = (n) => new Date(Date.now() - n * 864e5).toISOString();

function seed() {
  const drivers = [
    { id: 'd1', full_name: 'Rahul Sharma', email: 'rahul@demo.local', phone: '+91 98220 11111', license_number: 'MH12-2021-00451', license_expiry: daysFromNow(210), address: 'Pune, Maharashtra', assigned_truck_id: 't1', status: 'Active' },
    { id: 'd2', full_name: 'Amit Patel', email: 'amit@demo.local', phone: '+91 98220 22222', license_number: 'GJ01-2022-00987', license_expiry: daysFromNow(95), address: 'Ahmedabad, Gujarat', assigned_truck_id: 't2', status: 'Active' },
    { id: 'd3', full_name: 'Vikram Singh', email: 'vikram@demo.local', phone: '+91 98220 33333', license_number: 'DL08-2020-01230', license_expiry: daysFromNow(-12), address: 'New Delhi, Delhi', assigned_truck_id: 't3', status: 'On Leave' },
    { id: 'd4', full_name: 'Suresh Kumar', email: 'suresh@demo.local', phone: '+91 98220 44444', license_number: 'KA05-2023-00214', license_expiry: daysFromNow(420), address: 'Bengaluru, Karnataka', assigned_truck_id: null, status: 'Available' },
  ];
  const trucks = [
    { id: 't1', registration_number: 'MH 12 AB 4521', name: 'Tata Signa 5530', type: 'Container', brand: 'Tata', model: 'Signa 5530', capacity: 25000, fuel_type: 'Diesel', insurance_expiry: daysFromNow(140), registration_expiry: daysFromNow(400), status: 'Active', assigned_driver_id: 'd1', created_at: daysAgoCreate(120) },
    { id: 't2', registration_number: 'GJ 01 XY 7788', name: 'Ashok Leyland 4220', type: 'Flatbed', brand: 'Ashok Leyland', model: '4220', capacity: 18000, fuel_type: 'Diesel', insurance_expiry: daysFromNow(30), registration_expiry: daysFromNow(220), status: 'Active', assigned_driver_id: 'd2', created_at: daysAgoCreate(90) },
    { id: 't3', registration_number: 'DL 08 KL 9012', name: 'BharatBenz 3528', type: 'Tanker', brand: 'BharatBenz', model: '3528', capacity: 16000, fuel_type: 'Diesel', insurance_expiry: daysFromNow(-5), registration_expiry: daysFromNow(180), status: 'Idle', assigned_driver_id: 'd3', created_at: daysAgoCreate(60) },
    { id: 't4', registration_number: 'KA 05 MN 3344', name: 'Eicher Pro 6048', type: 'Container', brand: 'Eicher', model: 'Pro 6048', capacity: 22000, fuel_type: 'CNG', insurance_expiry: daysFromNow(260), registration_expiry: daysFromNow(510), status: 'Maintenance', assigned_driver_id: null, created_at: daysAgoCreate(30) },
    { id: 't5', registration_number: 'UP 16 PQ 2210', name: 'Mahindra Blazo X', type: 'Open Body', brand: 'Mahindra', model: 'Blazo X 49', capacity: 14000, fuel_type: 'Diesel', insurance_expiry: daysFromNow(80), registration_expiry: daysFromNow(330), status: 'Offline', assigned_driver_id: null, created_at: daysAgoCreate(15) },
  ];
  const shipments = [
    { id: 's1', tracking_number: 'TT-2026-1001', customer_name: 'Aarav Industries', customer_phone: '+91 98220 55555', pickup_address: 'Pune — MIDC Bhosari', destination_address: 'Mumbai — Andheri East', pickup_date: daysAgoCreate(2), expected_delivery_date: daysFromNow(1), truck_id: 't1', driver_id: 'd1', status: 'In Transit', created_at: daysAgoCreate(3) },
    { id: 's2', tracking_number: 'TT-2026-1002', customer_name: 'Nova Retail Ltd', customer_phone: '+91 98220 66666', pickup_address: 'Ahmedabad — Sanand GIDC', destination_address: 'Surat — Sachin GIDC', pickup_date: daysAgoCreate(1), expected_delivery_date: daysFromNow(2), truck_id: 't2', driver_id: 'd2', status: 'Picked Up', created_at: daysAgoCreate(2) },
    { id: 's3', tracking_number: 'TT-2026-1003', customer_name: 'GreenField Foods', customer_phone: '+91 98220 77777', pickup_address: 'Delhi — Okhla Industrial', destination_address: 'Jaipur — Sanganer', pickup_date: daysAgoCreate(6), expected_delivery_date: daysAgoCreate(3), truck_id: 't3', driver_id: 'd3', status: 'Delivered', created_at: daysAgoCreate(8) },
    { id: 's4', tracking_number: 'TT-2026-1004', customer_name: 'Skyline Textiles', customer_phone: '+91 98220 88888', pickup_address: 'Bengaluru — Peenya', destination_address: 'Chennai — Sriperumbudur', pickup_date: daysFromNow(1), expected_delivery_date: daysFromNow(3), truck_id: null, driver_id: null, status: 'Pending', created_at: daysAgoCreate(1) },
    { id: 's5', tracking_number: 'TT-2026-1005', customer_name: 'Orbit Electronics', customer_phone: '+91 98220 99999', pickup_address: 'Lucknow — Transport Nagar', destination_address: 'Kanpur — Fazalganj', pickup_date: daysAgoCreate(4), expected_delivery_date: daysAgoCreate(1), truck_id: 't5', driver_id: null, status: 'Delayed', created_at: daysAgoCreate(5) },
  ];
  // Simulated/demo positions — labelled as such in UI, never presented as live GPS.
  const locations = [
    { id: uid(), truck_id: 't1', driver_id: 'd1', latitude: 18.6298, longitude: 73.8000, speed: 42, recorded_at: new Date(Date.now() - 4 * 6e4).toISOString(), simulated: true },
    { id: uid(), truck_id: 't2', driver_id: 'd2', latitude: 23.0225, longitude: 72.5714, speed: 0, recorded_at: new Date(Date.now() - 22 * 6e4).toISOString(), simulated: true },
    { id: uid(), truck_id: 't3', driver_id: 'd3', latitude: 28.6139, longitude: 77.2090, speed: 0, recorded_at: new Date(Date.now() - 3 * 36e5).toISOString(), simulated: true },
  ];
  const users = [
    { id: 'u-admin', email: 'admin@demo.local', password: 'admin123', full_name: 'Fleet Admin', role: 'admin' },
    { id: 'u-manager', email: 'manager@demo.local', password: 'manager123', full_name: 'Priya Manager', role: 'manager' },
    { id: 'u-driver', email: 'driver@demo.local', password: 'driver123', full_name: 'Rahul Sharma', role: 'driver', driver_id: 'd1' },
  ];
  const notifications = [
    { id: uid(), title: 'Insurance expiring', message: 'DL 08 KL 9012 insurance expired 5 days ago.', type: 'warning', is_read: false, created_at: daysAgoCreate(1) },
    { id: uid(), title: 'Shipment delayed', message: 'TT-2026-1005 is past expected delivery date.', type: 'danger', is_read: false, created_at: daysAgoCreate(0) },
  ];
  return { trucks, drivers, shipments, locations, users, notifications };
}

export function loadDb() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* fall through to seed */ }
  const db = seed();
  saveDb(db);
  return db;
}
export function saveDb(db) { localStorage.setItem(KEY, JSON.stringify(db)); }
export function resetDb() { localStorage.removeItem(KEY); return loadDb(); }
export function newId() { return uid(); }
export function nextTrackingNumber(db) {
  // Max existing numeric suffix + 1 (length-based numbering collides after deletes).
  let max = 1005;
  for (const s of db.shipments || []) {
    const m = /^TT-\d+-(\d+)$/.exec(s.tracking_number || '');
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `TT-2026-${max + 1}`;
}

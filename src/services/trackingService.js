import { supabase, isSupabaseConfigured } from './supabase';
import { loadDb, saveDb, newId } from './localDb';

// Latest known position per truck. Simulated seed rows are flagged `simulated: true`.
export async function getLatestLocations() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('locations').select('*').order('recorded_at', { ascending: false }).limit(500);
    if (error) throw error;
    const byTruck = new Map();
    for (const row of data) if (!byTruck.has(row.truck_id)) byTruck.set(row.truck_id, row);
    return [...byTruck.values()];
  }
  const db = loadDb();
  const byTruck = new Map();
  const sorted = [...db.locations].sort((a, b) => new Date(b.recorded_at) - new Date(a.recorded_at));
  for (const row of sorted) if (!byTruck.has(row.truck_id)) byTruck.set(row.truck_id, row);
  return [...byTruck.values()];
}

export async function getTruckHistory(truckId, limit = 100) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('locations').select('*').eq('truck_id', truckId).order('recorded_at', { ascending: false }).limit(limit);
    if (error) throw error;
    return data;
  }
  const db = loadDb();
  return db.locations.filter((l) => l.truck_id === truckId)
    .sort((a, b) => new Date(b.recorded_at) - new Date(a.recorded_at)).slice(0, limit);
}

// Driver device GPS -> Supabase (or local demo store). Never fabricates a position:
// callers must pass a real fix from navigator.geolocation.
export async function pushLocation({ truckId, driverId, latitude, longitude, speed = null, heading = null, simulated = false }) {
  const row = {
    truck_id: truckId || null, driver_id: driverId || null,
    latitude: Number(latitude), longitude: Number(longitude),
    speed: speed != null ? Number(speed) : null,
    heading: heading != null ? Number(heading) : null,
    recorded_at: new Date().toISOString(), simulated,
  };
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('locations').insert(row).select().single();
    if (error) throw error;
    return data;
  }
  const db = loadDb();
  const saved = { ...row, id: newId() };
  db.locations.push(saved); saveDb(db);
  // Notify same-tab listeners (demo mode has no realtime server).
  window.dispatchEvent(new CustomEvent('tt-location', { detail: saved }));
  return saved;
}

// Subscribe to realtime location inserts (Supabase) or local demo events.
export function subscribeLocations(onLocation) {
  if (isSupabaseConfigured) {
    const channel = supabase.channel('locations-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'locations' }, (payload) => onLocation(payload.new))
      .subscribe();
    return () => supabase.removeChannel(channel);
  }
  const handler = (e) => onLocation(e.detail);
  window.addEventListener('tt-location', handler);
  return () => window.removeEventListener('tt-location', handler);
}

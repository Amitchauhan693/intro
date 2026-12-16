import { supabase, isSupabaseConfigured } from './supabase';
import { loadDb, saveDb, newId } from './localDb';

export async function getTrucks() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('trucks').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }
  return [...loadDb().trucks].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}
const friendly = (error, what) => {
  if (error?.code === '23505') return new Error(`A truck with this ${what} already exists.`);
  return error;
};

export async function createTruck(payload) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('trucks').insert(payload).select().single();
    if (error) throw friendly(error, 'registration number');
    return data;
  }
  const db = loadDb();
  if (payload.registration_number && db.trucks.some((t) => t.registration_number.toLowerCase() === payload.registration_number.toLowerCase())) {
    throw new Error('A truck with this registration number already exists.');
  }
  const truck = { ...payload, id: newId(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
  db.trucks.unshift(truck); saveDb(db); return truck;
}
export async function updateTruck(id, payload) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('trucks').update(payload).eq('id', id).select().single();
    if (error) throw friendly(error, 'registration number');
    return data;
  }
  const db = loadDb();
  if (payload.registration_number && db.trucks.some((t) => t.id !== id && t.registration_number.toLowerCase() === payload.registration_number.toLowerCase())) {
    throw new Error('A truck with this registration number already exists.');
  }
  const i = db.trucks.findIndex((t) => t.id === id);
  if (i < 0) throw new Error('Truck not found.');
  db.trucks[i] = { ...db.trucks[i], ...payload, updated_at: new Date().toISOString() };
  saveDb(db); return db.trucks[i];
}
export async function deleteTruck(id) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('trucks').delete().eq('id', id);
    if (error) throw error;
    return;
  }
  const db = loadDb();
  db.trucks = db.trucks.filter((t) => t.id !== id);
  db.drivers.forEach((d) => { if (d.assigned_truck_id === id) d.assigned_truck_id = null; });
  db.shipments.forEach((s) => { if (s.truck_id === id) s.truck_id = null; });
  saveDb(db);
}

import { supabase, isSupabaseConfigured } from './supabase';
import { loadDb, saveDb, newId } from './localDb';

export async function getDrivers() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('drivers').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }
  return [...loadDb().drivers].sort((a, b) => a.full_name.localeCompare(b.full_name));
}
const friendly = (error) => (error?.code === '23505' ? new Error('A driver with this licence number already exists.') : error);

export async function createDriver(payload) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('drivers').insert(payload).select().single();
    if (error) throw friendly(error);
    return data;
  }
  const db = loadDb();
  if (payload.license_number && db.drivers.some((d) => d.license_number && d.license_number.toLowerCase() === payload.license_number.toLowerCase())) {
    throw new Error('A driver with this licence number already exists.');
  }
  const driver = { ...payload, id: newId(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
  db.drivers.unshift(driver); saveDb(db); return driver;
}
export async function updateDriver(id, payload) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('drivers').update(payload).eq('id', id).select().single();
    if (error) throw friendly(error);
    return data;
  }
  const db = loadDb();
  if (payload.license_number && db.drivers.some((d) => d.id !== id && d.license_number && d.license_number.toLowerCase() === payload.license_number.toLowerCase())) {
    throw new Error('A driver with this licence number already exists.');
  }
  const i = db.drivers.findIndex((d) => d.id === id);
  if (i < 0) throw new Error('Driver not found.');
  db.drivers[i] = { ...db.drivers[i], ...payload, updated_at: new Date().toISOString() };
  saveDb(db); return db.drivers[i];
}
export async function deleteDriver(id) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('drivers').delete().eq('id', id);
    if (error) throw error;
    return;
  }
  const db = loadDb();
  db.drivers = db.drivers.filter((d) => d.id !== id);
  db.trucks.forEach((t) => { if (t.assigned_driver_id === id) t.assigned_driver_id = null; });
  db.shipments.forEach((s) => { if (s.driver_id === id) s.driver_id = null; });
  saveDb(db);
}

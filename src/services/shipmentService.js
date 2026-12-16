import { supabase, isSupabaseConfigured } from './supabase';
import { loadDb, saveDb, newId, nextTrackingNumber } from './localDb';

export async function getShipments() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('shipments').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }
  return [...loadDb().shipments].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}
export async function createShipment(payload) {
  if (isSupabaseConfigured) {
    const tracking_number = payload.tracking_number || `TT-${Date.now().toString().slice(-9)}${Math.floor(Math.random() * 90 + 10)}`;
    const { data, error } = await supabase.from('shipments').insert({ ...payload, tracking_number }).select().single();
    if (error) throw error.code === '23505' ? new Error('A shipment with this tracking number already exists.') : error;
    return data;
  }
  const db = loadDb();
  if (payload.tracking_number && db.shipments.some((s) => s.tracking_number.toUpperCase() === payload.tracking_number.trim().toUpperCase())) {
    throw new Error('A shipment with this tracking number already exists.');
  }
  const shipment = {
    ...payload,
    id: newId(),
    tracking_number: payload.tracking_number || nextTrackingNumber(db),
    status: payload.status || 'Pending',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  db.shipments.unshift(shipment); saveDb(db); return shipment;
}
export async function updateShipment(id, payload) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('shipments').update(payload).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }
  const db = loadDb();
  const i = db.shipments.findIndex((s) => s.id === id);
  if (i < 0) throw new Error('Shipment not found.');
  db.shipments[i] = { ...db.shipments[i], ...payload, updated_at: new Date().toISOString() };
  saveDb(db); return db.shipments[i];
}
export async function deleteShipment(id) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('shipments').delete().eq('id', id);
    if (error) throw error;
    return;
  }
  const db = loadDb();
  db.shipments = db.shipments.filter((s) => s.id !== id);
  saveDb(db);
}
// Public tracking: returns only safe fields (no customer phone / private notes).
export async function getPublicShipment(trackingNumber) {
  const safe = (s) => (s ? {
    tracking_number: s.tracking_number, status: s.status,
    pickup_address: s.pickup_address, destination_address: s.destination_address,
    expected_delivery_date: s.expected_delivery_date, updated_at: s.updated_at || s.created_at,
  } : null);
  if (isSupabaseConfigured) {
    // Use the SECURITY DEFINER RPC granted to anon: it returns safe columns
    // only. A direct anon table select would (correctly) be blocked by RLS.
    const { data, error } = await supabase.rpc('get_public_shipment', {
      p_tracking_number: trackingNumber.trim(),
    });
    if (error) throw error;
    return safe(Array.isArray(data) ? data[0] : data);
  }
  const db = loadDb();
  return safe(db.shipments.find((s) => s.tracking_number.toUpperCase() === trackingNumber.trim().toUpperCase()));
}

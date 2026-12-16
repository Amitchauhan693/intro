import { supabase, isSupabaseConfigured } from './supabase';
import { loadDb, saveDb, newId } from './localDb';

// Auth: Supabase Auth when configured, otherwise local demo users (labelled in UI).
export async function signIn(email, password) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const profile = await fetchProfile(data.user.id);
    return { user: data.user, profile };
  }
  const db = loadDb();
  const u = db.users.find((x) => x.email.toLowerCase() === email.toLowerCase() && x.password === password);
  if (!u) throw new Error('Invalid email or password. Demo accounts: admin@demo.local / admin123');
  const { password: _pw, ...profile } = u;
  localStorage.setItem('tt_session', JSON.stringify(profile));
  return { user: profile, profile };
}

export async function signUp({ email, password, fullName, role = 'driver' }) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: fullName, role } },
    });
    if (error) throw error;
    if (data.user) {
      // Best-effort: the handle_new_user DB trigger (migration 001) is the
      // source of truth and creates the profile even before email
      // confirmation, when there is no session to satisfy RLS yet.
      const { error: profileError } = await supabase.from('profiles')
        .upsert({ id: data.user.id, email, full_name: fullName, role });
      if (profileError) console.warn('Profile upsert skipped (DB trigger will create it):', profileError.message);
    }
    return data;
  }
  const db = loadDb();
  if (db.users.some((x) => x.email.toLowerCase() === email.toLowerCase())) throw new Error('An account with this email already exists.');
  const user = { id: newId(), email, password, full_name: fullName, role };
  db.users.push(user);
  saveDb(db);
  const { password: _pw, ...profile } = user;
  localStorage.setItem('tt_session', JSON.stringify(profile));
  return profile;
}

export async function signOut() {
  if (isSupabaseConfigured) await supabase.auth.signOut();
  localStorage.removeItem('tt_session');
}

export async function fetchProfile(userId) {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
  if (error) return { id: userId, role: 'driver', full_name: 'User' };
  // Link the drivers record (drivers.user_id = profiles.id) so driver-scoped
  // filtering works in Supabase mode exactly as it does in demo mode.
  // RLS lets a driver read their own driver row.
  try {
    const { data: drv } = await supabase.from('drivers').select('id').eq('user_id', userId).maybeSingle();
    if (drv) data.driver_id = drv.id;
  } catch { /* profile still usable without the link */ }
  return data;
}

export async function resetPassword(email) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    if (error) throw error;
    return;
  }
  const db = loadDb();
  if (!db.users.some((x) => x.email.toLowerCase() === email.toLowerCase())) throw new Error('No demo account found for that email.');
}

export async function updatePassword(newPassword) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
    return;
  }
  const session = JSON.parse(localStorage.getItem('tt_session') || 'null');
  if (!session) throw new Error('Not signed in.');
  const db = loadDb();
  const u = db.users.find((x) => x.id === session.id);
  if (u) { u.password = newPassword; saveDb(db); }
}

export function getLocalSession() {
  try { return JSON.parse(localStorage.getItem('tt_session') || 'null'); } catch { return null; }
}

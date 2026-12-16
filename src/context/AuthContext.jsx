import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabase';
import { getLocalSession, fetchProfile } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (isSupabaseConfigured) {
        const { data } = await supabase.auth.getSession();
        if (data.session?.user && mounted) setProfile(await fetchProfile(data.session.user.id));
      } else if (mounted) {
        setProfile(getLocalSession());
      }
      if (mounted) setLoading(false);
    })();
    if (isSupabaseConfigured) {
      const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (!mounted) return;
        setProfile(session?.user ? await fetchProfile(session.user.id) : null);
        setLoading(false);
      });
      return () => { mounted = false; listener.subscription.unsubscribe(); };
    }
    return () => { mounted = false; };
  }, []);

  const setSessionProfile = useCallback((p) => setProfile(p), []);
  const value = {
    profile, user: profile, loading, isSupabaseConfigured,
    isAdmin: profile?.role === 'admin',
    isManager: profile?.role === 'manager' || profile?.role === 'admin',
    isDriver: profile?.role === 'driver',
    setSessionProfile,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used within AuthProvider');
  return ctx;
}

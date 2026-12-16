import { useCallback, useEffect, useRef, useState } from 'react';
import { getLatestLocations, subscribeLocations } from '../services/trackingService';

// Live positions: initial fetch + realtime subscription (Supabase) / demo events.
export default function useTracking() {
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const mounted = useRef(true);

  const reload = useCallback(async () => {
    try {
      const data = await getLatestLocations();
      if (mounted.current) { setPositions(data); setError(null); }
    } catch (e) { if (mounted.current) setError(e.message); }
    finally { if (mounted.current) setLoading(false); }
  }, []);

  useEffect(() => {
    mounted.current = true;
    reload();
    const unsub = subscribeLocations((loc) => {
      setPositions((prev) => {
        const rest = prev.filter((p) => p.truck_id !== loc.truck_id);
        return [loc, ...rest];
      });
    });
    return () => { mounted.current = false; unsub?.(); };
  }, [reload]);

  return { positions, loading, error, reload };
}

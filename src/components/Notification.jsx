import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBell } from 'react-icons/fi';
import { supabase, isSupabaseConfigured } from '../services/supabase';
import { loadDb } from '../services/localDb';

export default function Notification() {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (isSupabaseConfigured) {
          const { data } = await supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(10);
          if (!cancelled && data) setItems(data);
        } else if (!cancelled) {
          setItems(loadDb().notifications || []);
        }
      } catch { /* badge simply stays hidden */ }
    })();
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => { cancelled = true; document.removeEventListener('mousedown', onDoc); };
  }, []);

  const unread = items.filter((n) => !n.is_read).length;
  return (
    <div className="position-relative" ref={ref}>
      <button type="button" className="btn btn-light border position-relative rounded-circle d-grid place-items-center" style={{ width: 40, height: 40 }} onClick={() => setOpen((v) => !v)} aria-label="Notifications">
        <FiBell />
        {unread > 0 && <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: '.6rem' }}>{unread}</span>}
      </button>
      {open && (
        <div className="tt-card tt-pop position-absolute end-0 mt-2 p-2 shadow" style={{ width: 330, maxWidth: 'calc(100vw - 32px)', zIndex: 1050 }} role="menu" aria-label="Notifications list">
          <div className="fw-bold px-2 py-1 small">Notifications</div>
          {items.length === 0 ? <div className="tt-empty py-3">No notifications.</div> : items.slice(0, 8).map((n) => (
            <div key={n.id} className="px-2 py-2 border-top">
              <div className="fw-semibold small">{n.title}</div>
              <div className="text-muted small">{n.message}</div>
              <div className="text-muted" style={{ fontSize: '.72rem' }}>{new Date(n.created_at).toLocaleString()}</div>
            </div>
          ))}
          <Link to="/reports" className="d-block text-center small fw-semibold py-2" onClick={() => setOpen(false)}>View reports</Link>
        </div>
      )}
    </div>
  );
}

import { createContext, useCallback, useContext, useRef, useState } from 'react';

const Ctx = createContext(null);

export function NotificationProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const push = useCallback((message, type = 'success') => {
    const id = ++idRef.current;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4200);
  }, []);
  const dismiss = useCallback((id) => setToasts((prev) => prev.filter((t) => t.id !== id)), []);

  return (
    <Ctx.Provider value={{ push }}>
      {children}
      <div className="tt-toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`alert alert-${t.type === 'danger' ? 'danger' : t.type === 'warning' ? 'warning' : 'success'} shadow-sm d-flex align-items-center gap-2 py-2 px-3`}>
            <span className="flex-grow-1 small fw-semibold">{t.message}</span>
            <button type="button" className="btn-close btn-close-sm" onClick={() => dismiss(t.id)} aria-label="Dismiss" />
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function useNotification() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useNotification must be used within NotificationProvider');
  return ctx;
}

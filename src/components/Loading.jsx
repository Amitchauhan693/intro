export default function Loading({ label = 'Loading…' }) {
  return (
    <div className="d-flex flex-column gap-2 py-3" aria-busy="true">
      <div className="d-flex align-items-center gap-2 text-muted small fw-semibold">
        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
        {label}
      </div>
      <div className="tt-skeleton" style={{ height: 52 }} />
      <div className="tt-skeleton" style={{ height: 52 }} />
      <div className="tt-skeleton" style={{ height: 52 }} />
    </div>
  );
}

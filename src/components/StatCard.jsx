export default function StatCard({ title, value, icon, color = '#0071e3', sub }) {
  return (
    <div className="tt-card tt-stat p-3 h-100 d-flex align-items-center gap-3">
      <div className="tt-stat-icon" style={{ background: color }} aria-hidden="true">{icon}</div>
      <div className="min-w-0">
        <div className="text-muted small fw-semibold text-uppercase">{title}</div>
        <div className="fs-4 fw-bold lh-1 my-1">{value ?? '—'}</div>
        {sub ? <div className="text-muted small text-truncate">{sub}</div> : null}
      </div>
    </div>
  );
}

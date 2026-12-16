import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import BrandLockup from '../components/Brand';

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/#features', label: 'Features' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
  { to: '/track', label: 'Track Shipment' },
];

export default function PublicLayout() {
  const { hash, pathname } = useLocation();
  useEffect(() => {
    if (!hash) return undefined;
    const id = hash.slice(1);
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    return () => clearTimeout(t);
  }, [hash, pathname]);
  return (
    <div className="lg-public">
      <header className="lg-public-header">
        <BrandLockup variant="dark" to="/" size={38} />
        <nav className="lg-public-nav" aria-label="Public">
          {NAV.map((n) => (
            <NavLink key={n.label} to={n.to} end={n.end} className={({ isActive }) => (isActive && n.end ? 'active' : '')}>
              {n.label}
            </NavLink>
          ))}
          <Link to="/login" className="btn btn-primary btn-sm fw-bold px-3 py-2" style={{ borderRadius: 999 }}>Sign in</Link>
        </nav>
      </header>

      <main className="lg-public-main">
        <Outlet />
      </main>

      <footer className="lg-public-footer">
        <div className="lg-wrap py-5">
          <div className="row g-4">
            <div className="col-md-5">
              <BrandLockup variant="light" size={44} />
              <p className="small mt-3 mb-0" style={{ color: '#9db9d9', maxWidth: 380 }}>
                ROUTEX is a smart truck tracking and fleet management platform designed to help logistics
                businesses monitor vehicles, manage drivers, track shipments, and improve transportation operations.
              </p>
            </div>
            <nav className="col-6 col-md-2" aria-label="Product">
              <div className="lg-footer-title">Product</div>
              <div className="d-flex flex-column gap-2 small">
                <Link to="/#features">Features</Link>
                <Link to="/track">Track a shipment</Link>
                <Link to="/faq">FAQ</Link>
                <Link to="/contact">Contact</Link>
              </div>
            </nav>
            <nav className="col-6 col-md-2" aria-label="Company">
              <div className="lg-footer-title">Company</div>
              <div className="d-flex flex-column gap-2 small">
                <Link to="/#about">About ROUTEX</Link>
                <Link to="/privacy">Privacy Policy</Link>
                <Link to="/terms">Terms &amp; Conditions</Link>
              </div>
            </nav>
            <nav className="col-6 col-md-3" aria-label="Account">
              <div className="lg-footer-title">Account</div>
              <div className="d-flex flex-column gap-2 small">
                <Link to="/login">Sign in to dashboard</Link>
                <Link to="/register">Create an account</Link>
                <Link to="/forgot-password">Reset password</Link>
              </div>
            </nav>
          </div>
          <div className="d-flex flex-wrap justify-content-between gap-2 mt-4 pt-3 small" style={{ borderTop: '1px solid rgba(255,255,255,0.1)', color: '#7e9cc0' }}>
            <span>© {new Date().getFullYear()} ROUTEX – Smart Fleet Management</span>
            <span style={{ letterSpacing: '.16em' }}>SMART ROUTES. SMARTER LOGISTICS.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

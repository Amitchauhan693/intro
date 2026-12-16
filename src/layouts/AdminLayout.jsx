import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import MobileNav from '../components/MobileNav';
import Seo from '../components/Seo';
import { BrandMark, BRAND } from '../components/Brand';

const TITLES = {
  '/dashboard': 'Dashboard',
  '/live-tracking': 'Live Tracking',
  '/driver-location': 'Share My Location',
  '/reports': 'Reports & Analytics',
  '/settings': 'Settings',
  '/trucks': 'Trucks',
  '/trucks/new': 'Add / Edit Truck',
  '/drivers': 'Drivers',
  '/shipments': 'Shipments',
  '/shipments/new': 'Create / Edit Shipment',
};

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem('routex_sidebar_collapsed') === '1'; } catch { return false; }
  });
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    try { localStorage.setItem('routex_sidebar_collapsed', collapsed ? '1' : '0'); } catch { /* private mode */ }
  }, [collapsed]);

  const handleSearch = (q) => {
    if (!q) return;
    if (/^TT-/i.test(q)) navigate(`/track?q=${encodeURIComponent(q)}`);
    else navigate(`/live-tracking?q=${encodeURIComponent(q)}`);
  };

  const title = TITLES[pathname] || 'ROUTEX';

  return (
    <div className={`tt-shell ${open ? 'sidebar-open' : ''} ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <Seo title={`${title} | ROUTEX – Smart Fleet Management`} description="Private ROUTEX fleet management workspace. Sign-in required." path={pathname} noindex />
      <a className="tt-skip-link" href="#tt-main-content">Skip to main content</a>
      <aside className="tt-sidebar" aria-label="ROUTEX sidebar">
        <Sidebar collapsed={collapsed} onNavigate={() => setOpen(false)} />
      </aside>
      {open && <button type="button" className="tt-sidebar-backdrop border-0 p-0" aria-label="Close menu" onClick={() => setOpen(false)} />}
      <div className="tt-main">
        <Navbar
          onToggleSidebar={() => setOpen((v) => !v)}
          onSearch={handleSearch}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((v) => !v)}
        />
        <main className="tt-content flex-grow-1" id="tt-main-content" tabIndex={-1}><Outlet /></main>
        <footer className="tt-footer">
          <BrandMark size={18} />
          <span><strong className="text-body-secondary">ROUTEX</strong> – Smart Fleet Management © {new Date().getFullYear()}</span>
          <span className="tt-footer-tagline">{BRAND.tagline}</span>
        </footer>
      </div>
      <MobileNav onMenu={() => setOpen(true)} />
    </div>
  );
}

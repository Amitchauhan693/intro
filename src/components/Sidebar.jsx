import { NavLink } from 'react-router-dom';
import { FiGrid, FiMap, FiTruck, FiUsers, FiPackage, FiBarChart2, FiSettings, FiRadio, FiGlobe } from 'react-icons/fi';
import useAuth from '../hooks/useAuth';
import BrandLockup from './Brand';

const items = [
  { to: '/dashboard', label: 'Dashboard', icon: <FiGrid /> },
  { to: '/live-tracking', label: 'Live Tracking', icon: <FiMap /> },
  { to: '/trucks', label: 'Trucks', icon: <FiTruck /> },
  { to: '/drivers', label: 'Drivers', icon: <FiUsers /> },
  { to: '/shipments', label: 'Shipments', icon: <FiPackage /> },
  { to: '/driver-location', label: 'Share My Location', icon: <FiRadio />, roles: ['driver', 'admin', 'manager'] },
  { to: '/reports', label: 'Reports', icon: <FiBarChart2 /> },
  { to: '/settings', label: 'Settings', icon: <FiSettings /> },
  { to: '/track', label: 'Public Tracking', icon: <FiGlobe /> },
];

export default function Sidebar({ onNavigate, collapsed = false }) {
  const { profile } = useAuth();
  return (
    <>
      <div className="tt-brand">
        <BrandLockup variant="light" to="/dashboard" size={42} />
      </div>
      <nav className="tt-nav" aria-label="Main">
        {items.filter((i) => !i.roles || i.roles.includes(profile?.role)).map((i) => (
          <NavLink
            key={i.to}
            to={i.to}
            onClick={onNavigate}
            title={collapsed ? i.label : undefined}
            aria-label={i.label}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <span aria-hidden="true">{i.icon}</span>
            <span className="tt-nav-label">{i.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="tt-sidebar-user small">
        <span className="tt-sidebar-user-text">
          <span className="fw-semibold text-white text-truncate d-block">{profile?.full_name || 'User'}</span>
          <span className="text-capitalize">{profile?.role || ''}</span>
        </span>
      </div>
    </>
  );
}

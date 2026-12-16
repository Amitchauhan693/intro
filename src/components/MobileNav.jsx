import { NavLink } from 'react-router-dom';
import { FiGrid, FiMap, FiTruck, FiPackage, FiMenu } from 'react-icons/fi';

const ITEMS = [
  { to: '/dashboard', label: 'Home', icon: <FiGrid /> },
  { to: '/live-tracking', label: 'Tracking', icon: <FiMap /> },
  { to: '/trucks', label: 'Trucks', icon: <FiTruck /> },
  { to: '/shipments', label: 'Shipments', icon: <FiPackage /> },
];

/** iPhone-style floating pill bottom navigation (visible <992px). */
export default function MobileNav({ onMenu }) {
  return (
    <nav className="tt-mobile-nav" aria-label="Primary">
      {ITEMS.map((i) => (
        <NavLink key={i.to} to={i.to} aria-label={i.label}>
          <span aria-hidden="true">{i.icon}</span>
          <span>{i.label}</span>
        </NavLink>
      ))}
      <button type="button" onClick={onMenu} aria-label="Open menu">
        <span aria-hidden="true"><FiMenu /></span>
        <span>Menu</span>
      </button>
    </nav>
  );
}

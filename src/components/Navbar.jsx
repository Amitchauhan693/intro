import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMenu, FiSearch, FiLogOut, FiUser, FiChevronsLeft, FiChevronsRight } from 'react-icons/fi';
import useAuth from '../hooks/useAuth';
import { signOut } from '../services/authService';
import { isSupabaseConfigured } from '../services/supabase';
import Notification from './Notification';
import BrandLockup from './Brand';

export default function Navbar({ onToggleSidebar, onSearch, collapsed = false, onToggleCollapse }) {
  const { profile, setSessionProfile } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onDoc = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const handleLogout = async () => {
    await signOut();
    setSessionProfile(null);
    navigate('/login', { replace: true });
  };
  const submitSearch = (e) => {
    e.preventDefault();
    onSearch?.(query.trim());
  };

  return (
    <header className="tt-topbar">
      <button type="button" className="btn btn-light border d-lg-none rounded-circle d-grid place-items-center" style={{ width: 40, height: 40 }} onClick={onToggleSidebar} aria-label="Toggle menu">
        <FiMenu />
      </button>
      <button type="button" className="btn btn-light border d-none d-lg-grid place-items-center rounded-circle tt-collapse-btn" onClick={onToggleCollapse} aria-expanded={!collapsed} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
        {collapsed ? <FiChevronsRight /> : <FiChevronsLeft />}
      </button>
      <BrandLockup variant="dark" to="/dashboard" size={34} className="tt-topbar-brand" />
      <form onSubmit={submitSearch} className="d-none d-md-flex align-items-center gap-2 flex-grow-1" style={{ maxWidth: 380 }}>
        <div className="input-group input-group-sm">
          <span className="input-group-text bg-white"><FiSearch /></span>
          <input className="form-control" placeholder="Search registration / tracking no…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search" />
        </div>
      </form>
      <div className="flex-grow-1 d-md-none" />
      {!isSupabaseConfigured && <span className="tt-badge-demo d-none d-sm-inline-block" title="Supabase not configured — data is stored locally in this browser">Demo mode</span>}
      <Notification />
      <div className="position-relative" ref={menuRef}>
        <button type="button" className="btn btn-light border d-flex align-items-center gap-2 rounded-pill py-1 px-2" onClick={() => setMenuOpen((v) => !v)} aria-haspopup="menu" aria-expanded={menuOpen}>
          <span className="rounded-circle bg-primary text-white d-grid place-items-center fw-bold" style={{ width: 30, height: 30, fontSize: '.8rem' }}>
            {(profile?.full_name || 'U').trim().charAt(0).toUpperCase()}
          </span>
          <span className="d-none d-sm-block small fw-semibold text-start lh-1">
            <span className="d-block text-truncate" style={{ maxWidth: 120 }}>{profile?.full_name || 'User'}</span>
            <span className="text-muted text-capitalize" style={{ fontSize: '.72rem' }}>{profile?.role || ''}</span>
          </span>
        </button>
        {menuOpen && (
          <div className="tt-card tt-pop position-absolute end-0 mt-2 py-2 shadow" style={{ width: 210, zIndex: 1050 }} role="menu">
            <div className="px-3 py-1 small text-muted"><FiUser className="me-1" />{profile?.email}</div>
            <button type="button" className="dropdown-item d-flex align-items-center gap-2" onClick={handleLogout}><FiLogOut /> Logout</button>
          </div>
        )}
      </div>
    </header>
  );
}

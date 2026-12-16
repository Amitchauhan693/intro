import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Loading from './Loading';

// allowedRoles: e.g. ['admin','manager'] — omit to allow any signed-in user.
export default function ProtectedRoute({ allowedRoles }) {
  const { profile, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="container py-5"><Loading label="Restoring your session…" /></div>;
  if (!profile) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (allowedRoles && !allowedRoles.includes(profile.role)) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

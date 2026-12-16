import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import ProtectedRoute from './components/ProtectedRoute';
import Loading from './components/Loading';
import AdminLayout from './layouts/AdminLayout';
import AuthLayout from './layouts/AuthLayout';
import PublicLayout from './layouts/PublicLayout';

const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const LiveTracking = lazy(() => import('./pages/LiveTracking'));
const Trucks = lazy(() => import('./pages/Trucks'));
const AddTruck = lazy(() => import('./pages/AddTruck'));
const Drivers = lazy(() => import('./pages/Drivers'));
const Shipments = lazy(() => import('./pages/Shipments'));
const AddShipment = lazy(() => import('./pages/AddShipment'));
const Reports = lazy(() => import('./pages/Reports'));
const Settings = lazy(() => import('./pages/Settings'));
const PublicTrack = lazy(() => import('./pages/PublicTrack'));
const DriverLocation = lazy(() => import('./pages/DriverLocation'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Home = lazy(() => import('./pages/Home'));
const Faq = lazy(() => import('./pages/Faq'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const Contact = lazy(() => import('./pages/Contact'));

const fall = <div className="container py-5"><Loading label="Loading page…" /></div>;

export default function App() {
  return (
    <NotificationProvider>
      <AuthProvider>
        <Suspense fallback={fall}>
          <Routes>
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
            </Route>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/faq" element={<Faq />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/contact" element={<Contact />} />
            </Route>
            <Route path="/track" element={<PublicTrack />} />
            <Route element={<AdminLayout />}>
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/live-tracking" element={<LiveTracking />} />
                <Route path="/driver-location" element={<DriverLocation />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/trucks" element={<Trucks />} />
                <Route path="/drivers" element={<Drivers />} />
                <Route path="/shipments" element={<Shipments />} />
              </Route>
              <Route element={<ProtectedRoute allowedRoles={['admin', 'manager']} />}>
                <Route path="/trucks/new" element={<AddTruck />} />
                <Route path="/shipments/new" element={<AddShipment />} />
              </Route>
            </Route>
            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </NotificationProvider>
  );
}

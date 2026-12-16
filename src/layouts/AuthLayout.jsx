import { Outlet, useLocation } from 'react-router-dom';
import BrandLockup from '../components/Brand';
import Seo from '../components/Seo';

const TITLES = {
  '/login': 'Login',
  '/register': 'Register',
  '/forgot-password': 'Forgot Password',
  '/reset-password': 'Reset Password',
};

export default function AuthLayout() {
  const { pathname } = useLocation();
  return (
    <div className="tt-auth-wrap">
      <Seo title={`${TITLES[pathname] || 'Login'} | ROUTEX – Smart Fleet Management`} description="Sign in to ROUTEX smart fleet management. Private workspace — authentication required." path={pathname} noindex />
      <div className="w-100 d-flex flex-column align-items-center">
        <div className="tt-auth-brand">
          <BrandLockup variant="light" size={54} />
        </div>
        <Outlet />
      </div>
    </div>
  );
}

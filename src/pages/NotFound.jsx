import { Link } from 'react-router-dom';
import BrandLockup from '../components/Brand';
import Seo from '../components/Seo';

export default function NotFound() {
  return (
    <div className="tt-auth-wrap">
      <Seo title="Page Not Found | ROUTEX – Smart Fleet Management" description="The page you requested could not be found on ROUTEX." path="/404" noindex />
      <div className="w-100 d-flex flex-column align-items-center">
        <div className="tt-auth-brand">
          <BrandLockup variant="light" size={54} />
        </div>
        <div className="tt-auth-card text-center">
          <div className="display-4 fw-bold text-primary">404</div>
          <p className="text-muted">This page could not be found.</p>
          <Link to="/dashboard" className="btn btn-primary fw-bold">Go to ROUTEX dashboard</Link>
        </div>
      </div>
    </div>
  );
}

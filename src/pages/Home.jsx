import { Link } from 'react-router-dom';
import { FiMapPin, FiTruck, FiUsers, FiPackage, FiBarChart2, FiShield, FiNavigation, FiClipboard, FiCheckCircle, FiArrowRight } from 'react-icons/fi';
import Seo from '../components/Seo';
import VantaBackground from '../components/VantaBackground';
import { BrandMark } from '../components/Brand';
import useAuth from '../hooks/useAuth';

const FEATURES = [
  { icon: <FiNavigation />, title: 'Live GPS truck tracking', text: 'Follow authorized trucks on an interactive map with speed, last-update time and route history. Positions arrive in real time via Supabase Realtime, and drivers share genuine device GPS from their phone.' },
  { icon: <FiTruck />, title: 'Fleet management', text: 'Keep every vehicle in one register — registration, type, brand, model, capacity, fuel, insurance and registration expiry, assigned driver and live status, with search and filters.' },
  { icon: <FiUsers />, title: 'Driver management', text: 'Manage driver profiles, licences, availability and truck assignments, and see driver activity and delivery performance in one place.' },
  { icon: <FiPackage />, title: 'Shipment tracking', text: 'Create shipments, assign a truck and driver, and move them through Pending, Assigned, Picked Up, In Transit, Delivered, Delayed and Cancelled. Customers follow safe status updates on the public tracking page.' },
  { icon: <FiBarChart2 />, title: 'Reports & analytics', text: 'Daily, weekly and monthly shipment views, truck utilization, driver performance and delivery performance — with date filters, CSV export and printable reports.' },
  { icon: <FiShield />, title: 'Secure by design', text: 'Supabase authentication, role-based access for Admin, Manager and Driver, and PostgreSQL Row Level Security protecting every record. The public page never exposes phone numbers or driver details.' },
];

export default function Home() {
  const { profile } = useAuth();
  return (
    <>
      <Seo
        title="ROUTEX – Smart Fleet Management | Truck Tracking & Fleet Management Software"
        description="ROUTEX is a smart truck tracking and fleet management platform. Intelligent GPS tracking, vehicle and driver management, shipment tracking and logistics analytics. Smart routes. Smarter logistics."
        path="/"
      />

      <section className="lg-hero" aria-labelledby="home-hero-title">
        <VantaBackground />
        <div className="lg-hero-overlay" aria-hidden="true" />
        <div className="lg-hero-content">
        <span className="lg-chip"><BrandMark size={16} /> Transportation &amp; Logistics Technology</span>
        <h1 id="home-hero-title">Smart truck tracking and fleet management, <span className="lg-grad-text">in one platform.</span></h1>
        <p className="lg-hero-lead">
          ROUTEX is a smart truck tracking and fleet management platform designed to help logistics businesses
          monitor vehicles, manage drivers, track shipments, and improve transportation operations.
        </p>
        <div className="lg-hero-actions">
          <Link to="/track" className="btn btn-primary"><FiPackage className="me-2" />Track a shipment</Link>
          <Link to={profile ? '/dashboard' : '/login'} className="btn lg-btn-ghost"><FiNavigation className="me-2" />{profile ? 'Open dashboard' : 'Sign in to ROUTEX'}</Link>
        </div>
        <div className="lg-hero-points" aria-label="Platform highlights">
          <span>Live GPS positions</span><span>Fleet &amp; driver management</span><span>Shipment status tracking</span><span>Reports &amp; analytics</span>
        </div>
        </div>
      </section>

      <section className="lg-section" id="features" aria-labelledby="features-title">
        <div className="lg-wrap">
          <div className="lg-section-head">
            <span className="lg-eyebrow">Features</span>
            <h2 id="features-title">Everything a fleet operation needs</h2>
            <p className="text-muted mb-0">ROUTEX brings vehicle tracking, driver management, shipment operations and reporting together in one secure, role-based workspace.</p>
          </div>
          <div className="row g-3">
            {FEATURES.map((f) => (
              <div className="col-md-6 col-lg-4" key={f.title}>
                <article className="tt-card lg-feature-card">
                  <div className="lg-feature-icon" aria-hidden="true">{f.icon}</div>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lg-section pt-0" id="about" aria-labelledby="about-title">
        <div className="lg-wrap">
          <div className="lg-section-head">
            <span className="lg-eyebrow">About ROUTEX</span>
            <h2 id="about-title">What is ROUTEX?</h2>
            <p className="text-muted mb-0">
              ROUTEX is a next-generation Truck Tracking and Fleet Management Platform. It provides intelligent GPS
              tracking, vehicle management, driver management, shipment tracking and logistics analytics for
              transportation and logistics businesses of every size.
            </p>
          </div>
          <div className="row g-3">
            {[
              { n: '1', icon: <FiClipboard />, title: 'Set up your fleet', text: 'Add trucks and drivers, assign vehicles, and create shipments with pickup, destination and expected delivery dates.' },
              { n: '2', icon: <FiMapPin />, title: 'Track live positions', text: 'Drivers share real GPS from their phone with the in-app “Share My Location” page, and dispatch sees updates live on the map. Hardware trackers can also post securely through the GPS ingest Edge Function.' },
              { n: '3', icon: <FiCheckCircle />, title: 'Deliver & report', text: 'Update shipment status at every step, let customers follow along on the public tracking page, and review daily, weekly and monthly performance reports.' },
            ].map((s) => (
              <div className="col-md-4" key={s.n}>
                <article className="tt-card lg-feature-card">
                  <div className="d-flex align-items-center justify-content-between mb-1">
                    <span className="lg-step-num" aria-hidden="true">{s.n}</span>
                    <span className="text-primary fs-5" aria-hidden="true">{s.icon}</span>
                  </div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lg-section pt-0" aria-labelledby="track-cta-title">
        <div className="lg-wrap">
          <div className="lg-cta-panel">
            <span className="lg-chip mb-3"><FiPackage /> Public shipment tracking</span>
            <h2 id="track-cta-title" className="fw-bold mt-3">Waiting on a delivery?</h2>
            <p className="mx-auto mb-4" style={{ color: '#b9d6f7', maxWidth: 560 }}>
              Enter the tracking number from your booking to see current status, route and expected delivery.
              Only safe delivery information is shown — never phone numbers or driver details.
            </p>
            <Link to="/track" className="btn btn-primary px-4 py-2 fw-bold" style={{ borderRadius: 999 }}>Track your shipment <FiArrowRight className="ms-1" /></Link>
            <div className="mt-4">
              <Link to="/faq" className="small fw-semibold" style={{ color: '#9fdcff' }}>New to ROUTEX? Read the FAQ</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

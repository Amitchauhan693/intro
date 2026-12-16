import { Link } from 'react-router-dom';
import Seo from '../components/Seo';

export const FAQS = [
  {
    q: 'What is ROUTEX?',
    a: 'ROUTEX is a smart truck tracking and fleet management platform designed to help logistics businesses monitor vehicles, manage drivers, track shipments, and improve transportation operations. It combines intelligent GPS tracking, vehicle management, driver management, shipment tracking and logistics analytics in one secure application.',
  },
  {
    q: 'How does truck tracking work?',
    a: 'A truck’s position is recorded as GPS coordinates with a timestamp. In ROUTEX, drivers share their real device location from the mobile-first “Share My Location” page using the browser Geolocation API, and updates appear on the operations map in real time through Supabase Realtime. GPS hardware can also send positions securely to ROUTEX through a protected ingest endpoint.',
  },
  {
    q: 'What is fleet management software?',
    a: 'Fleet management software helps a business organise and monitor its vehicles and drivers. ROUTEX manages truck records (registration, type, capacity, fuel, insurance and registration expiry), driver profiles and assignments, shipment lifecycles, and reporting — so dispatch teams can see fleet status, utilisation and delivery performance in one place.',
  },
  {
    q: 'How can businesses monitor vehicles?',
    a: 'With ROUTEX, dispatchers sign in to a role-based dashboard showing live truck positions, status (Active, Idle, Offline, Maintenance), speed and last-update time, plus search by registration number and filters by vehicle status. Alerts highlight expired insurance and delayed shipments.',
  },
  {
    q: 'How can customers track shipments?',
    a: 'Customers open the public tracking page at /track and enter the tracking number from their booking. They can see the current delivery status, pickup and destination, and the expected delivery date. No account is needed, and no private information — such as customer phone numbers or driver details — is ever shown publicly.',
  },
  {
    q: 'What information is needed to track a shipment?',
    a: 'Only the tracking number provided when the shipment was booked (for example, the number printed on your booking confirmation). If a tracking number cannot be found, check for typing errors or contact the business that arranged the shipment.',
  },
  {
    q: 'Who can use ROUTEX, and what can each role do?',
    a: 'Admins have full platform access, including user and system management. Managers can manage trucks, drivers and shipments and view reports. Drivers see their own assignments, update permitted shipment statuses, and share their GPS location. Permissions are enforced in the database with PostgreSQL Row Level Security, not only in the interface.',
  },
  {
    q: 'Is my fleet data secure?',
    a: 'ROUTEX uses Supabase Authentication and Row Level Security so each role can only access the records it is authorised for. The frontend uses only the publishable anon key; privileged operations run server-side. The public tracking page deliberately exposes only safe shipment fields.',
  },
  {
    q: 'What is demo mode?',
    a: 'If Supabase is not configured, ROUTEX runs in a clearly labelled demo mode where data is stored only in your browser and seeded positions are flagged as simulated. Demo positions are never presented as live hardware GPS. Connecting Supabase switches the platform to live, secured data.',
  },
];

export default function Faq() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
  return (
    <>
      <Seo
        title="FAQ | ROUTEX – Smart Fleet Management"
        description="Answers about ROUTEX truck tracking and fleet management software: what ROUTEX is, how GPS truck tracking works, how businesses monitor vehicles, and how customers track shipments."
        path="/faq"
        jsonLd={jsonLd}
      />
      <section className="lg-section" aria-labelledby="faq-title">
        <div className="lg-wrap">
          <div className="lg-section-head">
            <span className="lg-eyebrow">Frequently asked questions</span>
            <h1 id="faq-title" className="fw-bold">ROUTEX FAQ</h1>
            <p className="text-muted mb-0">Straight answers about truck tracking, fleet management software and tracking your shipment with ROUTEX.</p>
          </div>
          <div className="lg-prose">
            {FAQS.map((f) => (
              <details key={f.q} className="tt-card lg-faq-item">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
            <p className="text-center mt-4 mb-0">
              Ready to check a delivery? <Link to="/track" className="fw-semibold">Track your shipment</Link>
              {' · '}Still have questions? <Link to="/contact" className="fw-semibold">Contact us</Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

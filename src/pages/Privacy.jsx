import { Link } from 'react-router-dom';
import Seo from '../components/Seo';

export default function Privacy() {
  return (
    <>
      <Seo
        title="Privacy Policy | ROUTEX – Smart Fleet Management"
        description="How ROUTEX handles account, fleet operations and GPS location data, what the public shipment tracking page shows, and how data is secured with Supabase Row Level Security."
        path="/privacy"
      />
      <section className="lg-section" aria-labelledby="privacy-title">
        <div className="lg-wrap">
          <div className="lg-prose">
            <span className="lg-eyebrow text-center d-block">Legal</span>
            <h1 id="privacy-title" className="fw-bold text-center mb-2">Privacy Policy</h1>
            <p className="text-muted text-center small mb-4">Last updated: December 2026</p>

            <h2>What ROUTEX is</h2>
            <p>
              ROUTEX is a smart truck tracking and fleet management platform. This policy explains, in plain
              language, what information the platform processes and how it is protected. It applies to the ROUTEX
              website and application.
            </p>

            <h2>Information we process</h2>
            <ul>
              <li><strong>Account information</strong> — name, email address and role (Admin, Manager or Driver) used for sign-in.</li>
              <li><strong>Fleet operations data</strong> — truck, driver and shipment records that your organisation enters into ROUTEX, including customer names and phone numbers recorded on shipments.</li>
              <li><strong>Location data</strong> — GPS coordinates, speed and timestamps recorded only when a driver shares location from the “Share My Location” page, or when an authorised GPS device sends a position. Location sharing is never simulated silently: demo positions are clearly labelled.</li>
            </ul>

            <h2>Public shipment tracking</h2>
            <p>
              The public tracking page at <Link to="/track">/track</Link> shows only safe fields — tracking number,
              status, pickup and destination addresses, expected delivery date and last-updated time. It never
              exposes customer phone numbers, driver personal details or internal notes.
            </p>

            <h2>How information is used</h2>
            <ul>
              <li>To operate the platform: authenticate users, enforce roles, show live positions and produce reports.</li>
              <li>To notify authorised users about operational events such as delayed shipments or expired documents.</li>
              <li>We do not sell personal information.</li>
            </ul>

            <h2>Security</h2>
            <p>
              Data is stored in PostgreSQL with Row Level Security policies enforcing role-based access at the
              database level. The browser application uses only Supabase’s publishable anon key; privileged keys
              never ship to the frontend. Access to the admin application requires authentication.
            </p>

            <h2>Demo mode</h2>
            <p>
              When Supabase is not configured, ROUTEX runs in a labelled demo mode: data is stored only in your
              browser’s local storage on your device and is not transmitted to ROUTEX servers.
            </p>

            <h2>Your control</h2>
            <p>
              Fleet and shipment records are controlled by your organisation. Account holders can request updates or
              deletion of their account information; drivers can stop location sharing at any time from the
              “Share My Location” page.
            </p>

            <h2>Contact</h2>
            <p>
              Questions about privacy? Use the <Link to="/contact">contact page</Link> or speak to your ROUTEX
              administrator.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

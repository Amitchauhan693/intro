import { Link } from 'react-router-dom';
import Seo from '../components/Seo';

export default function Terms() {
  return (
    <>
      <Seo
        title="Terms & Conditions | ROUTEX – Smart Fleet Management"
        description="Terms for using the ROUTEX truck tracking and fleet management platform, covering accounts, roles, GPS location data, public shipment tracking and acceptable use."
        path="/terms"
      />
      <section className="lg-section" aria-labelledby="terms-title">
        <div className="lg-wrap">
          <div className="lg-prose">
            <span className="lg-eyebrow text-center d-block">Legal</span>
            <h1 id="terms-title" className="fw-bold text-center mb-2">Terms &amp; Conditions</h1>
            <p className="text-muted text-center small mb-4">Last updated: December 2026</p>

            <h2>1. The service</h2>
            <p>
              ROUTEX – Smart Fleet Management is a truck tracking and fleet management platform providing GPS
              tracking, vehicle management, driver management, shipment tracking and logistics analytics.
              Features available to you depend on your role (Admin, Manager or Driver) and your organisation’s
              configuration.
            </p>

            <h2>2. Accounts and roles</h2>
            <ul>
              <li>You are responsible for keeping your credentials secure and for activity under your account.</li>
              <li>Admins manage users and platform settings; Managers manage fleet operations and reports; Drivers access their own assignments and share GPS location.</li>
              <li>Access is enforced by database Row Level Security policies. Attempting to access data outside your authorised scope is prohibited.</li>
            </ul>

            <h2>3. GPS and location data</h2>
            <p>
              Live positions come from driver devices using the browser Geolocation API or from GPS hardware
              integrated through secure backend endpoints. GPS accuracy depends on device, signal and network
              conditions. Clearly labelled simulated/demo positions are illustrative only and are not live
              tracking data.
            </p>

            <h2>4. Public shipment tracking</h2>
            <p>
              The public tracking page shows limited, safe shipment information so recipients can follow a
              delivery. Tracking numbers should be treated like delivery references: anyone who has a valid
              tracking number can view that shipment’s public status. Do not share tracking numbers publicly.
            </p>

            <h2>5. Acceptable use</h2>
            <ul>
              <li>Use ROUTEX only for lawful fleet and logistics operations.</li>
              <li>Do not attempt to bypass authentication, role checks or Row Level Security.</li>
              <li>Do not misuse another organisation’s data or enter data you are not authorised to process.</li>
            </ul>

            <h2>6. Availability and liability</h2>
            <p>
              ROUTEX is provided “as is” without guarantees of uninterrupted availability or error-free operation.
              To the extent permitted by law, ROUTEX is not liable for losses arising from inaccurate GPS data,
              third-party map data, or reliance on tracking information for time-critical decisions.
            </p>

            <h2>7. Privacy</h2>
            <p>
              How ROUTEX handles personal and location data is described in our{' '}
              <Link to="/privacy">Privacy Policy</Link>.
            </p>

            <h2>8. Changes</h2>
            <p>These terms may be updated from time to time. Continued use of ROUTEX after changes take effect constitutes acceptance of the updated terms.</p>
          </div>
        </div>
      </section>
    </>
  );
}

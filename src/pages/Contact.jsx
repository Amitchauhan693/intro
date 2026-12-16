import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiPackage, FiHelpCircle } from 'react-icons/fi';
import Seo from '../components/Seo';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', topic: 'General question', message: '' });

  const openMail = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`ROUTEX — ${form.topic} (from ${form.name || 'website visitor'})`);
    const body = encodeURIComponent(`${form.message}\n\n— ${form.name}\nReply-to: ${form.email}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };
  const f = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  return (
    <>
      <Seo
        title="Contact ROUTEX | ROUTEX – Smart Fleet Management"
        description="Contact ROUTEX about the truck tracking and fleet management platform, tracking a shipment, or account help. Fastest routes to answers: public tracking, FAQ and your ROUTEX administrator."
        path="/contact"
      />
      <section className="lg-section" aria-labelledby="contact-title">
        <div className="lg-wrap">
          <div className="lg-section-head">
            <span className="lg-eyebrow">Contact</span>
            <h1 id="contact-title" className="fw-bold">Talk to us</h1>
            <p className="text-muted mb-0">Questions about ROUTEX, shipments or accounts — start here. For fleet operations help, your organisation’s ROUTEX administrator can assist immediately.</p>
          </div>

          <div className="row g-3 justify-content-center mb-4">
            <div className="col-md-4">
              <Link to="/track" className="tt-card lg-feature-card d-block text-decoration-none">
                <div className="lg-feature-icon" aria-hidden="true"><FiPackage /></div>
                <h3 className="text-body">Track a shipment</h3>
                <p>Have a tracking number? Public tracking shows live status and expected delivery instantly.</p>
              </Link>
            </div>
            <div className="col-md-4">
              <Link to="/faq" className="tt-card lg-feature-card d-block text-decoration-none">
                <div className="lg-feature-icon" aria-hidden="true"><FiHelpCircle /></div>
                <h3 className="text-body">Read the FAQ</h3>
                <p>How truck tracking works, roles and permissions, and what you need to track a shipment.</p>
              </Link>
            </div>
            <div className="col-md-4">
              <div className="tt-card lg-feature-card">
                <div className="lg-feature-icon" aria-hidden="true"><FiMail /></div>
                <h3>Message us by email</h3>
                <p>Use the form below — it opens your email app with your message addressed and ready to send. Add the recipient address for the ROUTEX team or your administrator.</p>
              </div>
            </div>
          </div>

          <form onSubmit={openMail} className="tt-card p-3 p-md-4 mx-auto" style={{ maxWidth: 640 }}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold" htmlFor="ct-name">Your name</label>
                <input id="ct-name" className="form-control" value={form.name} onChange={(e) => f('name', e.target.value)} required autoComplete="name" />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold" htmlFor="ct-email">Your email</label>
                <input id="ct-email" type="email" className="form-control" value={form.email} onChange={(e) => f('email', e.target.value)} required autoComplete="email" />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold" htmlFor="ct-topic">Topic</label>
                <select id="ct-topic" className="form-select" value={form.topic} onChange={(e) => f('topic', e.target.value)}>
                  <option>General question</option>
                  <option>Shipment tracking help</option>
                  <option>Account &amp; access</option>
                  <option>Fleet platform enquiry</option>
                  <option>Privacy</option>
                </select>
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold" htmlFor="ct-msg">Message</label>
                <textarea id="ct-msg" className="form-control" rows="5" value={form.message} onChange={(e) => f('message', e.target.value)} required />
              </div>
            </div>
            <button type="submit" className="btn btn-primary fw-bold w-100 mt-3"><FiMail className="me-1" /> Compose email</button>
            <p className="small text-muted text-center mb-0 mt-2">Opens your configured email app — nothing is sent until you press send there.</p>
          </form>
        </div>
      </section>
    </>
  );
}

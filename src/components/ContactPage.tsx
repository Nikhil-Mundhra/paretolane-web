import { ArrowLeft, ArrowUpRight, Clock, Mail, MessageCircle } from 'lucide-react';
import { CorridorBrandMark } from './CorridorBrandMark';
import {
  CONTACT_INFO,
  type ComingSoonScenarioId,
  type PageRoute,
} from '../data/siteContent';

interface ContactPageProps {
  selectedScenario: ComingSoonScenarioId | null;
  onNavigate: (route: PageRoute, scenario?: ComingSoonScenarioId | null) => void;
}

const SCENARIO_LABELS: Record<ComingSoonScenarioId, string> = {
  biologics: 'Cipla JNPT → Fujairah Bypass → Etihad PharmaLife (GDP Biologics)',
  ev: 'KIZAD Bonded Rail & 46% Origin Value-Add Proof (UAE-India CEPA)',
};

export function ContactPage({ selectedScenario, onNavigate }: ContactPageProps) {
  const scenarioLabel = selectedScenario ? SCENARIO_LABELS[selectedScenario] : null;

  return (
    <section className="ds-coming-soon-stage" aria-label="Contact ParetoLane">
      <div className="ds-container ds-coming-soon-wrap">
        <div className="ds-coming-soon-card">
          <div className="ds-coming-soon-head">
            <span className="ds-coming-soon-badge">
              <Clock size={13} aria-hidden="true" />
              <span>Coming Soon · Private Pilot &amp; Early Access</span>
            </span>
            <CorridorBrandMark size={28} />
          </div>

          <h1 className="ds-coming-soon-title">Contact Us</h1>
          <p className="ds-coming-soon-lead">
            ParetoLane is onboarding GCC freight forwarders, ports, and pharmaceutical cold-chain
            operators ahead of our Live Digital Twin launch. Reach out directly by email or
            WhatsApp to request early access or discuss a corridor pilot.
          </p>

          {scenarioLabel && (
            <div className="ds-contact-context">
              <span className="ds-case-pill">Selected Scenario</span>
              <strong>{scenarioLabel}</strong>
            </div>
          )}

          <div className="ds-contact-grid">
            <article className="ds-contact-card">
              <div className="ds-contact-card-head">
                <span className="ds-contact-icon">
                  <Mail size={18} aria-hidden="true" />
                </span>
                <div>
                  <h2>Email</h2>
                  <span className="ds-contact-meta mono">{CONTACT_INFO.email}</span>
                </div>
              </div>
              <p>
                Send corridor routes, pilot inquiries, or partnership questions directly to our
                team.
              </p>
              <a href={CONTACT_INFO.mailto} className="ds-cta-pill">
                <Mail size={14} aria-hidden="true" />
                <span>Email Us</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </article>

            <article className="ds-contact-card">
              <div className="ds-contact-card-head">
                <span className="ds-contact-icon">
                  <MessageCircle size={18} aria-hidden="true" />
                </span>
                <div>
                  <h2>WhatsApp</h2>
                  <span className="ds-contact-meta mono">Direct founder line</span>
                </div>
              </div>
              <p>
                Message us directly on WhatsApp for a fast walkthrough or early access to the Live
                Digital Twin.
              </p>
              <a
                href={CONTACT_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ds-cta-pill"
              >
                <MessageCircle size={14} aria-hidden="true" />
                <span>Message on WhatsApp</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </article>
          </div>

          <div className="ds-coming-soon-actions">
            <button
              type="button"
              className="ds-secondary-link"
              onClick={() => onNavigate('/')}
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Back to Overview</span>
            </button>
            <span className="ds-coming-soon-note mono">
              Abu Dhabi · Dubai · Sohar · Nhava Sheva
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

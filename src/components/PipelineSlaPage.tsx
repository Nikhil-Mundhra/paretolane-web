import { ArrowRight, Clock, Radio } from 'lucide-react';
import {
  FAQS,
  GATEWAY_NODES,
  METHODOLOGY_STEPS,
  SLA_STAGES,
  TELEMETRY_SOURCES,
  type ComingSoonScenarioId,
  type PageRoute,
} from '../data/siteContent';

interface PipelineSlaPageProps {
  onNavigate: (route: PageRoute, scenario?: ComingSoonScenarioId | null) => void;
}

export function PipelineSlaPage({ onNavigate }: PipelineSlaPageProps) {
  return (
    <>
      <section className="ds-subpage-hero">
        <div className="ds-container ds-subpage-hero-inner">
          <span className="ds-coming-soon-badge">
            <Clock size={13} aria-hidden="true" />
            <span>Latency Contract · &lt; 400 ms P99 End-to-End</span>
          </span>
          <h1 className="ds-subpage-title">Deterministic Verification Pipeline &amp; SLA</h1>
          <p className="ds-subpage-lead">
            Heavy OCR executes asynchronously upon vessel departure from Nhava Sheva, and external
            telemetry streams update cached corridor snapshots in the background—so every live
            reroute solve completes in under 400 milliseconds with formal compliance proofs.
          </p>
          <div className="ds-hero-actions">
            <a
              href="/contact"
              className="ds-cta-pill"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact', null);
              }}
            >
              <span>Live Twin — Coming Soon</span>
              <ArrowRight size={14} aria-hidden="true" />
            </a>
            <a
              href="/capabilities"
              className="ds-secondary-link"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/capabilities');
              }}
            >
              Explore Engine Capabilities
            </a>
          </div>
        </div>
      </section>

      <section className="ds-section">
        <div className="ds-container">
          <h2 className="ds-section-title">Stage-by-stage latency budget and guarantees.</h2>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby="sla-table-caption"
            className="ds-table-wrapper"
          >
            <table className="ds-data-table ds-sla-table">
              <caption id="sla-table-caption" className="ds-table-caption">
                End-to-end sub-400 ms P99 execution pipeline budget and formal guarantees
              </caption>
              <thead>
                <tr>
                  <th scope="col">Pipeline Stage</th>
                  <th scope="col">Runtime Stack</th>
                  <th scope="col">Latency SLA</th>
                  <th scope="col">Formal &amp; Operational Guarantee</th>
                </tr>
              </thead>
              <tbody>
                {SLA_STAGES.map((stage) => (
                  <tr key={stage.stage}>
                    <th scope="row">{stage.stage}</th>
                    <td className="mono">{stage.runtime}</td>
                    <td>
                      <code className="ds-sla-code tabular">{stage.budget}</code>
                    </td>
                    <td>{stage.guarantee}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="ds-section ds-deferred-section">
        <div className="ds-container">
          <h2 className="ds-section-title">Six-step neuro-symbolic execution flow.</h2>
          <div className="ds-method-table">
            {METHODOLOGY_STEPS.map((step) => (
              <div key={step.num} className="ds-method-row">
                <span className="ds-method-num tabular">{step.num}.</span>
                <div className="ds-method-name">
                  <strong>{step.title}</strong>
                  <span className="tabular">{step.timing}</span>
                </div>
                <p className="ds-method-desc">{step.detail}</p>
              </div>
            ))}
          </div>

          <h2 className="ds-section-title ds-sub-section-title">
            Active corridor gateways and customs zones.
          </h2>
          <div className="ds-gateway-grid" aria-label="Corridor gateways and customs zones">
            {GATEWAY_NODES.map((g) => (
              <div key={g.code} className="ds-gateway-cell">
                <span className="ds-gateway-code mono">{g.code}</span>
                <strong>{g.name}</strong>
                <span className="ds-gateway-zone mono">{g.zone}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ds-section ds-deferred-section">
        <div className="ds-container">
          <h2 className="ds-section-title">Asynchronous telemetry ingestion layer.</h2>
          <div className="ds-telemetry-grid">
            {TELEMETRY_SOURCES.map((src) => (
              <article key={src.layer} className="ds-telemetry-card">
                <div className="ds-telemetry-head">
                  <Radio size={15} aria-hidden="true" />
                  <strong>{src.layer}</strong>
                </div>
                <span className="ds-telemetry-providers mono">{src.providers}</span>
                <p>{src.role}</p>
                <span className="ds-telemetry-cadence tabular">{src.cadence}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="ds-section ds-deferred-section">
        <div className="ds-container">
          <h2 className="ds-section-title">Platform Architecture &amp; Operations FAQ</h2>
          <div className="ds-faq-list">
            {FAQS.map((item) => (
              <details key={item.q} className="ds-faq-item">
                <summary>{item.q}</summary>
                <div className="ds-faq-answer">{item.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

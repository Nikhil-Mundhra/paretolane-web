import { useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronRight, Clock, Cpu, ShieldCheck } from 'lucide-react';
import {
  CAPABILITIES,
  VERTICALS,
  type ComingSoonScenarioId,
  type PageRoute,
} from '../data/siteContent';

interface CapabilitiesPageProps {
  onNavigate: (route: PageRoute, scenario?: ComingSoonScenarioId | null) => void;
}

export function CapabilitiesPage({ onNavigate }: CapabilitiesPageProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeCap = CAPABILITIES[activeIndex];

  return (
    <>
      <section className="ds-subpage-hero">
        <div className="ds-container ds-subpage-hero-inner">
          <span className="ds-coming-soon-badge">
            <Clock size={13} aria-hidden="true" />
            <span>Core Engine · Private Pilot Coming Soon</span>
          </span>
          <h1 className="ds-subpage-title">Neuro-Symbolic Corridor Capabilities</h1>
          <p className="ds-subpage-lead">
            ParetoLane pairs sub-millisecond graph neural pruning with Z3 formal verification and
            exact HiGHS MILP optimization—guaranteeing customs, CEPA tariff, and cold-chain
            legality before any route reaches dispatch.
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
              href="/pipeline-sla"
              className="ds-secondary-link"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/pipeline-sla');
              }}
            >
              Inspect &lt; 400 ms Pipeline SLA
            </a>
          </div>
        </div>
      </section>

      <section className="ds-section">
        <div className="ds-container">
          <h2 className="ds-section-title">Five deterministic engine layers.</h2>
          <div className="ds-capabilities-grid">
            <div className="ds-capability-canvas" aria-live="polite">
              <div className="ds-cap-badge">{activeCap.metric}</div>
              <h3>
                {activeCap.num}. {activeCap.title}
              </h3>
              <p>{activeCap.summary}</p>
              <div className="ds-cap-flow">
                {activeCap.nodes.map((nodeLabel, idx) => (
                  <div key={nodeLabel} className="ds-cap-node-wrap">
                    <div className="ds-cap-node">
                      <Cpu size={14} aria-hidden="true" />
                      <span>{nodeLabel}</span>
                    </div>
                    {idx < activeCap.nodes.length - 1 && (
                      <span className="ds-cap-link" aria-hidden="true">
                        →
                      </span>
                    )}
                  </div>
                ))}
              </div>
              <ul className="ds-invariant-list">
                {activeCap.invariants.map((inv) => (
                  <li key={inv}>
                    <ShieldCheck size={15} aria-hidden="true" />
                    <span>{inv}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="ds-capability-list"
              role="tablist"
              aria-label="Engine capability selector"
            >
              {CAPABILITIES.map((cap, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={cap.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`ds-capability-item ${isActive ? 'active' : ''}`}
                    onClick={() => setActiveIndex(idx)}
                  >
                    <span className="ds-cap-num tabular">{cap.num}.</span>
                    <span className="ds-cap-title">{cap.title}</span>
                    <ChevronRight size={16} className="ds-cap-arrow" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="ds-section ds-deferred-section">
        <div className="ds-container">
          <h2 className="ds-section-title">Specification breakdown across all five modules.</h2>
          <div className="ds-cap-detail-grid">
            {CAPABILITIES.map((cap) => (
              <article key={cap.id} className="ds-cap-detail-card">
                <div className="ds-vertical-top">
                  <span className="ds-vertical-pill tabular">{cap.num}</span>
                  <span className="ds-vertical-tag">{cap.metric}</span>
                </div>
                <h3>{cap.title}</h3>
                <p>{cap.summary}</p>
                <ul className="ds-invariant-list ds-invariant-compact">
                  {cap.invariants.map((inv) => (
                    <li key={inv}>
                      <CheckCircle2 size={14} aria-hidden="true" />
                      <span>{inv}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="ds-section ds-deferred-section">
        <div className="ds-container">
          <h2 className="ds-section-title">Freight verticals across the Gulf corridor.</h2>
          <div className="ds-verticals-grid">
            {VERTICALS.map((v) => (
              <div key={v.num} className="ds-vertical-card">
                <div className="ds-vertical-top">
                  <span className="ds-vertical-pill tabular">{v.num}</span>
                  <span className="ds-vertical-tag">{v.tag}</span>
                </div>
                <h3>{v.title}</h3>
                <p>{v.desc}</p>
                <div className="ds-vertical-metric">
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>{v.metric}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

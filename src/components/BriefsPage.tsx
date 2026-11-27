import { useState } from 'react';
import { ArrowRight, BookOpen, Clock, FileText } from 'lucide-react';
import {
  CORRIDOR_EVIDENCE_SIGNALS,
  INSIGHTS,
  type ComingSoonScenarioId,
  type PageRoute,
} from '../data/siteContent';

interface BriefsPageProps {
  onNavigate: (route: PageRoute, scenario?: ComingSoonScenarioId | null) => void;
}

export function BriefsPage({ onNavigate }: BriefsPageProps) {
  const [selectedId, setSelectedId] = useState<string>(INSIGHTS[0].id);
  const activeBrief = INSIGHTS.find((b) => b.id === selectedId) ?? INSIGHTS[0];

  return (
    <>
      <section className="ds-subpage-hero">
        <div className="ds-container ds-subpage-hero-inner">
          <span className="ds-coming-soon-badge">
            <BookOpen size={13} aria-hidden="true" />
            <span>Technical &amp; Market Dossier · 2022–2026</span>
          </span>
          <h1 className="ds-subpage-title">Research &amp; Corridor Briefs</h1>
          <p className="ds-subpage-lead">
            Engineering briefs and primary-sourced corridor evidence covering Z3 formal customs
            verification, Strait of Hormuz diversion economics, and pharmaceutical cold-chain
            handoff physics.
          </p>
        </div>
      </section>

      <section className="ds-section">
        <div className="ds-container">
          <div className="ds-signals-grid" aria-label="Verified corridor market signals">
            {CORRIDOR_EVIDENCE_SIGNALS.map((sig) => (
              <div key={sig.label} className="ds-signal-card">
                <strong className="ds-signal-value tabular">{sig.value}</strong>
                <span className="ds-signal-label">{sig.label}</span>
                <span className="ds-signal-source mono">{sig.source}</span>
              </div>
            ))}
          </div>

          <h2 className="ds-section-title ds-sub-section-title">Select a brief to read</h2>
          <div className="ds-insights-grid">
            {INSIGHTS.map((post) => {
              const isSelected = post.id === activeBrief.id;
              return (
                <button
                  key={post.id}
                  type="button"
                  aria-pressed={isSelected}
                  className={`ds-insight-card ds-insight-selectable ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => setSelectedId(post.id)}
                >
                  <img
                    src={post.img}
                    alt={post.alt}
                    width={400}
                    height={225}
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="ds-insight-meta">
                    <span>{post.category}</span>
                    <span>
                      {post.date} · {post.readTime}
                    </span>
                  </div>
                  <h3>{post.title}</h3>
                  <p className="ds-insight-excerpt">{post.excerpt}</p>
                </button>
              );
            })}
          </div>

          <article className="ds-brief-reader" aria-live="polite">
            <div className="ds-brief-reader-head">
              <div className="ds-brief-reader-meta">
                <span className="ds-case-pill">{activeBrief.category}</span>
                <span className="mono">{activeBrief.date}</span>
                <span>
                  <Clock size={13} aria-hidden="true" /> {activeBrief.readTime}
                </span>
              </div>
              <h2>{activeBrief.title}</h2>
              <p className="ds-brief-reader-excerpt">{activeBrief.excerpt}</p>
              <div className="ds-case-metrics tabular">
                {activeBrief.keyMetrics.map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </div>
            </div>

            <div className="ds-brief-reader-body">
              {activeBrief.sections.map((sec) => (
                <section key={sec.heading} className="ds-brief-section">
                  <h3>{sec.heading}</h3>
                  <p>{sec.body}</p>
                </section>
              ))}
            </div>

            <div className="ds-brief-refs">
              <div className="ds-brief-refs-head">
                <FileText size={14} aria-hidden="true" />
                <strong>Primary Sources &amp; Standards Referenced</strong>
              </div>
              <ul>
                {activeBrief.references.map((ref) => (
                  <li key={ref}>{ref}</li>
                ))}
              </ul>
            </div>

            <div className="ds-coming-soon-actions">
              <a
                href="/contact"
                className="ds-cta-pill"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/contact', null);
                }}
              >
                <span>Preview Live Twin · Coming Soon</span>
                <ArrowRight size={14} aria-hidden="true" />
              </a>
              <a
                href="/case-studies"
                className="ds-secondary-link"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/case-studies');
                }}
              >
                View Corridor Case Studies
              </a>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}

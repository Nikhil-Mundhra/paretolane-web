import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Cpu,
  Pause,
  Play,
} from 'lucide-react';
import {
  CAPABILITIES,
  FAQS,
  GATEWAY_NODES,
  INSIGHTS,
  METHODOLOGY_STEPS,
  SLA_STAGES,
  STOCK_MEDIA,
  VERTICALS,
  type ComingSoonScenarioId,
  type PageRoute,
} from '../data/siteContent';

interface CorridorHomepageProps {
  onNavigate: (route: PageRoute, scenario?: ComingSoonScenarioId | null) => void;
}

const HERO_FLIP_WORDS = ['Z3+MILP', 'Cold-Chain', 'CEPA 0%', 'Bonded Rail'] as const;

function HeroWordFlip() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % HERO_FLIP_WORDS.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className="ds-hero-flip" aria-live="off">
      {HERO_FLIP_WORDS[index]}
    </span>
  );
}

export function CorridorHomepage({ onNavigate }: CorridorHomepageProps) {
  const [activeCapIndex, setActiveCapIndex] = useState(0);
  const [showreelPlaying, setShowreelPlaying] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const showreelVideoRef = useRef<HTMLVideoElement | null>(null);

  const activeCap = CAPABILITIES[activeCapIndex];

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === 'undefined') return;

    const reducedMotionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const syncReducedMotion = (prefersReduced: boolean) => {
      for (const video of root.querySelectorAll<HTMLVideoElement>(
        'video[autoplay], video[data-autoplay="true"]'
      )) {
        if (prefersReduced) {
          video.removeAttribute('autoplay');
          video.pause?.();
        }
      }
    };
    if (reducedMotionQuery) {
      syncReducedMotion(reducedMotionQuery.matches);
    }

    const onMotionChange = (event: MediaQueryListEvent) => syncReducedMotion(event.matches);
    reducedMotionQuery?.addEventListener?.('change', onMotionChange);

    const supportsLazyMedia =
      typeof HTMLMediaElement !== 'undefined' &&
      Object.hasOwn(HTMLMediaElement.prototype, 'loading');

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      const lazyVideos = root.querySelectorAll<HTMLVideoElement>('video[loading="lazy"]');
      const activateVideo = (media: HTMLVideoElement) => {
        const wantsAutoplay =
          media.dataset.autoplay === 'true' && !reducedMotionQuery?.matches;
        if (!supportsLazyMedia || wantsAutoplay) {
          if (!supportsLazyMedia) {
            if (media.dataset.src) {
              media.src = media.dataset.src;
              delete media.dataset.src;
            }
            for (const srcEl of media.querySelectorAll<HTMLSourceElement>('source[data-src]')) {
              if (srcEl.dataset.src) {
                srcEl.src = srcEl.dataset.src;
                delete srcEl.dataset.src;
              }
            }
          }
          const targetPreload = media.dataset.preload;
          media.preload =
            targetPreload === 'auto' || targetPreload === 'metadata' || targetPreload === ''
              ? targetPreload
              : 'metadata';
          media.load?.();
        }
        if (wantsAutoplay) {
          void media.play?.()?.catch?.(() => {});
        }
        observer?.unobserve(media);
      };

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            activateVideo(entry.target as HTMLVideoElement);
          }
        },
        { rootMargin: '200px 0px' }
      );

      for (const media of lazyVideos) {
        if (!media.dataset.preload && media.preload && media.preload !== 'none') {
          media.dataset.preload = media.preload;
        }
        media.preload = 'none';
        const rect = media.getBoundingClientRect?.();
        const isLaidOut = rect != null && rect.width > 0 && rect.height > 0;
        const inViewport =
          isLaidOut && rect.bottom >= -200 && rect.top <= (window.innerHeight || 0) + 200;
        if (inViewport && media.dataset.autoplay === 'true' && !reducedMotionQuery?.matches) {
          activateVideo(media);
        } else {
          observer.observe(media);
        }
      }
    }

    return () => {
      reducedMotionQuery?.removeEventListener?.('change', onMotionChange);
      observer?.disconnect();
    };
  }, []);

  const handleToggleShowreel = () => {
    const vid = showreelVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      if (vid.readyState === 0) {
        vid.preload = 'auto';
        vid.load?.();
      }
      void vid.play?.()?.catch?.(() => {});
      setShowreelPlaying(true);
    } else {
      vid.pause?.();
      setShowreelPlaying(false);
    }
  };

  return (
    <div ref={rootRef}>
      {/* Architectural Split Hero */}
      <section id="top" className="ds-hero" aria-label="Corridor Hero">
        <div className="ds-container ds-hero-grid">
          <div className="ds-hero-copy">
            <div className="ds-hero-status-row">
              <span className="ds-coming-soon-badge">
                <Clock size={13} aria-hidden="true" />
                <span>Coming Soon · Private Corridor Pilot</span>
              </span>
            </div>
            <h1 className="ds-hero-h1">
              Unmatched <HeroWordFlip />{' '}
              <span className="ds-hero-h1-suffix">Routing</span>
            </h1>
            <p className="ds-hero-sub">
              The Autonomous Cargo Rerouting &amp; Customs Engine — deterministic multimodal
              rerouting and Z3 SMT compliance verification across the India, Oman, UAE, and Europe
              trade corridor.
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
                Engine Architecture
              </a>
            </div>
          </div>

          <div className="ds-hero-contract" aria-label="Pipeline latency contract">
            <div className="ds-contract-head">
              <span>End-to-end solver contract</span>
              <span className="ds-contract-sla tabular">&lt; 400 ms P99</span>
            </div>
            <div className="ds-contract-rows">
              {SLA_STAGES.map((item) => (
                <div key={item.stage} className="ds-contract-row">
                  <div>
                    <strong>{item.stage}</strong>
                    <span>{item.role}</span>
                  </div>
                  <code className="tabular">{item.budget}</code>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Capabilities Showcase */}
      <section id="capabilities" className="ds-section ds-deferred-section">
        <div className="ds-container">
          <div className="ds-section-head-row">
            <h2 className="ds-section-title">Explore our neuro-symbolic capabilities.</h2>
            <a
              href="/capabilities"
              className="ds-secondary-link"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/capabilities');
              }}
            >
              Full Capabilities Spec <ArrowRight size={14} aria-hidden="true" />
            </a>
          </div>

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
            </div>

            <div
              className="ds-capability-list"
              role="tablist"
              aria-label="Engine capability selector"
            >
              {CAPABILITIES.map((cap, idx) => {
                const isActive = idx === activeCapIndex;
                return (
                  <button
                    key={cap.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`ds-capability-item ${isActive ? 'active' : ''}`}
                    onClick={() => setActiveCapIndex(idx)}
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

      {/* Featured Case Studies + Showreel */}
      <section id="case-studies" className="ds-section ds-deferred-section">
        <div className="ds-container">
          <div className="ds-section-head-row">
            <h2 className="ds-section-title">
              Resolving high-stakes multimodal disruptions with formal proofs.
            </h2>
            <a
              href="/case-studies"
              className="ds-secondary-link"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/case-studies');
              }}
            >
              All Case Studies <ArrowRight size={14} aria-hidden="true" />
            </a>
          </div>

          <div className="ds-case-stack">
            <article className="ds-case-card">
              <div className="ds-case-media">
                <video
                  key={STOCK_MEDIA.maritimeVideo}
                  muted
                  loop
                  playsInline
                  preload="none"
                  data-autoplay="true"
                  width={640}
                  height={360}
                  poster={STOCK_MEDIA.posterMaritime}
                  aria-label="Stock maritime container terminal vessel berthing timelapse"
                  {...({ loading: 'lazy' } as Record<string, string>)}
                >
                  <source src={STOCK_MEDIA.maritimeVideo} type="video/mp4" />
                </video>
              </div>
              <div className="ds-case-body">
                <span className="ds-case-pill">GDP Biologics: Sea, Rail &amp; Air</span>
                <h3>Cipla JNPT → Fujairah Bypass → Etihad PharmaLife</h3>
                <p>
                  When Strait of Hormuz holding delays combine with active reefer thermal drift, Z3
                  marks direct maritime routes UNSAT and shifts freight onto East-Coast UAE rail
                  and widebody cold-chain uplift.
                </p>
                <div className="ds-case-metrics tabular">
                  <span>-436h Transit</span>
                  <span>7.5 °C Arrival</span>
                  <span>$1.85M Protected</span>
                </div>
                <button
                  type="button"
                  className="ds-cta-pill ds-cta-sm"
                  onClick={() => onNavigate('/contact', 'biologics')}
                >
                  <span>Twin scenario · Coming Soon</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              </div>
            </article>

            <article className="ds-case-card ds-case-reverse">
              <div className="ds-case-media">
                <video
                  key={STOCK_MEDIA.railVideo}
                  muted
                  loop
                  playsInline
                  preload="none"
                  data-autoplay="true"
                  width={640}
                  height={360}
                  poster={STOCK_MEDIA.posterRail}
                  aria-label="Stock intermodal freight train corridor footage"
                  {...({ loading: 'lazy' } as Record<string, string>)}
                >
                  <source src={STOCK_MEDIA.railVideo} type="video/mp4" />
                </video>
              </div>
              <div className="ds-case-body">
                <span className="ds-case-pill">EV Drivetrains: UAE-India CEPA</span>
                <h3>KIZAD Bonded Rail &amp; 46% Origin Value-Add Proof</h3>
                <p>
                  Validates strict 0% bilateral CEPA tariff eligibility across transshipment hops
                  while disqualifying unbonded spot trucking that would forfeit customs seals.
                </p>
                <div className="ds-case-metrics tabular">
                  <span>0% CEPA Duty</span>
                  <span>100% Sealed e-TIR</span>
                  <span>SAT Verified</span>
                </div>
                <button
                  type="button"
                  className="ds-cta-pill ds-cta-sm"
                  onClick={() => onNavigate('/contact', 'ev')}
                >
                  <span>Twin scenario · Coming Soon</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              </div>
            </article>
          </div>

          <div className="ds-showreel-frame">
            <video
              key={STOCK_MEDIA.showreelVideo}
              ref={showreelVideoRef}
              muted
              loop
              playsInline
              preload="none"
              data-autoplay="true"
              width={1280}
              height={540}
              poster={STOCK_MEDIA.posterShowreel}
              onPlay={() => setShowreelPlaying(true)}
              onPause={() => setShowreelPlaying(false)}
              aria-label="Stock container port and freight rail operations showreel"
              {...({ loading: 'lazy' } as Record<string, string>)}
            >
              <source src={STOCK_MEDIA.showreelVideo} type="video/mp4" />
            </video>
            <div className="ds-showreel-bar">
              <span>Corridor Operations: Maritime &amp; Intermodal Flow</span>
              <button
                type="button"
                className="ds-play-btn"
                onClick={handleToggleShowreel}
                aria-label={
                  showreelPlaying
                    ? 'Pause corridor stock showreel'
                    : 'Play corridor stock showreel'
                }
              >
                {showreelPlaying ? <Pause size={15} /> : <Play size={15} />}
                <span>{showreelPlaying ? 'Pause' : 'Play Reel'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6-Step Methodology & Active Gateways */}
      <section id="methodology" className="ds-section ds-deferred-section">
        <div className="ds-container">
          <div className="ds-section-head-row">
            <h2 className="ds-section-title">Inside our deterministic verification pipeline.</h2>
            <a
              href="/pipeline-sla"
              className="ds-secondary-link"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/pipeline-sla');
              }}
            >
              View Pipeline SLA <ArrowRight size={14} aria-hidden="true" />
            </a>
          </div>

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

      {/* Corridor Verticals & Briefs */}
      <section id="insights" className="ds-section ds-deferred-section">
        <div className="ds-container">
          <h2 className="ds-section-title">Freight resilience across the Gulf corridor.</h2>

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

          <div className="ds-section-head-row ds-sub-section-title">
            <h2 className="ds-section-title">Research and Corridor Briefs</h2>
            <a
              href="/briefs"
              className="ds-secondary-link"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/briefs');
              }}
            >
              Read Full Briefs <ArrowRight size={14} aria-hidden="true" />
            </a>
          </div>
          <div className="ds-insights-grid">
            {INSIGHTS.map((post) => (
              <a
                key={post.id}
                href="/briefs"
                className="ds-insight-card ds-insight-link"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/briefs');
                }}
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
                  <span>{post.date}</span>
                </div>
                <h3>{post.title}</h3>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Architecture FAQ */}
      <section className="ds-section ds-deferred-section">
        <div className="ds-container">
          <h2 className="ds-section-title">Platform Architecture &amp; Operations</h2>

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
    </div>
  );
}

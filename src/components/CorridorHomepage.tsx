import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Cpu, Layers, Pause, Play, ShieldCheck } from 'lucide-react';
import { HeroCorridorMap, type MapHoverDetail } from './HeroCorridorMap';
import {
  STOCK_MEDIA,
  type ComingSoonScenarioId,
  type PageRoute,
} from '../data/siteContent';

let cachedDisplayTransitionSupport: boolean | undefined;
function canTransitionDisplay(): boolean {
  if (cachedDisplayTransitionSupport !== undefined) return cachedDisplayTransitionSupport;
  if (
    typeof window === 'undefined' ||
    !window.CSS?.supports?.('transition-behavior', 'allow-discrete') ||
    !document.body
  ) {
    cachedDisplayTransitionSupport = false;
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedDisplayTransitionSupport = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedDisplayTransitionSupport;
}

interface CorridorHomepageProps {
  onNavigate: (route: PageRoute, scenario?: ComingSoonScenarioId | null) => void;
}

const HERO_PROOF_METRICS = [
  { value: '< 400 ms', label: 'Verified reroute SLA' },
  { value: '0%', label: 'Hallucinated customs routes' },
  { value: '2°C–8°C', label: 'Formal GDP cold-chain proof' },
  { value: '$101.25B', label: 'India–UAE corridor trade' },
] as const;

const HOME_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Formally Verified Compliance',
    desc: 'Every candidate route is mathematically checked against GCC customs law, India-UAE CEPA 0% tariffs, and cold-chain thermal limits before dispatch.',
    href: '/capabilities' as PageRoute,
    linkLabel: 'Capabilities',
  },
  {
    icon: Layers,
    title: 'Multimodal Sea, Rail & Air',
    desc: 'Shifts containers from congested ports onto Fujairah or Oman bypasses, bonded rail, and widebody air bridges in one optimization step.',
    href: '/case-studies' as PageRoute,
    linkLabel: 'Case Studies',
  },
  {
    icon: Cpu,
    title: 'Sub-400ms Pipeline SLA',
    desc: 'Combines async voyage ingestion, graph neural warm-starting, Z3 proving, and ready-to-submit Mirsal 2, ATLP, and Bayan filings.',
    href: '/pipeline-sla' as PageRoute,
    linkLabel: 'Pipeline SLA',
  },
] as const;

export function CorridorHomepage({ onNavigate }: CorridorHomepageProps) {
  const [showreelPlaying, setShowreelPlaying] = useState(false);
  const [mapCaption, setMapCaption] = useState('Hormuz Bypass · Sea → Rail → Air · Z3 SAT · 184 ms');
  const [hoverDetail, setHoverDetail] = useState<MapHoverDetail | null>(null);
  const [lastDetail, setLastDetail] = useState<MapHoverDetail | null>(null);
  const [cardHidden, setCardHidden] = useState(true);
  const [cardClosing, setCardClosing] = useState(false);
  const [dismissHoverTick, setDismissHoverTick] = useState(0);
  const hoverCardRef = useRef<HTMLDivElement | null>(null);
  const showreelVideoRef = useRef<HTMLVideoElement | null>(null);

  const handlePriorityTextEnter = useCallback(() => {
    setDismissHoverTick((n) => n + 1);
  }, []);

  const handleHoverDetailChange = useCallback((detail: MapHoverDetail | null) => {
    setHoverDetail(detail);
    if (detail) {
      setLastDetail(detail);
      setCardClosing(false);
      setCardHidden(false);
    }
  }, []);

  // Discrete display exit fallback for browsers (e.g. Firefox) where display transitions don't defer
  useEffect(() => {
    if (hoverDetail !== null) return;
    const el = hoverCardRef.current;
    if (!el || cardHidden) return;

    if (canTransitionDisplay()) {
      setCardHidden(true);
      return;
    }

    let cancelled = false;
    setCardClosing(true);
    const timer = window.setTimeout(() => {
      if (!cancelled) {
        setCardClosing(false);
        setCardHidden(true);
      }
    }, 580);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [hoverDetail, cardHidden]);

  const activeHoverCard = hoverDetail ?? lastDetail;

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
    <>
      {/* 1. Full-Bleed Atmospheric Corridor Hero */}
      <section id="top" className="ds-hero ds-hero-fullbleed" aria-label="ParetoLane Hero">
        <HeroCorridorMap
          onCaptionChange={setMapCaption}
          onHoverDetailChange={handleHoverDetailChange}
          dismissHoverTick={dismissHoverTick}
        />
        <div className="hero-fullbleed-scrim" aria-hidden="true" />

        <div className="ds-container ds-hero-fullbleed-inner">
          <div
            className="ds-hero-copy ds-hero-fullbleed-copy"
            onPointerEnter={handlePriorityTextEnter}
          >
            <h1 className="ds-hero-h1 ds-hero-stage-h1">
              Sub-second rerouting when chokepoints close.
            </h1>
            <p className="ds-hero-sub">
              ParetoLane shifts blocked cargo across sea, bonded rail, and air—mathematically
              proving GCC customs, 0% CEPA tariffs, and 2°C–8°C cold-chain limits before dispatch.
            </p>
            <div className="ds-hero-actions">
              <a
                href="/contact"
                className="ds-cta-pill ds-cta-lg"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/contact', null);
                }}
              >
                <span>Request Pilot Access</span>
                <ArrowRight size={15} aria-hidden="true" />
              </a>
              <a
                href="/case-studies"
                className="ds-secondary-link ds-cta-lg"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/case-studies');
                }}
              >
                Case Studies
              </a>
            </div>
          </div>

          <div className="ds-hero-bottom-dock">
            <div className="ds-hero-hover-slot">
              <div
                ref={hoverCardRef}
                className={`hero-hover-card ${activeHoverCard ? `tone-${activeHoverCard.status}` : ''}`}
                hidden={cardHidden}
                data-closing={cardClosing ? '' : undefined}
                aria-live="polite"
              >
                {activeHoverCard && (
                  <>
                    <div className="hero-hover-card-top">
                      <span className="hero-hover-kind">{activeHoverCard.kind}</span>
                      <span className={`hero-hover-status tone-${activeHoverCard.status}`}>
                        {activeHoverCard.statusLabel}
                      </span>
                    </div>
                    <strong className="hero-hover-title">{activeHoverCard.title}</strong>
                    <p className="hero-hover-summary">{activeHoverCard.summary}</p>
                    <span className="hero-hover-meta mono">{activeHoverCard.meta}</span>
                  </>
                )}
              </div>
              <div className="ds-hero-live-caption mono" aria-live="polite">
                <span>{mapCaption}</span>
                <span className="ds-caption-hint-desktop"> · Hover ports or routes to inspect</span>
                <span className="ds-caption-hint-mobile"> · Tap ports or routes to inspect</span>
              </div>
            </div>
            <div
              className="ds-hero-proof-strip"
              aria-label="Corridor benchmarks"
              onPointerEnter={handlePriorityTextEnter}
            >
              {HERO_PROOF_METRICS.map((item) => (
                <div key={item.label} className="ds-hero-proof-cell">
                  <strong className="tabular">{item.value}</strong>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Three Crisp Pillars Routing Into Dedicated Pages */}
      <section className="ds-section ds-home-pillars">
        <div className="ds-container">
          <div className="ds-pillars-grid">
            {HOME_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <a
                  key={pillar.title}
                  href={pillar.href}
                  className="ds-pillar-card"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(pillar.href);
                  }}
                >
                  <span className="ds-pillar-icon">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <h2>{pillar.title}</h2>
                  <p>{pillar.desc}</p>
                  <span className="ds-pillar-link">
                    <span>{pillar.linkLabel}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Corridor Showreel & Pilot CTA */}
      <section className="ds-section ds-home-reel ds-deferred-section">
        <div className="ds-container">
          <div className="ds-showreel-frame ds-home-reel-frame">
            <video
              ref={showreelVideoRef}
              muted
              loop
              playsInline
              preload="metadata"
              width={1280}
              height={540}
              poster={STOCK_MEDIA.posterShowreel}
              onPlay={() => setShowreelPlaying(true)}
              onPause={() => setShowreelPlaying(false)}
              aria-label="Corridor maritime and intermodal freight operations showreel"
            >
              <source src={STOCK_MEDIA.showreelVideo} type="video/mp4" />
            </video>
            <div className="ds-showreel-bar">
              <span>India, Oman, UAE &amp; Europe Corridor · Private Pilot Onboarding</span>
              <div className="ds-reel-actions">
                <button
                  type="button"
                  className="ds-play-btn"
                  onClick={handleToggleShowreel}
                  aria-label={
                    showreelPlaying ? 'Pause corridor showreel' : 'Play corridor showreel'
                  }
                >
                  {showreelPlaying ? <Pause size={15} /> : <Play size={15} />}
                  <span>{showreelPlaying ? 'Pause' : 'Play Reel'}</span>
                </button>
                <a
                  href="/contact"
                  className="ds-cta-pill ds-cta-sm"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/contact', null);
                  }}
                >
                  <span>Contact Us</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

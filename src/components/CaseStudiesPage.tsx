import { useRef, useState } from 'react';
import { ArrowRight, Clock, Pause, Play, ShieldCheck } from 'lucide-react';
import {
  STOCK_MEDIA,
  type ComingSoonScenarioId,
  type PageRoute,
} from '../data/siteContent';

interface CaseStudiesPageProps {
  onNavigate: (route: PageRoute, scenario?: ComingSoonScenarioId | null) => void;
}

const ROUTE_COMPARISONS = [
  {
    scenario: 'Biologics & Vaccines (HS 3002.15)',
    baseline: 'Direct Hormuz Sea (INNSA → AEJEA → EUFRA) · 10d delay · UNSAT (> 8°C drift)',
    reroute: 'INNSA → AEFJR Fujairah → Etihad Rail → AEAUH Air → EUFRA · SAT',
    delta: '-436h transit · 7.5°C arrival · $1.85M protected',
  },
  {
    scenario: 'EV Drivetrains JIT (HS 8708)',
    baseline: 'Unbonded Oman Spot Truck · Forfeits 5% CEPA duty · UNSAT',
    reroute: 'INNSA → OMSOH Sohar → AEWAJ Sealed e-TIR → AEKHL KIZAD · SAT',
    delta: '0% CEPA duty preserved · 46% IN origin verified',
  },
  {
    scenario: 'Industrial Bulk TEUs (Mixed Reefers)',
    baseline: '8-day Hormuz berth queue · $250/TEU/day (AED 2k-3k/day 40ft reefer)',
    reroute: 'Coupled Sohar/Fujairah discharge + Al Wajajah Green Corridor · SAT',
    delta: '$2,000/TEU avoided demurrage · 9h border clearance',
  },
] as const;

export function CaseStudiesPage({ onNavigate }: CaseStudiesPageProps) {
  const [showreelPlaying, setShowreelPlaying] = useState(false);
  const showreelVideoRef = useRef<HTMLVideoElement | null>(null);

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
      <section className="ds-subpage-hero">
        <div className="ds-container ds-subpage-hero-inner">
          <span className="ds-coming-soon-badge">
            <Clock size={13} aria-hidden="true" />
            <span>Corridor Scenarios · Live Twin Coming Soon</span>
          </span>
          <h1 className="ds-subpage-title">
            Resolving high-stakes multimodal disruptions with formal proofs.
          </h1>
          <p className="ds-subpage-lead">
            Explore how ParetoLane proves cold-chain legality, preserves India-UAE CEPA 0% tariffs,
            and bifurcates mixed container fleets across sea, bonded rail/truck, and air bridges.
          </p>
        </div>
      </section>

      <section className="ds-section">
        <div className="ds-container">
          <div className="ds-case-stack">
            <article className="ds-case-card">
              <div className="ds-case-media">
                <video
                  muted
                  loop
                  playsInline
                  autoPlay
                  width={640}
                  height={360}
                  poster={STOCK_MEDIA.posterMaritime}
                  aria-label="Maritime container terminal vessel berthing timelapse"
                >
                  <source src={STOCK_MEDIA.maritimeVideo} type="video/mp4" />
                </video>
              </div>
              <div className="ds-case-body">
                <span className="ds-case-pill">Case 01 · GDP Biologics: Sea, Rail &amp; Air</span>
                <h3>Cipla JNPT → Fujairah Bypass → Etihad PharmaLife</h3>
                <p>
                  When Strait of Hormuz holding delays combine with active reefer thermal drift, Z3
                  proves direct maritime loops UNSAT under 2°C to 8°C Haynes MKT bounds and shifts
                  freight onto East-Coast UAE rail and widebody cold-chain uplift out of Abu Dhabi.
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
                  <span>Preview in Live Twin · Coming Soon</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              </div>
            </article>

            <article className="ds-case-card ds-case-reverse">
              <div className="ds-case-media">
                <video
                  muted
                  loop
                  playsInline
                  autoPlay
                  width={640}
                  height={360}
                  poster={STOCK_MEDIA.posterRail}
                  aria-label="Intermodal freight train corridor footage"
                >
                  <source src={STOCK_MEDIA.railVideo} type="video/mp4" />
                </video>
              </div>
              <div className="ds-case-body">
                <span className="ds-case-pill">Case 02 · EV Drivetrains: UAE-India CEPA</span>
                <h3>KIZAD Bonded Rail &amp; 46% Origin Value-Add Proof</h3>
                <p>
                  Validates strict 0% bilateral CEPA tariff eligibility across Oman-UAE overland
                  transshipment hops while disqualifying unbonded spot trucking that would break
                  customs seal lineage and trigger automatic 5% MFN duty forfeiture.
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
                  <span>Preview in Live Twin · Coming Soon</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="ds-section ds-deferred-section">
        <div className="ds-container">
          <h2 className="ds-section-title">Baseline disruption vs. formally verified reroute.</h2>
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="case-comparison-caption"
            className="ds-table-wrapper"
          >
            <table className="ds-data-table ds-case-table">
              <caption id="case-comparison-caption" className="ds-table-caption">
                Counterfactual comparison of blocked baseline routes against Z3-verified ParetoLane
                multimodal reroutes
              </caption>
              <thead>
                <tr>
                  <th scope="col">Corridor Scenario</th>
                  <th scope="col">Blocked / Non-Compliant Baseline</th>
                  <th scope="col">Verified Multimodal Reroute</th>
                  <th scope="col">Quantified Outcome</th>
                </tr>
              </thead>
              <tbody>
                {ROUTE_COMPARISONS.map((row) => (
                  <tr key={row.scenario}>
                    <th scope="row">{row.scenario}</th>
                    <td>{row.baseline}</td>
                    <td className="mono">{row.reroute}</td>
                    <td>
                      <span className="ds-table-outcome">
                        <ShieldCheck size={14} aria-hidden="true" />
                        <span>{row.delta}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="ds-showreel-frame">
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
              aria-label="Container port and freight rail operations showreel"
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
    </>
  );
}

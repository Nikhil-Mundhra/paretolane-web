import { ArrowLeft, ArrowRight, Clock, Cpu, Globe2, ShieldCheck, Terminal } from 'lucide-react';
import { CorridorBrandMark } from './CorridorBrandMark';
import type { ComingSoonScenarioId, PageRoute } from '../data/siteContent';

interface TwinComingSoonProps {
  selectedScenario: ComingSoonScenarioId | null;
  onNavigate: (route: PageRoute, scenario?: ComingSoonScenarioId | null) => void;
}

const SCENARIO_PREVIEWS: Record<
  ComingSoonScenarioId,
  {
    pill: string;
    title: string;
    corridor: string;
    summary: string;
    metrics: readonly string[];
  }
> = {
  biologics: {
    pill: 'GDP Biologics · Sea, Rail & Air',
    title: 'Cipla JNPT → Fujairah Bypass → Etihad PharmaLife',
    corridor: 'INNSA → AEFJR → AEAUH → EUFRA',
    summary:
      'Formal Z3 verification of 2°C to 8°C cold-chain thermal limits and India-UAE CEPA rules during Strait of Hormuz holding delays.',
    metrics: ['-436h Transit', '7.5 °C Arrival', '$1.85M Protected'],
  },
  ev: {
    pill: 'EV Drivetrains · UAE-India CEPA',
    title: 'KIZAD Bonded Rail & 46% Origin Value-Add Proof',
    corridor: 'INNSA → OMSOH → AEWAJ → AEKHL',
    summary:
      'Preserves 0% bilateral CEPA tariff status across Oman-UAE sealed e-TIR transit while disqualifying unbonded spot trucking.',
    metrics: ['0% CEPA Duty', '100% Sealed e-TIR', 'SAT Verified'],
  },
};

const UPCOMING_MODULES = [
  {
    icon: Globe2,
    title: 'Interactive Gulf Corridor Map',
    desc: 'Live disruption levers across Strait of Hormuz, Jebel Ali, Fujairah, Sohar, and Khalifa Port.',
  },
  {
    icon: ShieldCheck,
    title: 'Z3 Formal Proof Inspector',
    desc: 'Machine-checkable SAT/UNSAT certificates for GCC customs law, CEPA origin, and GDP thermal limits.',
  },
  {
    icon: Cpu,
    title: 'HiGHS Pareto MILP Solver',
    desc: 'Sub-400ms multimodal cargo splitting across sea, bonded truck/rail, and widebody air bridges.',
  },
  {
    icon: Terminal,
    title: 'Customs Payload Bridge',
    desc: 'Ready-to-submit JSON manifests for Dubai Trade Mirsal 2, Maqta ATLP, Oman Bayan, and Etihad Cargo.',
  },
] as const;

export function TwinComingSoon({ selectedScenario, onNavigate }: TwinComingSoonProps) {
  const preview = selectedScenario ? SCENARIO_PREVIEWS[selectedScenario] : null;

  return (
    <section className="ds-coming-soon-stage" aria-label="Live Digital Twin Coming Soon">
      <div className="ds-container ds-coming-soon-wrap">
        <div className="ds-coming-soon-card">
          <div className="ds-coming-soon-head">
            <span className="ds-coming-soon-badge">
              <Clock size={13} aria-hidden="true" />
              <span>Coming Soon · Private Pilot</span>
            </span>
            <CorridorBrandMark size={28} />
          </div>

          <h1 className="ds-coming-soon-title">Live Digital Twin Workstation</h1>
          <p className="ds-coming-soon-lead">
            We are preparing the interactive ParetoLane Command Center for public preview and GCC
            freight-forwarder pilots. The full neuro-symbolic rerouting workstation—connecting live
            maritime telemetry, Z3 compliance verification, and customs payload generation—is
            launching soon.
          </p>

          {preview && (
            <div className="ds-coming-soon-scenario" aria-label="Selected corridor scenario preview">
              <div className="ds-coming-soon-scenario-top">
                <span className="ds-case-pill">{preview.pill}</span>
                <span className="ds-coming-soon-corridor mono">{preview.corridor}</span>
              </div>
              <h2>{preview.title}</h2>
              <p>{preview.summary}</p>
              <div className="ds-case-metrics tabular">
                {preview.metrics.map((metric) => (
                  <span key={metric}>{metric}</span>
                ))}
              </div>
            </div>
          )}

          <div className="ds-coming-soon-grid">
            {UPCOMING_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <div key={mod.title} className="ds-coming-soon-module">
                  <div className="ds-coming-soon-module-head">
                    <Icon size={16} aria-hidden="true" />
                    <strong>{mod.title}</strong>
                  </div>
                  <p>{mod.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="ds-coming-soon-actions">
            <div className="ds-hero-actions">
              <a
                href="/contact"
                className="ds-cta-pill"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/contact', selectedScenario);
                }}
              >
                <span>Contact Us for Early Access</span>
                <ArrowRight size={14} aria-hidden="true" />
              </a>
              <button
                type="button"
                className="ds-secondary-link"
                onClick={() => onNavigate('/')}
              >
                <ArrowLeft size={14} aria-hidden="true" />
                <span>Back to Overview</span>
              </button>
            </div>
            <span className="ds-coming-soon-note mono">
              India · Oman · UAE · Europe Corridor · &lt; 400 ms P99 Target
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

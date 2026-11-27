import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react';
import landCountriesRaw from '../data/corridorLandData.json';

interface CountryPolygon {
  name: string;
  rings: [number, number][][];
  gulf: boolean;
}

const CORRIDOR_COUNTRIES = landCountriesRaw as unknown as CountryPolygon[];

const MAP_W = 780;
const MAP_H = 420;
const CAMERA = {
  centerLon: 61.2,
  centerLat: 23.2,
  zoom: 4.95,
};

function project(lon: number, lat: number): [number, number] {
  const scale = 256 * Math.pow(2, CAMERA.zoom);
  const toNorm = (lo: number, la: number): [number, number] => {
    const clamped = Math.max(-85.0511, Math.min(85.0511, la));
    const x = (lo + 180) / 360;
    const s = Math.sin((clamped * Math.PI) / 180);
    const y = 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI);
    return [x, y];
  };
  const [cx, cy] = toNorm(CAMERA.centerLon, CAMERA.centerLat);
  const [wx, wy] = toNorm(lon, lat);
  return [MAP_W / 2 + (wx - cx) * scale, MAP_H / 2 + (wy - cy) * scale];
}

function buildSmoothPath(points: readonly [number, number][]): string {
  if (points.length < 2) return '';
  const px = points.map(([lo, la]) => project(lo, la));
  if (px.length === 2) {
    return `M${px[0][0].toFixed(1)},${px[0][1].toFixed(1)} L${px[1][0].toFixed(1)},${px[1][1].toFixed(1)}`;
  }
  let d = `M${px[0][0].toFixed(1)},${px[0][1].toFixed(1)}`;
  for (let i = 1; i < px.length - 1; i++) {
    const midX = (px[i][0] + px[i + 1][0]) / 2;
    const midY = (px[i][1] + px[i + 1][1]) / 2;
    d += ` Q${px[i][0].toFixed(1)},${px[i][1].toFixed(1)} ${midX.toFixed(1)},${midY.toFixed(1)}`;
  }
  const last = px[px.length - 1];
  d += ` L${last[0].toFixed(1)},${last[1].toFixed(1)}`;
  return d;
}

function buildAirArc(from: [number, number], to: [number, number], lift = 54): string {
  const [x1, y1] = project(from[0], from[1]);
  const [x2, y2] = project(to[0], to[1]);
  const cx = (x1 + x2) / 2 + 12;
  const cy = (y1 + y2) / 2 - lift;
  return `M${x1.toFixed(1)},${y1.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
}

const PORTS = {
  INNSA: { lon: 72.9492, lat: 18.9499, code: 'INNSA', name: 'Nhava Sheva' },
  OMSLL: { lon: 54.0055, lat: 16.9408, code: 'OMSLL', name: 'Salalah' },
  OMSOH: { lon: 56.6267, lat: 24.5042, code: 'OMSOH', name: 'Sohar FZ' },
  AEFJR: { lon: 56.36, lat: 25.185, code: 'AEFJR', name: 'Fujairah' },
  AEWAJ: { lon: 56.155, lat: 24.798, code: 'AEWAJ', name: 'Al Wajajah' },
  AEJEA: { lon: 55.0273, lat: 24.9857, code: 'AEJEA', name: 'Jebel Ali' },
  AEKHL: { lon: 54.6775, lat: 24.8058, code: 'AEKHL', name: 'Khalifa KIZAD' },
  AEAUH: { lon: 54.6511, lat: 24.433, code: 'AEAUH', name: 'Zayed Air' },
  HORMUZ: { lon: 56.42, lat: 26.42, code: 'HORMUZ', name: 'Strait of Hormuz' },
  EU_EXIT: { lon: 44.6, lat: 30.8, code: 'EUFRA', name: 'Frankfurt Air Hub' },
} as const;

type HeroScenarioId = 'hormuz' | 'oman' | 'reefer';

interface HeroScenario {
  id: HeroScenarioId;
  tabLabel: string;
  cargo: string;
  solveMs: string;
  routeCode: string;
  blockedLabel: string;
  blockedReason: string;
  verifiedLabel: string;
  primaryMetric: string;
  secondaryMetric: string;
  payloads: string;
  seaPoints: readonly [number, number][];
  landPoints: readonly [number, number][];
  hasAirBridge: boolean;
  activeHubs: readonly (keyof typeof PORTS)[];
  highlightHub: keyof typeof PORTS;
  hazardNode: keyof typeof PORTS;
  hazardTitle: string;
  hazardSub: string;
  modeTag: string;
}

const SCENARIOS: readonly HeroScenario[] = [
  {
    id: 'hormuz',
    tabLabel: 'Hormuz Closure',
    cargo: '4 TEU Biologics · 2°C–8°C GDP',
    solveMs: '184 ms',
    routeCode: 'INNSA → AEFJR → AEAUH → EUFRA',
    blockedLabel: 'Direct Hormuz Sea · UNSAT',
    blockedReason: '+10d queue · 11.4°C excursion',
    verifiedLabel: 'Fujairah + Etihad Rail + Air',
    primaryMetric: '-436h transit · 7.5°C arrival',
    secondaryMetric: '$1.85M biologics protected',
    payloads: 'Mirsal 2 · ATLP · Etihad e-AWB',
    seaPoints: [
      [72.9492, 18.9499],
      [66.2, 21.8],
      [60.8, 23.9],
      [56.36, 25.185],
    ],
    landPoints: [
      [56.36, 25.185],
      [55.5, 24.75],
      [54.6511, 24.433],
    ],
    hasAirBridge: true,
    activeHubs: ['INNSA', 'AEFJR', 'AEAUH'],
    highlightHub: 'AEFJR',
    hazardNode: 'HORMUZ',
    hazardTitle: 'Strait of Hormuz',
    hazardSub: 'UNSAT · 97% transit drop',
    modeTag: 'Sea → Bonded Rail → Air Bridge',
  },
  {
    id: 'oman',
    tabLabel: 'Oman Green Lane',
    cargo: '12 TEU EV Drivetrains · CEPA 0%',
    solveMs: '142 ms',
    routeCode: 'INNSA → OMSOH → AEWAJ → AEKHL',
    blockedLabel: 'Hormuz + Unbonded Spot · UNSAT',
    blockedReason: 'Forfeits 5% CEPA duty',
    verifiedLabel: 'Sohar + Sealed e-TIR Green Lane',
    primaryMetric: '0% CEPA duty · 46% IN origin',
    secondaryMetric: '$2,000/TEU demurrage avoided',
    payloads: 'Oman Bayan · e-TIR · Maqta ATLP',
    seaPoints: [
      [72.9492, 18.9499],
      [66.0, 21.3],
      [60.5, 23.2],
      [56.6267, 24.5042],
    ],
    landPoints: [
      [56.6267, 24.5042],
      [56.155, 24.798],
      [54.6775, 24.8058],
    ],
    hasAirBridge: false,
    activeHubs: ['INNSA', 'OMSOH', 'AEWAJ', 'AEKHL'],
    highlightHub: 'OMSOH',
    hazardNode: 'HORMUZ',
    hazardTitle: 'Strait of Hormuz',
    hazardSub: 'UNSAT · Unbonded seal broken',
    modeTag: 'Sea → Sealed e-TIR Land Bridge',
  },
  {
    id: 'reefer',
    tabLabel: 'Reefer Fault',
    cargo: 'Active Reefer Alarm · +2.4°C/hr',
    solveMs: '168 ms',
    routeCode: 'INNSA → AEFJR → AEAUH → EUFRA',
    blockedLabel: 'Jebel Ali Sea Feeder · UNSAT',
    blockedReason: 'Breaches 8.0°C MKT in 3.2h',
    verifiedLabel: 'Emergency Fujairah Air-Sea Uplift',
    primaryMetric: '6.2°C arrival · MKT verified',
    secondaryMetric: 'AED 2,400/day reefer D&D avoided',
    payloads: 'Mirsal 2 · EU ICS2 PLACI · e-AWB',
    seaPoints: [
      [72.9492, 18.9499],
      [66.2, 21.8],
      [60.8, 23.9],
      [56.36, 25.185],
    ],
    landPoints: [
      [56.36, 25.185],
      [55.5, 24.75],
      [54.6511, 24.433],
    ],
    hasAirBridge: true,
    activeHubs: ['INNSA', 'AEFJR', 'AEAUH'],
    highlightHub: 'AEAUH',
    hazardNode: 'AEJEA',
    hazardTitle: 'Jebel Ali Berth Hold',
    hazardSub: 'UNSAT · Thermal ceiling breach',
    modeTag: 'Fast Feeder → Rail → Priority Air',
  },
] as const;

const BLOCKED_HORMUZ_POINTS: readonly [number, number][] = [
  [72.9492, 18.9499],
  [65.5, 22.6],
  [59.5, 25.3],
  [56.55, 26.35],
  [55.0273, 24.9857],
];

const GRATICULE_LONS = [48, 54, 60, 66, 72] as const;
const GRATICULE_LATS = [16, 20, 24, 28] as const;

export function HeroCorridorMap() {
  const [activeId, setActiveId] = useState<HeroScenarioId>('hormuz');
  const scenario = SCENARIOS.find((s) => s.id === activeId) ?? SCENARIOS[0];

  const countryPaths = useMemo(
    () =>
      CORRIDOR_COUNTRIES.map((country) => ({
        name: country.name,
        gulf: country.gulf,
        d: country.rings
          .map((ring) => {
            if (ring.length < 3) return '';
            const pts = ring.map(([lon, lat], i) => {
              const [x, y] = project(lon, lat);
              return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
            });
            return `${pts.join(' ')} Z`;
          })
          .join(' '),
      })),
    []
  );

  const blockedPath = useMemo(() => buildSmoothPath(BLOCKED_HORMUZ_POINTS), []);
  const seaPath = useMemo(() => buildSmoothPath(scenario.seaPoints), [scenario]);
  const landPath = useMemo(() => buildSmoothPath(scenario.landPoints), [scenario]);
  const airPath = useMemo(
    () => buildAirArc([PORTS.AEAUH.lon, PORTS.AEAUH.lat], [PORTS.EU_EXIT.lon, PORTS.EU_EXIT.lat]),
    []
  );

  const pInnsa = project(PORTS.INNSA.lon, PORTS.INNSA.lat);
  const pOmsll = project(PORTS.OMSLL.lon, PORTS.OMSLL.lat);
  const pOmsoh = project(PORTS.OMSOH.lon, PORTS.OMSOH.lat);
  const pAefjr = project(PORTS.AEFJR.lon, PORTS.AEFJR.lat);
  const pAejea = project(PORTS.AEJEA.lon, PORTS.AEJEA.lat);
  const pAekhl = project(PORTS.AEKHL.lon, PORTS.AEKHL.lat);
  const pAeauh = project(PORTS.AEAUH.lon, PORTS.AEAUH.lat);
  const pEu = project(PORTS.EU_EXIT.lon, PORTS.EU_EXIT.lat);
  const pHazard = project(PORTS[scenario.hazardNode].lon, PORTS[scenario.hazardNode].lat);

  const isOmanMode = scenario.id === 'oman';

  return (
    <div className="hero-map-shell" aria-label="Interactive Gulf Corridor Rerouting Simulation">
      {/* Top interactive scenario bar */}
      <div className="hero-map-bar">
        <div className="hero-map-tabs" role="tablist" aria-label="Disruption simulation scenarios">
          {SCENARIOS.map((item) => {
            const selected = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={`hero-map-tab ${selected ? 'is-active' : ''}`}
                onClick={() => setActiveId(item.id)}
              >
                {item.tabLabel}
              </button>
            );
          })}
        </div>
        <div className="hero-map-status tabular">
          <ShieldCheck size={14} aria-hidden="true" />
          <span>Z3 SAT · {scenario.solveMs}</span>
        </div>
      </div>

      {/* Cartographic SVG Canvas */}
      <div className="hero-map-canvas">
        <svg
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
          className="hero-map-svg"
          role="img"
          aria-label={`Gulf corridor map showing ${scenario.blockedLabel} rerouted via ${scenario.verifiedLabel}`}
        >
          <defs>
            <radialGradient id="heroOceanGlow" cx="42%" cy="46%" r="62%">
              <stop offset="0%" stopColor="oklch(20% 0.055 240)" stopOpacity="0.95" />
              <stop offset="65%" stopColor="oklch(13.5% 0.036 256)" stopOpacity="1" />
              <stop offset="100%" stopColor="oklch(10.5% 0.03 262)" stopOpacity="1" />
            </radialGradient>

            <linearGradient id="verifiedRouteGrad" x1="100%" y1="70%" x2="0%" y2="10%">
              <stop offset="0%" stopColor="oklch(74% 0.16 160)" />
              <stop offset="55%" stopColor="oklch(78% 0.15 178)" />
              <stop offset="100%" stopColor="oklch(80% 0.15 78)" />
            </linearGradient>

            <linearGradient id="airBridgeGrad" x1="100%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="oklch(74% 0.16 160)" />
              <stop offset="100%" stopColor="oklch(78% 0.16 75)" />
            </linearGradient>

            <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Deep maritime ocean backdrop */}
          <rect x="0" y="0" width={MAP_W} height={MAP_H} fill="url(#heroOceanGlow)" />

          {/* Nautical coordinate graticule */}
          <g className="hero-map-graticule" aria-hidden="true">
            {GRATICULE_LONS.map((lon) => {
              const [x] = project(lon, 23);
              return <line key={`lon-${lon}`} x1={x} y1={0} x2={x} y2={MAP_H} />;
            })}
            {GRATICULE_LATS.map((lat) => {
              const [, y] = project(60, lat);
              return <line key={`lat-${lat}`} x1={0} y1={y} x2={MAP_W} y2={y} />;
            })}
          </g>

          {/* Authentic Natural Earth Landmasses */}
          <g className="hero-map-land" aria-hidden="true">
            {countryPaths.map((c) => (
              <path
                key={c.name}
                d={c.d}
                className={c.gulf ? 'hero-land-gulf' : 'hero-land-base'}
              />
            ))}
          </g>

          {/* Subtle sea labels */}
          <g className="hero-map-water-labels" aria-hidden="true">
            <text x={455} y={328}>
              ARABIAN SEA
            </text>
            <text x={352} y={208}>
              GULF OF OMAN
            </text>
            <text x={148} y={114}>
              PERSIAN GULF
            </text>
          </g>

          {/* Blocked Baseline Hormuz Route (UNSAT) */}
          <path d={blockedPath} className="hero-route-blocked" />

          {/* Verified Multimodal Sea Leg (Glow + Animated Flow) */}
          <path d={seaPath} className="hero-route-glow" filter="url(#routeGlow)" />
          <path d={seaPath} className="hero-route-verified" />
          <path d={seaPath} className="hero-route-flow" />

          {/* Verified Bonded Land / Rail Bridge */}
          <path d={landPath} className="hero-route-land-glow" filter="url(#routeGlow)" />
          <path d={landPath} className="hero-route-land" />

          {/* Widebody Air Bridge Arc to Europe (Biologics & Reefer scenarios) */}
          {scenario.hasAirBridge && (
            <>
              <path d={airPath} className="hero-route-air-glow" filter="url(#routeGlow)" />
              <path d={airPath} className="hero-route-air" />
              <path d={airPath} className="hero-route-air-flow" />
              <g transform={`translate(${pEu[0] + 18}, ${pEu[1] + 8})`}>
                <circle r={4} className="hero-dot-air" />
                <text x={10} y={4} className="hero-callout-code hero-callout-amber">
                  EUFRA · Frankfurt Air
                </text>
              </g>
            </>
          )}

          {/* Choke-point / Fault Hazard Radar Ring */}
          <g transform={`translate(${pHazard[0]}, ${pHazard[1]})`} className="hero-hazard-beacon">
            <circle r={22} className="hero-hazard-ring-outer" />
            <circle r={12} className="hero-hazard-ring-inner" />
            <circle r={4.5} className="hero-hazard-core" />
          </g>

          {/* Hazard Callout (Upper Center-Right, Zero Overlap) */}
          <g className="hero-callout-group">
            <line
              x1={pHazard[0] + 10}
              y1={pHazard[1] - 10}
              x2={346}
              y2={86}
              className="hero-leader-danger"
            />
            <rect x={346} y={64} width={178} height={42} rx={7} className="hero-callout-box-danger" />
            <text x={356} y={81} className="hero-callout-title-danger">
              {scenario.hazardTitle}
            </text>
            <text x={356} y={96} className="hero-callout-sub-danger">
              {scenario.hazardSub}
            </text>
          </g>

          {/* Secondary Passive Port Reference (Salalah) */}
          <g transform={`translate(${pOmsll[0]}, ${pOmsll[1]})`}>
            <circle r={3.2} className="hero-dot-muted" />
            <text x={-8} y={4} textAnchor="end" className="hero-callout-muted">
              OMSLL Salalah
            </text>
          </g>

          {/* Jebel Ali Reference (Blocked / Congested) */}
          <g transform={`translate(${pAejea[0]}, ${pAejea[1]})`}>
            <circle r={4} className="hero-dot-danger" />
          </g>
          <g className="hero-callout-group">
            <line
              x1={pAejea[0] - 5}
              y1={pAejea[1] - 4}
              x2={176}
              y2={140}
              className="hero-leader-muted"
            />
            <text x={170} y={143} textAnchor="end" className="hero-callout-muted">
              AEJEA Jebel Ali
            </text>
          </g>

          {/* Active Bypass Port: Fujairah (Hormuz & Reefer) or Sohar (Oman Green Lane) */}
          {!isOmanMode ? (
            <>
              <g transform={`translate(${pAefjr[0]}, ${pAefjr[1]})`}>
                <circle r={8} className="hero-dot-halo" />
                <circle r={4.5} className="hero-dot-emerald" />
              </g>
              <g className="hero-callout-group">
                <line
                  x1={pAefjr[0] + 6}
                  y1={pAefjr[1] - 2}
                  x2={370}
                  y2={158}
                  className="hero-leader-emerald"
                />
                <rect x={370} y={142} width={144} height={32} rx={6} className="hero-callout-box" />
                <text x={380} y={162} className="hero-callout-code">
                  AEFJR · Fujairah
                </text>
              </g>

              <g transform={`translate(${pAeauh[0]}, ${pAeauh[1]})`}>
                <circle r={8} className="hero-dot-halo-amber" />
                <circle r={4.5} className="hero-dot-air" />
              </g>
              <g className="hero-callout-group">
                <line
                  x1={pAeauh[0] - 6}
                  y1={pAeauh[1] + 5}
                  x2={176}
                  y2={236}
                  className="hero-leader-emerald"
                />
                <rect x={28} y={220} width={148} height={32} rx={6} className="hero-callout-box" />
                <text x={38} y={240} className="hero-callout-code">
                  AEAUH · Zayed Air
                </text>
              </g>
            </>
          ) : (
            <>
              <g transform={`translate(${pOmsoh[0]}, ${pOmsoh[1]})`}>
                <circle r={8} className="hero-dot-halo" />
                <circle r={4.5} className="hero-dot-emerald" />
              </g>
              <g className="hero-callout-group">
                <line
                  x1={pOmsoh[0] + 6}
                  y1={pOmsoh[1] + 2}
                  x2={374}
                  y2={224}
                  className="hero-leader-emerald"
                />
                <rect x={374} y={208} width={142} height={32} rx={6} className="hero-callout-box" />
                <text x={384} y={228} className="hero-callout-code">
                  OMSOH · Sohar FZ
                </text>
              </g>

              <g transform={`translate(${pAekhl[0]}, ${pAekhl[1]})`}>
                <circle r={8} className="hero-dot-halo" />
                <circle r={4.5} className="hero-dot-emerald" />
              </g>
              <g className="hero-callout-group">
                <line
                  x1={pAekhl[0] - 6}
                  y1={pAekhl[1] + 4}
                  x2={176}
                  y2={232}
                  className="hero-leader-emerald"
                />
                <rect x={20} y={216} width={156} height={32} rx={6} className="hero-callout-box" />
                <text x={30} y={236} className="hero-callout-code">
                  AEKHL · Khalifa KIZAD
                </text>
              </g>
            </>
          )}

          {/* Origin Port: Nhava Sheva (Mumbai) */}
          <g transform={`translate(${pInnsa[0]}, ${pInnsa[1]})`}>
            <circle r={8} className="hero-dot-halo" />
            <circle r={4.8} className="hero-dot-emerald" />
          </g>
          <g className="hero-callout-group">
            <rect x={556} y={272} width={174} height={32} rx={6} className="hero-callout-box" />
            <text x={566} y={292} className="hero-callout-code">
              INNSA · Nhava Sheva
            </text>
          </g>

          {/* Route Mode Legend Chip inside Bottom-Left of Chart */}
          <g transform="translate(18, 378)">
            <rect width={236} height={26} rx={6} className="hero-legend-pill" />
            <text x={11} y={17} className="hero-legend-text">
              {scenario.modeTag}
            </text>
          </g>
        </svg>
      </div>

      {/* Docked Formal Verification & Economic Outcome Bar */}
      <div className="hero-map-telemetry" aria-live="polite">
        <div className="hero-map-telem-cell">
          <span className="hero-telem-label">
            <AlertTriangle size={12} className="hero-icon-danger" aria-hidden="true" />
            {scenario.blockedLabel}
          </span>
          <strong className="hero-telem-val-danger">{scenario.blockedReason}</strong>
        </div>

        <div className="hero-map-telem-cell">
          <span className="hero-telem-label">
            <CheckCircle2 size={12} className="hero-icon-emerald" aria-hidden="true" />
            {scenario.verifiedLabel}
          </span>
          <strong className="hero-telem-val-emerald tabular">{scenario.primaryMetric}</strong>
        </div>

        <div className="hero-map-telem-cell">
          <span className="hero-telem-label">{scenario.cargo}</span>
          <strong className="hero-telem-val-paper tabular">{scenario.secondaryMetric}</strong>
        </div>

        <div className="hero-map-telem-cell">
          <span className="hero-telem-label">Ready-to-submit filings</span>
          <strong className="hero-telem-val-mono mono">{scenario.payloads}</strong>
        </div>
      </div>
    </div>
  );
}

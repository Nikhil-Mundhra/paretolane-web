import { useEffect, useMemo, useRef, useState } from 'react';
import landCountriesRaw from '../data/corridorLandData.json';

interface CountryPolygon {
  name: string;
  rings: [number, number][][];
  gulf: boolean;
}

const CORRIDOR_COUNTRIES = landCountriesRaw as unknown as CountryPolygon[];

const MAP_W = 1440;
const MAP_H = 680;
const CAMERA = {
  centerLon: 41.5,
  centerLat: 22.8,
  zoom: 4.72,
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

function buildAirArc(from: [number, number], to: [number, number], lift = 36): string {
  const [x1, y1] = project(from[0], from[1]);
  const [x2, y2] = project(to[0], to[1]);
  const cx = (x1 + x2) / 2 + 28;
  const cy = (y1 + y2) / 2 - lift;
  return `M${x1.toFixed(1)},${y1.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
}

const PORTS = {
  INNSA: { lon: 72.9492, lat: 18.9499 },
  OMSOH: { lon: 56.6267, lat: 24.5042 },
  AEFJR: { lon: 56.36, lat: 25.185 },
  AEWAJ: { lon: 56.155, lat: 24.798 },
  AEJEA: { lon: 55.0273, lat: 24.9857 },
  AEKHL: { lon: 54.6775, lat: 24.8058 },
  AEAUH: { lon: 54.6511, lat: 24.433 },
  HORMUZ: { lon: 56.42, lat: 26.42 },
  EU_EXIT: { lon: 50.8, lat: 34.4 },
} as const;

export interface MapHoverDetail {
  id: string;
  kind: 'Port' | 'Route' | 'Chokepoint';
  status: 'sat' | 'unsat' | 'amber';
  statusLabel: string;
  title: string;
  summary: string;
  meta: string;
}

interface CorridorScene {
  id: 'hormuz' | 'oman';
  caption: string;
  seaPoints: readonly [number, number][];
  landPoints: readonly [number, number][];
  hasAirBridge: boolean;
  seaDetail: MapHoverDetail;
  landDetail: MapHoverDetail;
}

const BLOCKED_ROUTE_DETAIL: MapHoverDetail = {
  id: 'route-blocked',
  kind: 'Route',
  status: 'unsat',
  statusLabel: 'Z3 UNSAT',
  title: 'Direct Strait of Hormuz Sea Loop',
  summary: '10-day maritime queue and 11.4°C thermal drift breach 2°C–8°C GDP limits.',
  meta: 'INNSA → AEJEA · Disqualified before dispatch',
};

const AIR_ROUTE_DETAIL: MapHoverDetail = {
  id: 'route-air',
  kind: 'Route',
  status: 'amber',
  statusLabel: 'Z3 SAT · Air Bridge',
  title: 'Etihad PharmaLife Uplift (AEAUH → EUFRA)',
  summary: '6.5h widebody cold-chain transfer arriving at 7.5°C (-436h vs. blocked sea).',
  meta: 'IATA ONE Record / e-AWB · EU ICS2 Release 3 PLACI',
};

const PORT_DETAILS: Record<string, MapHoverDetail> = {
  'port-hormuz': {
    id: 'port-hormuz',
    kind: 'Chokepoint',
    status: 'unsat',
    statusLabel: 'Active Disruption',
    title: 'Strait of Hormuz Chokepoint',
    summary: 'Carries 25% of global seaborne oil; 2026 closure cut daily ship transits by 97%.',
    meta: 'Triggers sub-400 ms multimodal diversion automatically',
  },
  'port-innsa': {
    id: 'port-innsa',
    kind: 'Port',
    status: 'sat',
    statusLabel: 'Origin Gateway',
    title: 'INNSA · Nhava Sheva (JNPT, Mumbai)',
    summary: '8.17M TEU (FY 2025–26) and #1 global origin for temperature-controlled pharma.',
    meta: 'Async BoL & CEPA origin schema locked on vessel departure',
  },
  'port-aefjr': {
    id: 'port-aefjr',
    kind: 'Port',
    status: 'sat',
    statusLabel: 'Hormuz Bypass',
    title: 'AEFJR · Port of Fujairah',
    summary: 'UAE East Coast deepwater terminal outside the Strait of Hormuz with rail link.',
    meta: 'Direct Etihad Rail transfer to Khalifa Port and Abu Dhabi air hubs',
  },
  'port-aeauh': {
    id: 'port-aeauh',
    kind: 'Port',
    status: 'amber',
    statusLabel: 'Air-Sea Bridge',
    title: 'AEAUH · Zayed Int’l Airport (Etihad Cargo)',
    summary: 'Active 2°C–8°C PharmaLife tarmac custody verified with linearized Haynes MKT.',
    meta: 'Envirotainer RKN/RAP battery & tarmac dwell proven in Z3',
  },
  'port-eufra': {
    id: 'port-eufra',
    kind: 'Port',
    status: 'amber',
    statusLabel: 'EU Destination',
    title: 'EUFRA · Frankfurt Distribution Hub',
    summary: 'Final EU GDP cold-chain release protecting $1.85M biologics consignments.',
    meta: 'EU ICS2 Release 3 pre-loading & pre-arrival ENS validated',
  },
  'port-omsoh': {
    id: 'port-omsoh',
    kind: 'Port',
    status: 'sat',
    statusLabel: 'Oman Bypass',
    title: 'OMSOH · Sohar Port & Freezone',
    summary: 'Gulf of Oman discharge valve outside Hormuz (+40% YoY volume in H1 2026).',
    meta: 'Oman Royal Customs Bayan + GPS e-seal gate exit in < 10 min',
  },
  'port-aekhl': {
    id: 'port-aekhl',
    kind: 'Port',
    status: 'sat',
    statusLabel: 'AD Ports Hub',
    title: 'AEKHL · Khalifa Port (KIZAD)',
    summary: '6.6M TEU deepwater hub integrated with Maqta Gateway ATLP clearance.',
    meta: 'Preserves 0% India–UAE CEPA duty across Oman overland transit',
  },
};

const SCENES: readonly CorridorScene[] = [
  {
    id: 'hormuz',
    caption: 'Hormuz Bypass · Sea → Rail → Air · Z3 SAT · 184 ms',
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
    seaDetail: {
      id: 'route-sea',
      kind: 'Route',
      status: 'sat',
      statusLabel: 'Z3 SAT · Sea Leg',
      title: 'Arabian Sea Bypass (INNSA → AEFJR)',
      summary: '80h active reefer voyage bypassing Strait of Hormuz anchorage queues.',
      meta: 'Continuous customs seal · India–UAE CEPA 0% tariff intact',
    },
    landDetail: {
      id: 'route-land',
      kind: 'Route',
      status: 'amber',
      statusLabel: 'Z3 SAT · Bonded Rail',
      title: 'Etihad Rail Cold-Chain Shuttle (AEFJR → AEAUH)',
      summary: '4.5h bonded overland link connecting Fujairah port directly to Abu Dhabi air uplift.',
      meta: 'Dubai Trade Mirsal 2 · Maqta Gateway ATLP payloads ready',
    },
  },
  {
    id: 'oman',
    caption: 'Oman Green Lane · Sealed e-TIR · 0% CEPA · 142 ms',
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
    seaDetail: {
      id: 'route-sea',
      kind: 'Route',
      status: 'sat',
      statusLabel: 'Z3 SAT · Sea Leg',
      title: 'Gulf of Oman Feeder (INNSA → OMSOH)',
      summary: '78h direct sea transit avoiding Hormuz surcharges and berth demurrage.',
      meta: 'Pre-cleared Oman Royal Customs Bayan transit manifest',
    },
    landDetail: {
      id: 'route-land',
      kind: 'Route',
      status: 'amber',
      statusLabel: 'Z3 SAT · Green Lane',
      title: 'Al Wajajah Sealed e-TIR Corridor (OMSOH → AEKHL)',
      summary: '3h GPS-sealed bonded truck crossing preserving 46% Indian origin CEPA 0% duty.',
      meta: 'UNECE e-TIR Annex 11 · Certificate of Non-Manipulation locked',
    },
  },
] as const;

const BLOCKED_HORMUZ_POINTS: readonly [number, number][] = [
  [72.9492, 18.9499],
  [65.5, 22.6],
  [59.5, 25.3],
  [56.55, 26.35],
  [55.0273, 24.9857],
];

const GRATICULE_LONS = [30, 36, 42, 48, 54, 60, 66, 72, 78] as const;
const GRATICULE_LATS = [12, 16, 20, 24, 28, 32] as const;

interface HeroCorridorMapProps {
  onCaptionChange?: (caption: string) => void;
  onHoverDetailChange?: (detail: MapHoverDetail | null) => void;
  dismissHoverTick?: number;
}

export function HeroCorridorMap({
  onCaptionChange,
  onHoverDetailChange,
  dismissHoverTick = 0,
}: HeroCorridorMapProps) {
  const [idx, setIdx] = useState(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 860px)').matches : false
  );
  const leaveTimerRef = useRef<number | null>(null);
  const scene = SCENES[idx];

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 860px)');
    const onChange = (e: MediaQueryListEvent) => setIsCompactViewport(e.matches);
    setIsCompactViewport(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Immediately yield hover state when pointer moves onto higher-priority text/CTA layers
  useEffect(() => {
    if (dismissHoverTick === 0) return;
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    setHoveredId(null);
    onHoverDetailChange?.(null);
  }, [dismissHoverTick, onHoverDetailChange]);

  useEffect(() => {
    onCaptionChange?.(scene.caption);
  }, [scene.caption, onCaptionChange]);

  // Pause auto-cycling smoothly while user inspects a port or route
  useEffect(() => {
    if (
      hoveredId !== null ||
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % SCENES.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, [hoveredId]);

  useEffect(() => {
    return () => {
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
      }
    };
  }, []);

  const enterDetail = (detail: MapHoverDetail) => {
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    setHoveredId(detail.id);
    onHoverDetailChange?.(detail);
  };

  const toggleTapDetail = (detail: MapHoverDetail) => {
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    if (hoveredId === detail.id) {
      setHoveredId(null);
      onHoverDetailChange?.(null);
    } else {
      setHoveredId(detail.id);
      onHoverDetailChange?.(detail);
    }
  };

  const clearDetailNow = () => {
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    setHoveredId(null);
    onHoverDetailChange?.(null);
  };

  const scheduleLeave = () => {
    if (isCompactViewport) return;
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
    }
    leaveTimerRef.current = window.setTimeout(() => {
      setHoveredId(null);
      onHoverDetailChange?.(null);
      leaveTimerRef.current = null;
    }, 180);
  };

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
  const seaPath = useMemo(() => buildSmoothPath(scene.seaPoints), [scene]);
  const landPath = useMemo(() => buildSmoothPath(scene.landPoints), [scene]);
  const airPath = useMemo(
    () => buildAirArc([PORTS.AEAUH.lon, PORTS.AEAUH.lat], [PORTS.EU_EXIT.lon, PORTS.EU_EXIT.lat]),
    []
  );

  const pInnsa = project(PORTS.INNSA.lon, PORTS.INNSA.lat);
  const pOmsoh = project(PORTS.OMSOH.lon, PORTS.OMSOH.lat);
  const pAefjr = project(PORTS.AEFJR.lon, PORTS.AEFJR.lat);
  const pAekhl = project(PORTS.AEKHL.lon, PORTS.AEKHL.lat);
  const pAeauh = project(PORTS.AEAUH.lon, PORTS.AEAUH.lat);
  const pEu = project(PORTS.EU_EXIT.lon, PORTS.EU_EXIT.lat);
  const pHormuz = project(PORTS.HORMUZ.lon, PORTS.HORMUZ.lat);

  const isOman = scene.id === 'oman';

  const getDimClass = (id: string) => {
    if (!hoveredId) return '';
    return hoveredId === id ? 'is-focused' : 'is-dimmed';
  };

  const activeViewBox = isCompactViewport ? '820 55 560 410' : `0 0 ${MAP_W} ${MAP_H}`;
  const activeAspect = isCompactViewport ? 'xMidYMid meet' : 'xMaxYMid slice';

  return (
    <div className={`hero-fullbleed-map ${hoveredId ? 'has-hover' : ''}`}>
      <svg
        viewBox={activeViewBox}
        preserveAspectRatio={activeAspect}
        className="hero-fullbleed-svg"
        role="img"
        aria-label="Interactive Gulf corridor map. Hover or tap ports and routes to inspect compliance and transit details."
        onClick={(e) => {
          if (e.target === e.currentTarget || (e.target as Element).tagName === 'rect') {
            clearDetailNow();
          }
        }}
      >
        <defs>
          <radialGradient id="heroFullOcean" cx="68%" cy="46%" r="62%">
            <stop offset="0%" stopColor="oklch(21% 0.055 240)" stopOpacity="0.96" />
            <stop offset="62%" stopColor="oklch(13.5% 0.036 256)" stopOpacity="1" />
            <stop offset="100%" stopColor="oklch(11% 0.032 262)" stopOpacity="1" />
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
            <feGaussianBlur stdDeviation="3.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x="0" y="0" width={MAP_W} height={MAP_H} fill="url(#heroFullOcean)" />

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

        <g className="hero-map-land" aria-hidden="true">
          {countryPaths.map((c) => (
            <path key={c.name} d={c.d} className={c.gulf ? 'hero-land-gulf' : 'hero-land-base'} />
          ))}
        </g>

        <g className="hero-map-water-labels" aria-hidden="true">
          <text x={1115} y={448}>
            ARABIAN SEA
          </text>
          <text x={1095} y={320}>
            GULF OF OMAN
          </text>
          <text x={872} y={224}>
            PERSIAN GULF
          </text>
        </g>

        {/* 1. Blocked Strait of Hormuz maritime route */}
        <g
          className={`hero-interactive-route ${getDimClass('route-blocked')}`}
          tabIndex={0}
          role="button"
          aria-label={BLOCKED_ROUTE_DETAIL.title}
          onMouseEnter={() => !isCompactViewport && enterDetail(BLOCKED_ROUTE_DETAIL)}
          onMouseLeave={scheduleLeave}
          onClick={(e) => {
            e.stopPropagation();
            toggleTapDetail(BLOCKED_ROUTE_DETAIL);
          }}
          onFocus={() => enterDetail(BLOCKED_ROUTE_DETAIL)}
          onBlur={scheduleLeave}
        >
          <path d={blockedPath} className="hero-route-blocked" />
          <path d={blockedPath} className="hero-route-hit" />
        </g>

        {/* 2. Verified Sea Leg */}
        <g
          className={`hero-interactive-route ${getDimClass('route-sea')}`}
          tabIndex={0}
          role="button"
          aria-label={scene.seaDetail.title}
          onMouseEnter={() => !isCompactViewport && enterDetail(scene.seaDetail)}
          onMouseLeave={scheduleLeave}
          onClick={(e) => {
            e.stopPropagation();
            toggleTapDetail(scene.seaDetail);
          }}
          onFocus={() => enterDetail(scene.seaDetail)}
          onBlur={scheduleLeave}
        >
          <path d={seaPath} className="hero-route-glow" filter="url(#routeGlow)" />
          <path d={seaPath} className="hero-route-verified" />
          <path d={seaPath} className="hero-route-flow" />
          <path d={seaPath} className="hero-route-hit" />
        </g>

        {/* 3. Bonded Overland Rail / e-TIR Leg */}
        <g
          className={`hero-interactive-route ${getDimClass('route-land')}`}
          tabIndex={0}
          role="button"
          aria-label={scene.landDetail.title}
          onMouseEnter={() => !isCompactViewport && enterDetail(scene.landDetail)}
          onMouseLeave={scheduleLeave}
          onClick={(e) => {
            e.stopPropagation();
            toggleTapDetail(scene.landDetail);
          }}
          onFocus={() => enterDetail(scene.landDetail)}
          onBlur={scheduleLeave}
        >
          <path d={landPath} className="hero-route-land-glow" filter="url(#routeGlow)" />
          <path d={landPath} className="hero-route-land" />
          <path d={landPath} className="hero-route-hit" />
        </g>

        {/* 4. Widebody Air Bridge toward Frankfurt */}
        {scene.hasAirBridge && (
          <>
            <g
              className={`hero-interactive-route ${getDimClass('route-air')}`}
              tabIndex={0}
              role="button"
              aria-label={AIR_ROUTE_DETAIL.title}
              onMouseEnter={() => !isCompactViewport && enterDetail(AIR_ROUTE_DETAIL)}
              onMouseLeave={scheduleLeave}
              onClick={(e) => {
                e.stopPropagation();
                toggleTapDetail(AIR_ROUTE_DETAIL);
              }}
              onFocus={() => enterDetail(AIR_ROUTE_DETAIL)}
              onBlur={scheduleLeave}
            >
              <path d={airPath} className="hero-route-air-glow" filter="url(#routeGlow)" />
              <path d={airPath} className="hero-route-air" />
              <path d={airPath} className="hero-route-air-flow" />
              <path d={airPath} className="hero-route-hit" />
            </g>

            <g
              className={`hero-interactive-port ${getDimClass('port-eufra')}`}
              tabIndex={0}
              role="button"
              aria-label={PORT_DETAILS['port-eufra'].title}
              onMouseEnter={() => !isCompactViewport && enterDetail(PORT_DETAILS['port-eufra'])}
              onMouseLeave={scheduleLeave}
              onClick={(e) => {
                e.stopPropagation();
                toggleTapDetail(PORT_DETAILS['port-eufra']);
              }}
              onFocus={() => enterDetail(PORT_DETAILS['port-eufra'])}
              onBlur={scheduleLeave}
            >
              <circle cx={pEu[0]} cy={pEu[1]} r={24} className="hero-port-hit" />
              <circle cx={pEu[0]} cy={pEu[1]} r={4.5} className="hero-dot-air" />
              <text x={pEu[0] + 14} y={pEu[1] + 4} className="hero-minimal-label hero-callout-amber">
                Frankfurt Air Bridge
              </text>
            </g>
          </>
        )}

        {/* Strait of Hormuz hazard beacon */}
        <g
          className={`hero-interactive-port ${getDimClass('port-hormuz')}`}
          tabIndex={0}
          role="button"
          aria-label={PORT_DETAILS['port-hormuz'].title}
          onMouseEnter={() => !isCompactViewport && enterDetail(PORT_DETAILS['port-hormuz'])}
          onMouseLeave={scheduleLeave}
          onClick={(e) => {
            e.stopPropagation();
            toggleTapDetail(PORT_DETAILS['port-hormuz']);
          }}
          onFocus={() => enterDetail(PORT_DETAILS['port-hormuz'])}
          onBlur={scheduleLeave}
        >
          <circle cx={pHormuz[0]} cy={pHormuz[1]} r={26} className="hero-port-hit" />
          <g transform={`translate(${pHormuz[0]}, ${pHormuz[1]})`}>
            <circle r={24} className="hero-hazard-ring-outer" />
            <circle r={12} className="hero-hazard-ring-inner" />
            <circle r={4.5} className="hero-hazard-core" />
          </g>
          <text x={pHormuz[0] + 22} y={pHormuz[1] - 12} className="hero-minimal-label-danger">
            Strait of Hormuz · Blocked
          </text>
        </g>

        {/* Origin: Nhava Sheva */}
        <g
          className={`hero-interactive-port ${getDimClass('port-innsa')}`}
          tabIndex={0}
          role="button"
          aria-label={PORT_DETAILS['port-innsa'].title}
          onMouseEnter={() => !isCompactViewport && enterDetail(PORT_DETAILS['port-innsa'])}
          onMouseLeave={scheduleLeave}
          onClick={(e) => {
            e.stopPropagation();
            toggleTapDetail(PORT_DETAILS['port-innsa']);
          }}
          onFocus={() => enterDetail(PORT_DETAILS['port-innsa'])}
          onBlur={scheduleLeave}
        >
          <circle cx={pInnsa[0]} cy={pInnsa[1]} r={28} className="hero-port-hit" />
          <g transform={`translate(${pInnsa[0]}, ${pInnsa[1]})`}>
            <circle r={9} className="hero-dot-halo" />
            <circle r={5} className="hero-dot-emerald" />
          </g>
          <text x={pInnsa[0] + 2} y={pInnsa[1] - 18} textAnchor="middle" className="hero-minimal-label">
            Nhava Sheva
          </text>
        </g>

        {/* Active corridor waypoints */}
        {!isOman ? (
          <>
            <g
              className={`hero-interactive-port ${getDimClass('port-aefjr')}`}
              tabIndex={0}
              role="button"
              aria-label={PORT_DETAILS['port-aefjr'].title}
              onMouseEnter={() => !isCompactViewport && enterDetail(PORT_DETAILS['port-aefjr'])}
              onMouseLeave={scheduleLeave}
              onClick={(e) => {
                e.stopPropagation();
                toggleTapDetail(PORT_DETAILS['port-aefjr']);
              }}
              onFocus={() => enterDetail(PORT_DETAILS['port-aefjr'])}
              onBlur={scheduleLeave}
            >
              <circle cx={pAefjr[0]} cy={pAefjr[1]} r={24} className="hero-port-hit" />
              <g transform={`translate(${pAefjr[0]}, ${pAefjr[1]})`}>
                <circle r={8.5} className="hero-dot-halo" />
                <circle r={4.6} className="hero-dot-emerald" />
              </g>
              <text x={pAefjr[0] + 16} y={pAefjr[1] + 4} className="hero-minimal-label">
                Fujairah
              </text>
            </g>

            <g
              className={`hero-interactive-port ${getDimClass('port-aeauh')}`}
              tabIndex={0}
              role="button"
              aria-label={PORT_DETAILS['port-aeauh'].title}
              onMouseEnter={() => !isCompactViewport && enterDetail(PORT_DETAILS['port-aeauh'])}
              onMouseLeave={scheduleLeave}
              onClick={(e) => {
                e.stopPropagation();
                toggleTapDetail(PORT_DETAILS['port-aeauh']);
              }}
              onFocus={() => enterDetail(PORT_DETAILS['port-aeauh'])}
              onBlur={scheduleLeave}
            >
              <circle cx={pAeauh[0]} cy={pAeauh[1]} r={24} className="hero-port-hit" />
              <g transform={`translate(${pAeauh[0]}, ${pAeauh[1]})`}>
                <circle r={8.5} className="hero-dot-halo-amber" />
                <circle r={4.6} className="hero-dot-air" />
              </g>
              <text
                x={pAeauh[0] - 4}
                y={pAeauh[1] + 24}
                textAnchor="start"
                className="hero-minimal-label"
              >
                Abu Dhabi Air
              </text>
            </g>
          </>
        ) : (
          <>
            <g
              className={`hero-interactive-port ${getDimClass('port-omsoh')}`}
              tabIndex={0}
              role="button"
              aria-label={PORT_DETAILS['port-omsoh'].title}
              onMouseEnter={() => !isCompactViewport && enterDetail(PORT_DETAILS['port-omsoh'])}
              onMouseLeave={scheduleLeave}
              onClick={(e) => {
                e.stopPropagation();
                toggleTapDetail(PORT_DETAILS['port-omsoh']);
              }}
              onFocus={() => enterDetail(PORT_DETAILS['port-omsoh'])}
              onBlur={scheduleLeave}
            >
              <circle cx={pOmsoh[0]} cy={pOmsoh[1]} r={24} className="hero-port-hit" />
              <g transform={`translate(${pOmsoh[0]}, ${pOmsoh[1]})`}>
                <circle r={8.5} className="hero-dot-halo" />
                <circle r={4.2} className="hero-dot-emerald" />
              </g>
              <text x={pOmsoh[0] + 16} y={pOmsoh[1] + 5} className="hero-minimal-label">
                Sohar
              </text>
            </g>

            <g
              className={`hero-interactive-port ${getDimClass('port-aekhl')}`}
              tabIndex={0}
              role="button"
              aria-label={PORT_DETAILS['port-aekhl'].title}
              onMouseEnter={() => !isCompactViewport && enterDetail(PORT_DETAILS['port-aekhl'])}
              onMouseLeave={scheduleLeave}
              onClick={(e) => {
                e.stopPropagation();
                toggleTapDetail(PORT_DETAILS['port-aekhl']);
              }}
              onFocus={() => enterDetail(PORT_DETAILS['port-aekhl'])}
              onBlur={scheduleLeave}
            >
              <circle cx={pAekhl[0]} cy={pAekhl[1]} r={24} className="hero-port-hit" />
              <g transform={`translate(${pAekhl[0]}, ${pAekhl[1]})`}>
                <circle r={8.5} className="hero-dot-halo" />
                <circle r={4.6} className="hero-dot-emerald" />
              </g>
              <text
                x={pAekhl[0] - 4}
                y={pAekhl[1] + 24}
                textAnchor="start"
                className="hero-minimal-label"
              >
                Khalifa Port
              </text>
            </g>
          </>
        )}
      </svg>
    </div>
  );
}

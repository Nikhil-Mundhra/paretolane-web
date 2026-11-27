import { useEffect, useMemo, useState } from 'react';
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
  centerLon: 51.8,
  centerLat: 22.8,
  zoom: 5.05,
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

function buildAirArc(from: [number, number], to: [number, number], lift = 68): string {
  const [x1, y1] = project(from[0], from[1]);
  const [x2, y2] = project(to[0], to[1]);
  const cx = (x1 + x2) / 2 + 24;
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
  EU_EXIT: { lon: 41.2, lat: 33.4 },
} as const;

interface CorridorScene {
  id: 'hormuz' | 'oman';
  caption: string;
  seaPoints: readonly [number, number][];
  landPoints: readonly [number, number][];
  hasAirBridge: boolean;
}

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

export function HeroCorridorMap() {
  const [idx, setIdx] = useState(0);
  const scene = SCENES[idx];

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % SCENES.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, []);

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

  return (
    <div className="hero-fullbleed-map" aria-hidden="true">
      <svg
        viewBox={`0 0 ${MAP_W} ${MAP_H}`}
        preserveAspectRatio="xMidYMid slice"
        className="hero-fullbleed-svg"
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

        <g className="hero-map-graticule">
          {GRATICULE_LONS.map((lon) => {
            const [x] = project(lon, 23);
            return <line key={`lon-${lon}`} x1={x} y1={0} x2={x} y2={MAP_H} />;
          })}
          {GRATICULE_LATS.map((lat) => {
            const [, y] = project(60, lat);
            return <line key={`lat-${lat}`} x1={0} y1={y} x2={MAP_W} y2={y} />;
          })}
        </g>

        <g className="hero-map-land">
          {countryPaths.map((c) => (
            <path key={c.name} d={c.d} className={c.gulf ? 'hero-land-gulf' : 'hero-land-base'} />
          ))}
        </g>

        {/* Subtle sea labels */}
        <g className="hero-map-water-labels">
          <text x={985} y={445}>
            ARABIAN SEA
          </text>
          <text x={940} y={306}>
            GULF OF OMAN
          </text>
          <text x={695} y={206}>
            PERSIAN GULF
          </text>
        </g>

        {/* Blocked Strait of Hormuz maritime route */}
        <path d={blockedPath} className="hero-route-blocked" />

        {/* Verified sea leg */}
        <path d={seaPath} className="hero-route-glow" filter="url(#routeGlow)" />
        <path d={seaPath} className="hero-route-verified" />
        <path d={seaPath} className="hero-route-flow" />

        {/* Bonded overland rail / e-TIR bridge */}
        <path d={landPath} className="hero-route-land-glow" filter="url(#routeGlow)" />
        <path d={landPath} className="hero-route-land" />

        {/* Widebody Air Bridge toward Frankfurt */}
        {scene.hasAirBridge && (
          <>
            <path d={airPath} className="hero-route-air-glow" filter="url(#routeGlow)" />
            <path d={airPath} className="hero-route-air" />
            <path d={airPath} className="hero-route-air-flow" />
            <g transform={`translate(${pEu[0]}, ${pEu[1]})`}>
              <circle r={4.5} className="hero-dot-air" />
            </g>
            <text x={pEu[0] + 14} y={pEu[1] + 4} className="hero-minimal-label hero-callout-amber">
              Frankfurt Air Bridge
            </text>
          </>
        )}

        {/* Strait of Hormuz hazard beacon */}
        <g transform={`translate(${pHormuz[0]}, ${pHormuz[1]})`}>
          <circle r={24} className="hero-hazard-ring-outer" />
          <circle r={12} className="hero-hazard-ring-inner" />
          <circle r={4.5} className="hero-hazard-core" />
        </g>
        <text x={pHormuz[0] + 22} y={pHormuz[1] - 12} className="hero-minimal-label-danger">
          Strait of Hormuz · Blocked
        </text>

        {/* Origin: Nhava Sheva */}
        <g transform={`translate(${pInnsa[0]}, ${pInnsa[1]})`}>
          <circle r={9} className="hero-dot-halo" />
          <circle r={5} className="hero-dot-emerald" />
        </g>
        <text x={pInnsa[0] - 14} y={pInnsa[1] - 16} textAnchor="end" className="hero-minimal-label">
          Nhava Sheva
        </text>

        {/* Active corridor waypoints */}
        {!isOman ? (
          <>
            <g transform={`translate(${pAefjr[0]}, ${pAefjr[1]})`}>
              <circle r={8.5} className="hero-dot-halo" />
              <circle r={4.6} className="hero-dot-emerald" />
            </g>
            <text x={pAefjr[0] + 16} y={pAefjr[1] + 4} className="hero-minimal-label">
              Fujairah
            </text>

            <g transform={`translate(${pAeauh[0]}, ${pAeauh[1]})`}>
              <circle r={8.5} className="hero-dot-halo-amber" />
              <circle r={4.6} className="hero-dot-air" />
            </g>
            <text
              x={pAeauh[0] - 16}
              y={pAeauh[1] + 20}
              textAnchor="end"
              className="hero-minimal-label"
            >
              Abu Dhabi Air
            </text>
          </>
        ) : (
          <>
            <g transform={`translate(${pOmsoh[0]}, ${pOmsoh[1]})`}>
              <circle r={8.5} className="hero-dot-halo" />
              <circle r={4.6} className="hero-dot-emerald" />
            </g>
            <text x={pOmsoh[0] + 16} y={pOmsoh[1] + 5} className="hero-minimal-label">
              Sohar
            </text>

            <g transform={`translate(${pAekhl[0]}, ${pAekhl[1]})`}>
              <circle r={8.5} className="hero-dot-halo" />
              <circle r={4.6} className="hero-dot-emerald" />
            </g>
            <text
              x={pAekhl[0] - 16}
              y={pAekhl[1] + 20}
              textAnchor="end"
              className="hero-minimal-label"
            >
              Khalifa Port
            </text>
          </>
        )}

        {/* Quiet status caption docked bottom-right */}
        <text x={MAP_W - 42} y={MAP_H - 138} textAnchor="end" className="hero-minimal-caption">
          {scene.caption}
        </text>
      </svg>
    </div>
  );
}

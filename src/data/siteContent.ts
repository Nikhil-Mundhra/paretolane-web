export type PageRoute =
  | '/'
  | '/capabilities'
  | '/case-studies'
  | '/pipeline-sla'
  | '/briefs'
  | '/twin'
  | '/contact';

export type ComingSoonScenarioId = 'biologics' | 'ev';

export const CONTACT_INFO = {
  email: 'nikhil.mundhra@nyu.edu',
  mailto: 'mailto:nikhil.mundhra@nyu.edu',
  whatsappUrl:
    'https://api.whatsapp.com/send/?phone=917060410033&text&type=phone_number&app_absent=0',
} as const;

export interface NavItem {
  path: PageRoute;
  label: string;
}

export const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { path: '/capabilities', label: 'Capabilities' },
  { path: '/case-studies', label: 'Case Studies' },
  { path: '/pipeline-sla', label: 'Pipeline SLA' },
  { path: '/briefs', label: 'Briefs' },
  { path: '/twin', label: 'Live Twin' },
] as const;

export const ROUTE_TITLES: Record<PageRoute, string> = {
  '/': 'ParetoLane — The Autonomous Cargo Rerouting & Customs Engine',
  '/capabilities': 'Capabilities — ParetoLane',
  '/case-studies': 'Case Studies — ParetoLane',
  '/pipeline-sla': 'Pipeline SLA (< 400 ms P99) — ParetoLane',
  '/briefs': 'Research & Corridor Briefs — ParetoLane',
  '/twin': 'Live Digital Twin (Coming Soon) — ParetoLane',
  '/contact': 'Contact Us — ParetoLane',
};

export const STOCK_MEDIA = {
  maritimeVideo: '/media/case-maritime.mp4',
  railVideo: '/media/case-rail.mp4',
  showreelVideo: '/media/showreel.mp4',
  airCargoImg: '/media/insight-air-cargo.jpg',
  coldChainImg: '/media/insight-cold-chain.jpg',
  portCranesImg: '/media/insight-port-cranes.jpg',
  posterMaritime: '/media/case-maritime-poster.jpg',
  posterRail: '/media/case-rail-poster.jpg',
  posterShowreel: '/media/showreel-poster.jpg',
} as const;

export const SLA_STAGES = [
  {
    stage: '01. Go Gateway Ingest',
    runtime: 'Go 1.26 · HTTP/SSE + PostgreSQL 17',
    role: 'SSE stream & durable state',
    budget: '< 10 ms',
    guarantee: 'Idempotent WorkflowRun checkpoints with cached telemetry overlay hydration.',
  },
  {
    stage: '02. Guided BoL Extraction',
    runtime: 'Python · Pydantic v2 Canonical Gate',
    role: 'Strict Pydantic schema lock',
    budget: '< 25 ms',
    guarantee: 'Zero default fallbacks; missing 12-digit GCC HS or CEPA fields emit 422 VALIDATION_HOLD.',
  },
  {
    stage: '03. T-GNN Variable Pruning',
    runtime: 'PyTorch Geometric · ONNX Runtime',
    role: 'Congestion arc masking',
    budget: '< 30 ms',
    guarantee: 'Temporal GATv2 scores dynamic port/border queues and prunes dominated arcs safely.',
  },
  {
    stage: '04. Z3 SMT + HiGHS MILP',
    runtime: 'Z3 QF_LIRA + SciPy-HiGHS Benders',
    role: 'Formal SAT check & optimal duals',
    budget: '< 200 ms',
    guarantee: 'Machine-checkable SAT/UNSAT proofs across CEPA, e-TIR, ICS2, and GDP MKT physics.',
  },
  {
    stage: '05. Customs Payload Bridge',
    runtime: 'Deterministic JSON/XML Builders',
    role: 'Mirsal 2, ATLP, Bayan e-TIR',
    budget: '< 50 ms',
    guarantee: 'Ready-to-submit customs and e-AWB payloads streamed to operator signoff.',
  },
] as const;

export const CAPABILITIES = [
  {
    num: '01',
    id: 'z3',
    title: 'Z3 SMT Regulatory Compiler',
    summary:
      'Every candidate route is compiled into symbolic QF_LIRA constraints validating GDP thermal ceilings, GCC bonded e-TIR seals, and UAE-India CEPA 40% value-add tariff proofs before solver selection.',
    nodes: ['BoL Schema', 'Z3 QF_LIRA Check', 'CEPA + e-TIR Guard', 'SAT Certificate'],
    metric: '0% Hallucinated Routes',
    invariants: [
      'India-UAE CEPA Annex 3B: CTSH + >= 40% FOB (or >= 35% EXW) Qualifying Value Content and Article 3.12 non-manipulation control.',
      'GCC Customs & UNECE e-TIR Annex 11: unbroken seal lineage across Oman-UAE overland crossings plus UAE Mirsal 2 & ATLP separation.',
      'EU GDP 2013/C 343/01 & USP <1079.2>: 11-knot piecewise-linear Haynes MKT checks across arc, tarmac dwell, and door-open inspection.',
    ],
  },
  {
    num: '02',
    id: 'gnn',
    title: 'PyG Graph Warm-Start Pruner',
    summary:
      'A graph attention encoder scores choked arcs across Hormuz and Jebel Ali in sub-millisecond time, pruning 64.8% of infeasible fleet-scale binary variables prior to branch-and-bound.',
    nodes: ['Congestion Tensor', 'PyG Attention', '64.8% Arc Mask', 'Pruned MILP Graph'],
    metric: '0.17 ms Variable Pruning',
    invariants: [
      'Trained PyG TemporalCorridorGATv2 exported to ONNX Runtime for deterministic sub-millisecond CPU inference.',
      'Incorporates live EdgeTelemetryOverride patches from AIS anchorage spikes and border queue shifts at Al Wajajah and Hatta.',
      'Fallback safety invariant guarantees feasible compliant routes are never pruned when any Z3-valid path exists.',
    ],
  },
  {
    num: '03',
    id: 'milp',
    title: 'SciPy-HiGHS Pareto MILP Engine',
    summary:
      'Solves globally optimal cost-vs-latency tradeoffs across sea, bonded rail, green-corridor truck, and PharmaLife air legs with exact dual bounds and tunable Pareto α weight.',
    nodes: ['SAT Route Set', 'HiGHS Simplex', 'Pareto α Tradeoff', '0.00% Opt Gap'],
    metric: '14.9 ms Exact Optimum',
    invariants: [
      'Time-expanded multi-wave flow formulation with Z3 Benders lazy no-good cuts eliminating non-compliant branches.',
      'Coupled capacity constraints across GCC-plated bonded trucks, GPS e-seal pools, reefer plugs, and widebody air ULDs.',
      'Prices port demurrage ($150 to $300/TEU/day; escalated reefer tiers), spoilage risk, and spot multimodal freight jointly.',
    ],
  },
  {
    num: '04',
    id: 'bol',
    title: 'Schema-Locked BoL Extractor',
    summary:
      'Extracts HS codes, cargo value, origin value-add %, and reefer SLA bounds from raw bills of lading directly into typed Pydantic structures without free-form text generation.',
    nodes: ['Raw BoL Text', 'Typed Field Parser', 'Pydantic Contract', 'Validated Shipment'],
    metric: '< 1 ms Schema Extraction',
    invariants: [
      'Aligned to DCSA eBL 3.0 and IATA ONE Record canonical contracts with ISO 6346 container check-digit verification.',
      'Enforces 12-digit GCC Integrated Customs Tariff codes on AE/OM legs, rejecting zero-padded 6-digit codes.',
      'Cross-document consistency gate blocks autonomous dispatch (HTTP 422 VALIDATION_HOLD) whenever mandatory fields conflict or vanish.',
    ],
  },
  {
    num: '05',
    id: 'customs',
    title: 'Mirsal 2 / ATLP / e-TIR Bridge',
    summary:
      'Synthesizes dispatch-ready JSON manifests for Dubai Trade Mirsal 2, Maqta Gateway ATLP, Oman Bayan e-TIR, and Etihad Cargo e-AWB with one-click operator signoff.',
    nodes: ['SAT Solution', 'Mirsal 2 + ATLP', 'Oman Bayan e-TIR', 'Webhook Dispatch'],
    metric: '< 400 ms P99 E2E SLA',
    invariants: [
      'Dual UAE single-window support covering both Dubai Trade Mirsal 2 (UAE Pass + MPCI) and Abu Dhabi Maqta Gateway ATLP.',
      'Oman Royal Customs Bayan transit manifest + UNECE e-TIR v4.3 declaration skeleton for Sohar and Salalah diversions.',
      'IATA ONE Record JSON-LD graph bridged to Cargo-XML XFWB3 and EU ICS2 Release 3 pre-loading/pre-arrival windows.',
    ],
  },
] as const;

export const METHODOLOGY_STEPS = [
  {
    num: '01',
    title: 'Gateway Stream Ingest',
    timing: '< 10 ms · Go 1.26',
    detail:
      'High-concurrency Go gateway ingests carrier alerts, Strait of Hormuz delay spikes, and BoL triggers with durable workflow checkpoints.',
  },
  {
    num: '02',
    title: 'Typed BoL Schema Parsing',
    timing: '< 25 ms · Pydantic',
    detail:
      'Locks unstructured shipping manifests into deterministic HS code, reefer excursion, CEPA origin %, and SLA contracts.',
  },
  {
    num: '03',
    title: 'Neural Warm-Start Pruning',
    timing: '< 30 ms · Graph Neural',
    detail:
      'Scores corridor edge congestion across fleet variables to shed dead branches without altering formal feasibility.',
  },
  {
    num: '04',
    title: 'Z3 Formal SMT Verification',
    timing: 'SAT / UNSAT Proof',
    detail:
      'Disproves unsafe or non-compliant legs with counterexample witnesses, blocking unbonded spot trucks and reefer drift breaches.',
  },
  {
    num: '05',
    title: 'HiGHS MILP Optimization',
    timing: '< 200 ms · Exact Duals',
    detail:
      'Computes minimum economic cost across freight, demurrage, spoilage risk, and duty exposure at 0.00% optimality gap.',
  },
  {
    num: '06',
    title: 'Customs Payload & SSE Push',
    timing: '< 50 ms · Human Signoff',
    detail:
      'Streams verified route deltas over Server-Sent Events and generates Mirsal 2, ATLP, and Bayan e-TIR payloads for dispatch approval.',
  },
] as const;

export const GATEWAY_NODES = [
  { code: 'INNSA', name: 'JNPT Nhava Sheva', zone: 'IN-CEPA-ORIGIN' },
  { code: 'AEFJR', name: 'Port of Fujairah', zone: 'AE-FUJAIRAH-CUSTOMS' },
  { code: 'AEKHL', name: 'Khalifa Port (KIZAD)', zone: 'AE-AUH-KIZAD' },
  { code: 'AEJEA', name: 'Jebel Ali (JAFZA)', zone: 'AE-DXB-JAFZA' },
  { code: 'OMSOH', name: 'Sohar Port & FZ', zone: 'OM-SOHAR-FZ' },
  { code: 'AEWAJ', name: 'Al Wajajah Gate', zone: 'GCC-GREEN-CORRIDOR' },
  { code: 'AEAUH', name: 'Etihad Cargo AUH', zone: 'AE-AUH-AIR-BONDED' },
  { code: 'EUFRA', name: 'Frankfurt / Rotterdam', zone: 'EU-ICS2-CLEARANCE' },
] as const;

export const VERTICALS = [
  {
    num: '01',
    title: 'Biologics & Cold-Chain Pharma',
    tag: '2°C to 8°C GDP SLA',
    metric: 'Thermal drift protection',
    desc: 'Automatic Fujairah air-sea bridge diversion when maritime reefer drift exceeds vaccine stability thresholds.',
  },
  {
    num: '02',
    title: 'EV Drivetrains & Automotive JIT',
    tag: 'UAE-India CEPA 0%',
    metric: 'Bilateral origin proof',
    desc: 'Proves >= 40% Indian origin value-add in Z3 while routing bonded rail into KIZAD industrial zones.',
  },
  {
    num: '03',
    title: 'Petrochemicals & Bulk Polymers',
    tag: 'Pareto α Cost Mode',
    metric: 'Demurrage mitigation',
    desc: 'Balances Suez/Hormuz baseline maritime economy against Sohar feeder bypass during chokepoint spikes.',
  },
  {
    num: '04',
    title: 'Sovereign Perishables & Agrifood',
    tag: 'GCC Fast-Lane e-TIR',
    metric: 'Pre-cleared green lanes',
    desc: 'Prioritizes Al Wajajah customs green lanes and pre-cleared Maqta Gateway manifests to protect shelf life.',
  },
  {
    num: '05',
    title: 'Aerospace & Precision Semiconductors',
    tag: 'Bonded High-Security',
    metric: 'Unbroken seal custody',
    desc: 'Strictly enforces unbroken bonded seal invariants, rejecting unbonded spot road handoffs mathematically.',
  },
  {
    num: '06',
    title: 'Grid & CleanTech Infrastructure',
    tag: 'Heavy Breakbulk Multimodal',
    metric: 'Sub-second re-solve',
    desc: 'Orchestrates crane slot synchronization between Fujairah, Khalifa Port, and inland Gulf rail sidings.',
  },
] as const;

export interface BriefArticle {
  id: string;
  img: string;
  alt: string;
  category: string;
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  keyMetrics: readonly string[];
  sections: readonly { heading: string; body: string }[];
  references: readonly string[];
}

export const INSIGHTS: readonly BriefArticle[] = [
  {
    id: 'cepa-z3-proofs',
    img: STOCK_MEDIA.coldChainImg,
    alt: 'Temperature-controlled pharmaceutical cold-chain logistics facility',
    category: 'Formal Methods',
    date: 'Q4 Engineering Brief',
    readTime: '5 min read',
    title: 'Zero Regulatory Hallucination: Compiling CEPA Tariff Rules into Z3 SMT Proofs',
    excerpt:
      'Why probabilistic LLMs fail regulated customs and GMP checks, and how ParetoLane encodes India-UAE CEPA, GCC 12-digit tariffs, and EU ICS2 rules into machine-checkable Z3 assertions.',
    keyMetrics: ['0% Hallucinated Routes', '98.3% Pharma CEPA Duty-Free', 'QF_LIRA Unsat Cores'],
    sections: [
      {
        heading: 'Why generic LLMs cannot sign off customs or pharma routing',
        body: 'In regulated corridors, a plausible-sounding tariff guess carries direct legal liability. Draft EU GMP Annex 22 explicitly excludes probabilistic and generative LLMs from critical pharmaceutical quality workflows, and binding US CBP ruling HQ H350722 flags unlicensed AI tariff classification beyond 6 digits as unlawful customs business. Meanwhile, UAE Mirsal 2 and Oman Bayan enforce 12-digit GCC tariff schedules where zero-padding fails clearance.',
      },
      {
        heading: 'Encoding India-UAE CEPA direct consignment into Z3',
        body: 'Under CBIC Notification No. 39/2022-Customs (N.T.), Chapter 30 biologics qualify for 0% preferential UAE duty only when both the 6-digit CTSH change and >= 40% FOB (or >= 35% EXW) Qualifying Value Content hold, AND third-country overland transit through Oman preserves unbroken customs control with a Certificate of Non-Manipulation. ParetoLane binds every requirement via solver.assert_and_track so an unbonded truck diversion produces an exact unsat core before any dispatcher sees the option.',
      },
      {
        heading: 'Auditability across dual UAE single windows and EU ICS2',
        body: 'Because Dubai Trade (Mirsal 2) and Abu Dhabi (Maqta Gateway ATLP) operate distinct stacks alongside Oman Bayan and EU ICS2 Release 3 pre-loading PLACI gates, ParetoLane separates typed schema extraction from formal proving. Missing mandatory fields halt cleanly with HTTP 422 VALIDATION_HOLD instead of silently inventing values.',
      },
    ],
    references: [
      'CBIC Notification No. 39/2022-Customs (N.T.) — India-UAE CEPA Rules of Origin',
      'European Commission — Draft EU GMP Annex 22 (Artificial Intelligence)',
      'US CBP Ruling HQ H350722 & World Customs Organization AI Adoption Report',
    ],
  },
  {
    id: 'hormuz-gnn-warmstart',
    img: STOCK_MEDIA.portCranesImg,
    alt: 'Container port ship-to-shore gantry cranes along deep-water terminal',
    category: 'Corridor Economics',
    date: 'Architecture Note',
    readTime: '6 min read',
    title: 'Cutting Strait of Hormuz Reroute Search Space by 64.8% with Neural Warm-Starts',
    excerpt:
      'How Temporal Graph Attention networks exported to ONNX prune dominated corridor arcs in under a millisecond without weakening exact HiGHS MILP optimality.',
    keyMetrics: ['64.8% Variables Pruned', '0.17 ms ONNX Inference', '0.00% MILP Optimality Gap'],
    sections: [
      {
        heading: 'The inverse congestion trap during Hormuz shocks',
        body: 'India-UAE bilateral trade reached $101.25 billion in FY 2025-26, anchored by JNPA (8.17M TEU), Jebel Ali (15.5M TEU), and Khalifa Port (6.6M TEU). When Strait of Hormuz transits drop sharply, ports inside the Strait can briefly show low anchorage wait times solely because mainline loops suspended calls, while bypass gateways like Fujairah, Sohar, and Salalah absorb sudden spillover and GCC TIR overland transits surge past 7,300 movements per month.',
      },
      {
        heading: 'Pruning without breaking formal guarantees',
        body: 'Pure MILP branch-and-bound struggles when fleet-scale diversions couple vessel offload slots, bonded truck availability, GPS e-seal pools, and border queues at Al Wajajah and Hatta. ParetoLane runs a PyTorch Geometric TemporalCorridorGATv2 model (exported to ONNX) over live cached telemetry overrides to score arc bottlenecks and mask dominated binary variables before HiGHS solves the time-expanded flow graph.',
      },
      {
        heading: 'Closed-loop Benders cuts with Z3',
        body: 'Neural warm-starting only accelerates search; it never overrides legality. Every candidate flow selected by HiGHS must pass Z3 SMT verification, and any violated thermal or customs constraint injects a Benders lazy no-good cut until a formally verified Pareto-optimal allocation is found well inside the 400 ms P99 budget.',
      },
    ],
    references: [
      'Embassy of India Abu Dhabi / PIB FY 2025-26 Bilateral Trade Release',
      'UNCTAD Review of Maritime Transport (2025 & 2026) & UNECE WP.5 TIR Analysis (2026)',
      'AD Ports Group Q3 2026 MD&A & DP World Terminal Volume Disclosures',
    ],
  },
  {
    id: 'sea-rail-air-biologics',
    img: STOCK_MEDIA.airCargoImg,
    alt: 'Widebody cargo freighter aircraft parked on ramp at Frankfurt hub',
    category: 'Multimodal Dispatch',
    date: 'Operations Playbook',
    readTime: '5 min read',
    title: 'Why Sea-Rail-Air Bridges Beat Pure Maritime Holding Costs for High-Value Biologics',
    excerpt:
      'Modeling UAE reefer demurrage escalation, tarmac excursion physics, and linearized Haynes Mean Kinetic Temperature to decide when air uplift pays for itself.',
    keyMetrics: ['AED 2,000-3,000/day Reefer D&D', '13% Cold-Chain CAGR', '2°C to 8°C MKT Verified'],
    sections: [
      {
        heading: 'How GCC reefer double-clocks compound losses',
        body: 'Published UAE carrier tariffs provide just 3 calendar free days before 40-foot reefer demurrage escalates to AED 2,000 to 3,000 per day past week two—stacked atop independent port storage, daily reefer plug-in/monitoring charges, and emergency crisis surcharges. Waiting 7 to 14 days for a congested feeder loop quickly eclipses the marginal cost of an East-Coast UAE or Oman land-bridge bypass.',
      },
      {
        heading: 'Thermal excursion physics at multimodal handoffs',
        body: 'Cold-chain medicines grew 13% annually (IQVIA), and over half of pharmaceutical temperature excursions occur during airport and terminal handoffs rather than steady-state transit. An unplugged reefer or exposed tarmac pallet can breach 8°C within hours, turning a $500,000+ biologics pallet or $1.85M container into a total quarantine write-off.',
      },
      {
        heading: 'Bifurcating mixed shipments automatically',
        body: 'ParetoLane models every leg across three thermal regimes—in-transit arc, tarmac/port dwell, and customs door-open inspection—using an 11-knot piecewise-linear Haynes MKT over-approximation and Envirotainer RKN/RAP battery curves. During severe maritime delays, HiGHS splits the manifest automatically: industrial TEUs ride bonded rail/truck while 2°C to 8°C biologics transfer onto widebody air cargo out of Abu Dhabi.',
      },
    ],
    references: [
      'Maersk UAE Import Tariff & Milaha Jebel Ali Published 2026 Schedules',
      'IQVIA Pharma Frozen Assets & IATA CEIV Pharma Handoff Studies',
      'EU GDP Guidelines 2013/C 343/01 Chapter 9 & USP <1079.2>',
    ],
  },
] as const;

export const TELEMETRY_SOURCES = [
  {
    layer: 'AIS & Port Congestion',
    providers: 'MarineTraffic VI06 / EV01 · Spire (Kpler)',
    cadence: '2-min cached poll / LEO stream',
    role: 'Detects Strait of Hormuz throughput drops, inverse anchorage traps, and bypass port queues.',
  },
  {
    layer: 'Container Milestones',
    providers: 'Vizion (DCSA Native) · Project44 v4',
    cadence: 'Signed HMAC / OAuth webhooks',
    role: 'Flags transshipment rollovers, port omissions, and Change-of-Destination cutoff windows.',
  },
  {
    layer: 'Cold-Chain Reefer IoT',
    providers: 'Carrier Lynx Fleet · ORBCOMM',
    cadence: 'Sub-30-min push alarms',
    role: 'Streams supply/return air temps, compressor faults, and door-open events into Z3 MKT checks.',
  },
  {
    layer: 'Ocean & Air Rates',
    providers: 'Xeneta v3 · WebCargo (Freightos / FAX)',
    cadence: 'Daily ocean · Live air spot',
    role: 'Feeds Red Sea/Hormuz surcharges and Abu Dhabi/Dubai to Frankfurt air capacity into HiGHS.',
  },
] as const;

export const CORRIDOR_EVIDENCE_SIGNALS = [
  {
    value: '$101.25B',
    label: 'India-UAE bilateral trade (FY 2025-26)',
    source: 'Embassy of India / PIB, 2026',
  },
  {
    value: '97% Drop',
    label: 'Strait of Hormuz daily transits during 2026 closure',
    source: 'UNCTAD, Mar 2026',
  },
  {
    value: 'AED 2k-3k',
    label: 'Daily UAE 40ft reefer demurrage past week two',
    source: 'Maersk & Milaha Tariffs, 2026',
  },
  {
    value: '> 40%',
    label: 'Agentic AI projects facing cancellation over weak controls',
    source: 'Gartner, 2025',
  },
] as const;

export const FAQS = [
  {
    q: 'When will the interactive Live Digital Twin workstation launch?',
    a: 'The public Live Digital Twin preview and shadow-mode freight forwarder pilots across KIZAD, JAFZA, and Sohar are launching soon. Visit the Live Twin page to preview the upcoming modules and scenario workflows.',
  },
  {
    q: 'Why pair neural warm-starting with Z3 formal verification instead of end-to-end AI routing?',
    a: 'Graph neural encoders excel at pruning congested maritime permutations quickly, but cannot guarantee customs, temperature, or CEPA legal invariants. Z3 formally rejects any unbonded or SLA-violating path before HiGHS optimizes economics.',
  },
  {
    q: 'How does ParetoLane stay under its 400 ms end-to-end SLA during disruptions?',
    a: 'Asynchronous voyage ingestion keeps slow OCR off the critical path, while a lightweight Go gateway, PyG warm-start pruner, Z3 verifier, and HiGHS MILP solver run strictly over cached telemetry snapshots—never blocking on external API calls inline.',
  },
  {
    q: 'Are all customs payloads and geographic map layers vendor-neutral?',
    a: 'Yes. The Command Center outputs JSON schemas aligned to Dubai Trade Mirsal 2, Maqta Gateway ATLP, Oman Bayan e-TIR, and Etihad Cargo e-AWB / IATA ONE Record, while the map supports open vector and satellite layers.',
  },
] as const;

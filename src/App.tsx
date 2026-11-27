import { useCallback, useEffect, useState } from 'react';
import { SiteLayout } from './components/SiteLayout';
import { CorridorHomepage } from './components/CorridorHomepage';
import { CapabilitiesPage } from './components/CapabilitiesPage';
import { CaseStudiesPage } from './components/CaseStudiesPage';
import { PipelineSlaPage } from './components/PipelineSlaPage';
import { BriefsPage } from './components/BriefsPage';
import { TwinComingSoon } from './components/TwinComingSoon';
import { ContactPage } from './components/ContactPage';
import {
  ROUTE_TITLES,
  type ComingSoonScenarioId,
  type PageRoute,
} from './data/siteContent';

function parseRoute(pathname: string): PageRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/capabilities') return '/capabilities';
  if (clean === '/case-studies') return '/case-studies';
  if (clean === '/pipeline-sla') return '/pipeline-sla';
  if (clean === '/briefs') return '/briefs';
  if (clean === '/twin') return '/twin';
  if (clean === '/contact') return '/contact';
  return '/';
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(() =>
    typeof window !== 'undefined' ? parseRoute(window.location.pathname) : '/'
  );
  const [selectedScenario, setSelectedScenario] = useState<ComingSoonScenarioId | null>(null);

  const navigate = useCallback((nextRoute: PageRoute, scenario?: ComingSoonScenarioId | null) => {
    setRoute(nextRoute);
    if (scenario !== undefined) {
      setSelectedScenario(scenario);
    } else if (nextRoute !== '/twin' && nextRoute !== '/contact') {
      setSelectedScenario(null);
    }
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== nextRoute) {
        window.history?.pushState?.({}, '', nextRoute);
      }
      window.scrollTo?.(0, 0);
    }
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = ROUTE_TITLES[route];
    }
  }, [route]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  return (
    <SiteLayout currentRoute={route} onNavigate={navigate}>
      {route === '/' && <CorridorHomepage onNavigate={navigate} />}
      {route === '/capabilities' && <CapabilitiesPage onNavigate={navigate} />}
      {route === '/case-studies' && <CaseStudiesPage onNavigate={navigate} />}
      {route === '/pipeline-sla' && <PipelineSlaPage onNavigate={navigate} />}
      {route === '/briefs' && <BriefsPage onNavigate={navigate} />}
      {route === '/twin' && (
        <TwinComingSoon
          selectedScenario={selectedScenario}
          onNavigate={navigate}
        />
      )}
      {route === '/contact' && (
        <ContactPage
          selectedScenario={selectedScenario}
          onNavigate={navigate}
        />
      )}
    </SiteLayout>
  );
}

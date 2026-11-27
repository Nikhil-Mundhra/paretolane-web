import { useCallback, useEffect, useState } from 'react';
import {
  CorridorHomepage,
  type ComingSoonScenarioId,
  type SiteViewMode,
} from './components/CorridorHomepage';
import { TwinComingSoon } from './components/TwinComingSoon';

export default function App() {
  const [viewMode, setViewMode] = useState<SiteViewMode>(() =>
    typeof window !== 'undefined' && window.location.pathname.startsWith('/twin')
      ? 'coming-soon'
      : 'full'
  );
  const [selectedScenario, setSelectedScenario] = useState<ComingSoonScenarioId | null>(null);

  const navigate = useCallback((mode: SiteViewMode, scenario?: ComingSoonScenarioId | null) => {
    setViewMode(mode);
    if (scenario !== undefined) {
      setSelectedScenario(scenario);
    } else if (mode === 'full') {
      setSelectedScenario(null);
    }
    if (typeof window !== 'undefined') {
      const targetPath = mode === 'coming-soon' ? '/twin' : '/';
      if (window.location.pathname !== targetPath) {
        window.history?.pushState?.({}, '', targetPath);
      }
      window.scrollTo?.(0, 0);
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setViewMode(window.location.pathname.startsWith('/twin') ? 'coming-soon' : 'full');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  return (
    <CorridorHomepage
      viewMode={viewMode}
      onNavigate={navigate}
    >
      <TwinComingSoon
        selectedScenario={selectedScenario}
        onBack={() => navigate('full')}
      />
    </CorridorHomepage>
  );
}

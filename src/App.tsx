import { useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { getAppConfig } from './config/env';
import { PRIMARY_NAV_ITEMS } from './data/navigation';
import { AppLayout, type AppView } from './layouts/AppLayout';
import { CuratorPage } from './pages/CuratorPage';
import { HomePage } from './pages/HomePage';

export function App() {
  const config = getAppConfig();
  const [activeView, setActiveView] = useState<AppView>('welcome');
  const [pendingSectionId, setPendingSectionId] = useState<string | null>(null);

  useEffect(() => {
    if (activeView === 'curator') {
      window.scrollTo({ top: 0, behavior: 'auto' });
      document.getElementById('main-content')?.focus({ preventScroll: true });
      return;
    }

    if (!pendingSectionId) {
      return;
    }

    const section = document.getElementById(pendingSectionId);
    if (section && typeof section.scrollIntoView === 'function') {
      section.scrollIntoView();
    }
    setPendingSectionId(null);
  }, [activeView, pendingSectionId]);

  const handleStartCurating = () => {
    setActiveView('curator');
  };

  const handleNavigateWelcome = (sectionId?: string) => {
    setActiveView('welcome');
    if (sectionId) {
      setPendingSectionId(sectionId);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    document.getElementById('main-content')?.focus({ preventScroll: true });
  };

  return (
    <ErrorBoundary>
      <AppLayout
        appName={config.appName}
        activeView={activeView}
        navItems={PRIMARY_NAV_ITEMS}
        onStartCurating={handleStartCurating}
        onNavigateWelcome={handleNavigateWelcome}
      >
        {activeView === 'curator' ? (
          <CuratorPage
            appName={config.appName}
            onBackToWelcome={() => {
              handleNavigateWelcome();
            }}
          />
        ) : (
          <HomePage appName={config.appName} onStartCurating={handleStartCurating} />
        )}
      </AppLayout>
    </ErrorBoundary>
  );
}

export default App;

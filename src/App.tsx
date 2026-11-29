import { useEffect, useState } from 'react';
import type { AssessmentProgressStatus } from './components/conversation/CuratorSidebar';
import { ErrorBoundary } from './components/ErrorBoundary';
import { getAppConfig } from './config/env';
import { PRIMARY_NAV_ITEMS } from './data/navigation';
import { useAssessment } from './hooks/useAssessment';
import { AppLayout, type AppView } from './layouts/AppLayout';
import { AssessmentPage } from './pages/AssessmentPage';
import { CuratorPage } from './pages/CuratorPage';
import { HomePage } from './pages/HomePage';

export function App() {
  const config = getAppConfig();
  const [activeView, setActiveView] = useState<AppView>('welcome');
  const [pendingSectionId, setPendingSectionId] = useState<string | null>(null);
  const assessment = useAssessment();

  useEffect(() => {
    if (activeView === 'curator' || activeView === 'assessment') {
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

  const handleStartAssessment = () => {
    setActiveView('assessment');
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

  const assessmentStatus: AssessmentProgressStatus = assessment.isConfirmed
    ? 'completed'
    : assessment.hasProgress
      ? 'in_progress'
      : 'not_started';

  return (
    <ErrorBoundary>
      <AppLayout
        appName={config.appName}
        activeView={activeView}
        navItems={PRIMARY_NAV_ITEMS}
        onStartCurating={handleStartCurating}
        onNavigateWelcome={handleNavigateWelcome}
      >
        {activeView === 'assessment' ? (
          <AssessmentPage
            appName={config.appName}
            assessment={assessment}
            onBackToCurator={handleStartCurating}
          />
        ) : activeView === 'curator' ? (
          <CuratorPage
            appName={config.appName}
            onBackToWelcome={() => {
              handleNavigateWelcome();
            }}
            onStartAssessment={handleStartAssessment}
            assessmentStatus={assessmentStatus}
          />
        ) : (
          <HomePage appName={config.appName} onStartCurating={handleStartCurating} />
        )}
      </AppLayout>
    </ErrorBoundary>
  );
}

export default App;

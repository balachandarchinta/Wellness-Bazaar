import { useRef, useState } from 'react';
import { CuratorNoticeDialog } from './components/CuratorNoticeDialog';
import { ErrorBoundary } from './components/ErrorBoundary';
import { getAppConfig } from './config/env';
import { PRIMARY_NAV_ITEMS } from './data/navigation';
import { AppLayout } from './layouts/AppLayout';
import { HomePage } from './pages/HomePage';

export function App() {
  const config = getAppConfig();
  const [curatorNoticeOpen, setCuratorNoticeOpen] = useState(false);
  const lastFocusedElementRef = useRef<HTMLElement | null>(null);

  const handleOpenCuratorNotice = () => {
    lastFocusedElementRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setCuratorNoticeOpen(true);
  };

  const handleCloseCuratorNotice = () => {
    setCuratorNoticeOpen(false);
    const previousElement = lastFocusedElementRef.current;
    if (previousElement && document.contains(previousElement)) {
      previousElement.focus();
    } else {
      document.getElementById('main-content')?.focus();
    }
    lastFocusedElementRef.current = null;
  };

  return (
    <ErrorBoundary>
      <AppLayout
        appName={config.appName}
        navItems={PRIMARY_NAV_ITEMS}
        onStartCurating={handleOpenCuratorNotice}
      >
        <HomePage appName={config.appName} onStartCurating={handleOpenCuratorNotice} />
      </AppLayout>

      <CuratorNoticeDialog
        isOpen={curatorNoticeOpen}
        onClose={handleCloseCuratorNotice}
      />
    </ErrorBoundary>
  );
}

export default App;

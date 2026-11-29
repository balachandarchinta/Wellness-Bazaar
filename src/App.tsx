import { ErrorBoundary } from './components/ErrorBoundary';
import { getAppConfig } from './config/env';
import { PRIMARY_NAV_ITEMS } from './data/navigation';
import { AppLayout } from './layouts/AppLayout';
import { HomePage } from './pages/HomePage';

export function App() {
  const config = getAppConfig();

  return (
    <ErrorBoundary>
      <AppLayout appName={config.appName} navItems={PRIMARY_NAV_ITEMS}>
        <HomePage appName={config.appName} />
      </AppLayout>
    </ErrorBoundary>
  );
}

export default App;

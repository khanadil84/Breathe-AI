import { BrowserRouter } from 'react-router-dom';
import { AppProviders } from './app/providers/AppProviders';
import { AppErrorBoundary } from './components/common/AppErrorBoundary';
import { AppRoutes } from './app/AppRoutes';

/**
 * Root composition:
 * Error boundary → router → persisted demo state → route table.
 */
export default function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <AppProviders>
          <AppRoutes />
        </AppProviders>
      </BrowserRouter>
    </AppErrorBoundary>
  );
}

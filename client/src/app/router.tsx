import { Suspense, lazy, type ReactNode } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { NotFoundPage } from '@/components/shared/NotFoundPage';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { ROUTES } from '@/config/constants';

const LandingPage = lazy(() =>
  import('@/features/landing/pages/LandingPage').then((m) => ({ default: m.LandingPage })),
);
const PublicProfilePage = lazy(() =>
  import('@/features/profile/pages/PublicProfilePage').then((m) => ({ default: m.PublicProfilePage })),
);

function withRouteShell(node: ReactNode) {
  return (
    <ErrorBoundary>
      <Suspense
        fallback={
          <div className="p-6">
            <LoadingSkeleton variant="stats" rows={4} label="Loading view" />
          </div>
        }
      >
        {node}
      </Suspense>
    </ErrorBoundary>
  );
}

export const router = createBrowserRouter([
  { path: ROUTES.home, element: withRouteShell(<LandingPage />) },
  { path: '/u/:username', element: withRouteShell(<PublicProfilePage />) },
  { path: '*', element: <NotFoundPage /> },
]);

import { ButtonLink } from '@/components/ui/Button';
import { ROUTES } from '@/config/constants';

export function NotFoundPage() {
  return (
    <main className="tex-grid flex min-h-screen flex-col items-center justify-center bg-paper px-4 text-center text-carbon">
      <div className="max-w-md border border-carbon bg-chalk p-8 shadow-hard">
        <p className="label text-signal">Error 404</p>
        <h1 className="mt-2 text-3xl font-bold">Page not found</h1>
        <p className="mt-2 text-sm text-ash">The route you requested does not exist or has been moved.</p>
        <div className="mt-6 flex justify-center gap-3">
          <ButtonLink to={ROUTES.home} variant="primary">
            Back to Home
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}

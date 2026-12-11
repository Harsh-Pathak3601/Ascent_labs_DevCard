import { Link } from 'react-router-dom';
import { Logo } from '@/components/shared/Logo';
import { ROUTES } from '@/config/constants';
import { PUBLIC_NAVIGATION } from '@/config/navigation';

export function PublicFooter() {
  return (
    <footer id="contact" className="border-t border-carbon bg-carbon text-chalk">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo to={ROUTES.home} tone="light" />
            <p className="mt-4 max-w-sm text-sm text-concrete">
              Track. Analyze. Showcase. Enter any GitHub username to inspect repositories, languages, and export a
              shareable developer card.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <p className="label mb-3 text-concrete">Navigation</p>
              <ul className="space-y-2 text-sm">
                {PUBLIC_NAVIGATION.map((item) => (
                  <li key={item.href}>
                    {item.href.startsWith('/') ? (
                      <Link to={item.href} className="text-concrete transition-colors hover:text-signal">
                        {item.label}
                      </Link>
                    ) : (
                      <a href={`/${item.href}`} className="text-concrete transition-colors hover:text-signal">
                        {item.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="label mb-3 text-concrete">Examples</p>
              <ul className="space-y-2 font-mono text-xs">
                {['torvalds', 'gaearon', 'sindresorhus'].map((handle) => (
                  <li key={handle}>
                    <Link
                      to={ROUTES.publicProfile(handle)}
                      className="text-concrete transition-colors hover:text-signal"
                    >
                      @{handle}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="label mb-3 text-concrete">Contact</p>
              <ul className="space-y-2 font-mono text-xs text-concrete">
                <li>hello@devcard.dev</li>
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-chalk/15 pt-6 font-mono text-2xs text-concrete sm:flex-row">
          <span>© {new Date().getFullYear()} DevCard.</span>
        </div>
      </div>
    </footer>
  );
}

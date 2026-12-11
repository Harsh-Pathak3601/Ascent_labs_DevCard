import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Menu, Search, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/config/constants';
import { PUBLIC_NAVIGATION } from '@/config/navigation';
import { cn } from '@/utils/cn';

/**
 * Clean Floating Architectural Navbar with quick GitHub username lookup.
 */
export function PublicNavbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickUsername, setQuickUsername] = useState('');
  const [activeHref, setActiveHref] = useState<string>('#top');
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const sectionIds = PUBLIC_NAVIGATION.filter((item) => item.href.startsWith('#')).map((item) =>
      item.href.replace('#', ''),
    );
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      let current = '#top';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 170) {
          current = `#${id}`;
        }
      }
      setActiveHref(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  const handleQuickLookup = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = quickUsername.trim().replace(/^@/, '');
    if (!cleaned) return;
    setQuickUsername('');
    setMobileOpen(false);
    navigate(ROUTES.publicProfile(cleaned));
  };

  const focusedHref = hoveredHref ?? activeHref;

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6 lg:px-8">
      <div
        className={cn(
          'mx-auto flex h-14 items-center justify-between border bg-chalk/95 px-3 backdrop-blur-md transition-all duration-300 ease-out sm:px-4',
          scrolled
            ? 'max-w-5xl border-carbon/25 shadow-[0_12px_32px_-12px_rgba(32,32,30,0.2)]'
            : 'max-w-7xl border-carbon/15 shadow-[0_6px_20px_-10px_rgba(32,32,30,0.1)]',
        )}
      >
        {/* Left: Clean Brand Mark */}
        <Link to={ROUTES.home} aria-label="DevCard home" className="group flex items-center gap-2.5 pl-1">
          <span
            className="grid h-7 w-7 grid-cols-2 gap-[2.5px] bg-carbon p-[3.5px] transition-transform duration-300 group-hover:rotate-90"
            aria-hidden
          >
            <span className="bg-signal" />
            <span className="bg-chalk/30" />
            <span className="bg-chalk/70" />
            <span className="bg-signal/60" />
          </span>
          <span className="font-display text-lg font-extrabold tracking-[-0.03em] text-carbon">
            DevCard
          </span>
        </Link>

        {/* Center: Recessed Paper Track with Gliding Chalk Slider */}
        <nav
          aria-label="Primary"
          onMouseLeave={() => setHoveredHref(null)}
          className="hidden items-center gap-0.5 border border-concrete/70 bg-paper p-1 md:flex"
        >
          {PUBLIC_NAVIGATION.map((item) => {
            const isFocused = focusedHref === item.href;
            const isActive = activeHref === item.href;
            const isRoute = item.href.startsWith('/');
            const targetHref = !isRoute && pathname !== ROUTES.home ? `/${item.href}` : item.href;

            const inner = (
              <>
                {isFocused && (
                  <motion.span
                    layoutId="dock-slider"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="pointer-events-none absolute inset-0 -z-10 border border-carbon/15 bg-chalk shadow-[0_1px_3px_rgba(32,32,30,0.08)]"
                    aria-hidden
                  />
                )}
                <span>{item.label}</span>
              </>
            );

            const linkClass = cn(
              'relative z-10 flex h-8 items-center px-4 text-xs font-medium transition-colors duration-150',
              isFocused || isActive ? 'text-carbon' : 'text-ash hover:text-carbon',
            );

            return isRoute ? (
              <Link
                key={item.href}
                to={item.href}
                onMouseEnter={() => setHoveredHref(item.href)}
                onFocus={() => setHoveredHref(item.href)}
                onClick={() => setActiveHref(item.href)}
                className={linkClass}
              >
                {inner}
              </Link>
            ) : (
              <a
                key={item.href}
                href={targetHref}
                onMouseEnter={() => setHoveredHref(item.href)}
                onFocus={() => setHoveredHref(item.href)}
                onClick={() => setActiveHref(item.href)}
                className={linkClass}
              >
                {inner}
              </a>
            );
          })}
        </nav>

        {/* Right: Quick GitHub Username Lookup */}
        <form onSubmit={handleQuickLookup} className="hidden items-center border border-concrete bg-paper p-0.5 md:flex">
          <Search className="ml-2.5 h-3.5 w-3.5 text-ash" aria-hidden />
          <input
            type="text"
            value={quickUsername}
            onChange={(event) => setQuickUsername(event.target.value)}
            aria-label="Quick GitHub username lookup"
            placeholder="GitHub username…"
            className="h-8 w-36 bg-transparent px-2 font-mono text-xs text-carbon placeholder:text-ash/70 focus:w-44 focus:outline-none transition-all"
          />
          <button
            type="submit"
            aria-label="Go to GitHub profile"
            className="inline-flex h-8 items-center gap-1 bg-carbon px-3 font-display text-xs font-semibold text-chalk transition-colors hover:bg-signal"
          >
            <span>Go</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </form>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="flex h-9 w-9 items-center justify-center border border-concrete bg-paper text-carbon transition-colors hover:border-carbon md:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            className="mx-auto mt-2 max-w-7xl border border-carbon bg-chalk p-4 shadow-[0_16px_36px_-12px_rgba(32,32,30,0.22)] md:hidden"
          >
            <form onSubmit={handleQuickLookup} className="mb-3 flex items-center border border-concrete bg-paper p-1">
              <Search className="ml-2 h-3.5 w-3.5 text-ash" aria-hidden />
              <input
                type="text"
                value={quickUsername}
                onChange={(event) => setQuickUsername(event.target.value)}
                placeholder="GitHub username…"
                className="h-8 flex-1 bg-transparent px-2 font-mono text-xs text-carbon placeholder:text-ash/70 focus:outline-none"
              />
              <button
                type="submit"
                className="h-8 bg-carbon px-3 font-display text-xs font-semibold text-chalk"
              >
                Go
              </button>
            </form>

            <nav aria-label="Mobile" className="flex flex-col divide-y divide-concrete/60">
              {PUBLIC_NAVIGATION.map((item) => {
                const isRoute = item.href.startsWith('/');
                const targetHref = !isRoute && pathname !== ROUTES.home ? `/${item.href}` : item.href;
                const cls = cn(
                  'flex items-center justify-between py-3 text-sm font-medium',
                  activeHref === item.href ? 'text-signal' : 'text-carbon',
                );
                return isRoute ? (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => {
                      setActiveHref(item.href);
                      setMobileOpen(false);
                    }}
                    className={cls}
                  >
                    <span>{item.label}</span>
                  </Link>
                ) : (
                  <a
                    key={item.href}
                    href={targetHref}
                    onClick={() => {
                      setActiveHref(item.href);
                      setMobileOpen(false);
                    }}
                    className={cls}
                  >
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

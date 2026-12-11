import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, BookMarked, Code2, Search, Share2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/config/constants';
import { Hero3DShowcase } from '@/features/landing/components/Hero3DShowcase';

const SAMPLE_PROFILES = [
  { handle: 'torvalds', role: 'Linux & Git' },
  { handle: 'gaearon', role: 'React & Bluesky' },
  { handle: 'sindresorhus', role: 'Open Source' },
  { handle: 'yyx990803', role: 'Vue & Vite' },
] as const;

const CAPABILITIES = [
  {
    title: 'Instant User Lookup',
    description: 'Type any public GitHub username—no login, no OAuth setup, no account required.',
    icon: Search,
  },
  {
    title: 'Repository & Star Breakdown',
    description: 'Inspect top starred repositories, forks, and open issues in a clean sortable list.',
    icon: BookMarked,
  },
  {
    title: 'Language Distribution',
    description: 'Visualize the exact programming language mix across public repositories.',
    icon: Code2,
  },
  {
    title: 'PNG & SVG DevCard Export',
    description: 'Switch between Carbon and Chalk themes and export a crisp developer card in one click.',
    icon: Share2,
  },
] as const;

export function LandingPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = username.trim().replace(/^@/, '');
    if (!cleaned) return;
    navigate(ROUTES.publicProfile(cleaned));
  };

  return (
    <div id="top" className="min-h-screen bg-paper text-carbon">
      <PublicNavbar />

      <main>
        {/* Hero — Editorial Search + Animated 3D Specimen */}
        <section className="tex-grid overflow-hidden border-b border-carbon/20">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 sm:py-16 md:py-24 lg:grid-cols-12 lg:gap-12 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="min-w-0 lg:col-span-7"
            >
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-signal">
                GitHub Profile &amp; Card Generator
              </p>
              <h1 className="mt-3 font-display text-4xl font-bold leading-[1.04] tracking-[-0.04em] text-carbon sm:mt-4 sm:text-6xl lg:text-7xl">
                Track. Analyze. Showcase.
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ash sm:mt-5 sm:text-lg">
                Enter any GitHub username to inspect their contribution heatmap, top repositories, language stack,
                and export a shareable developer card.
              </p>

              {/* Primary Username Input */}
              <form
                onSubmit={handleSubmit}
                className="mt-7 flex max-w-xl flex-col gap-1.5 border border-carbon bg-chalk p-1.5 shadow-hard sm:mt-8 sm:flex-row sm:items-center sm:gap-0"
              >
                <div className="flex flex-1 items-center">
                  <span className="hidden border-r border-concrete px-3.5 font-mono text-xs text-ash sm:inline">
                    github.com/
                  </span>
                  <input
                    type="text"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    aria-label="Enter GitHub username"
                    placeholder="Enter GitHub username (e.g. torvalds)"
                    className="h-11 w-full flex-1 bg-transparent px-3 font-mono text-sm text-carbon placeholder:text-ash/70 focus:outline-none"
                  />
                </div>
                <Button
                  type="submit"
                  variant="signal"
                  size="lg"
                  className="w-full sm:w-auto"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Generate Card
                </Button>
              </form>

              {/* Quick Sample Profiles */}
              <div className="mt-6 grid max-w-xl grid-cols-2 gap-2.5 text-left sm:mt-7 sm:grid-cols-4">
                {SAMPLE_PROFILES.map((profile) => (
                  <button
                    key={profile.handle}
                    type="button"
                    onClick={() => navigate(ROUTES.publicProfile(profile.handle))}
                    className="group flex items-center justify-between border border-concrete bg-chalk px-3 py-2.5 transition-colors hover:border-carbon hover:bg-carbon hover:text-chalk"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs font-semibold">@{profile.handle}</p>
                      <p className="truncate text-[11px] text-ash group-hover:text-concrete">{profile.role}</p>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ash group-hover:text-signal" />
                  </button>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
              className="lg:col-span-5"
            >
              <Hero3DShowcase />
            </motion.div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="border-b border-carbon/20 bg-chalk py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col justify-between gap-3 md:flex-row md:items-end">
              <div>
                <p className="label mb-2">What You Get</p>
                <h2 className="font-display text-3xl font-bold tracking-tight">
                  Everything important, zero friction.
                </h2>
              </div>
              <p className="max-w-md text-sm text-ash">
                No accounts, no OAuth permissions, no clutter—just live public GitHub data formatted cleanly.
              </p>
            </div>

            <div className="grid gap-px border border-concrete bg-concrete sm:grid-cols-2 lg:grid-cols-4">
              {CAPABILITIES.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex flex-col justify-between gap-5 bg-chalk p-6">
                    <Icon className="h-5 w-5 text-signal" aria-hidden />
                    <div>
                      <h3 className="font-display text-base font-semibold text-carbon">{item.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-ash">{item.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

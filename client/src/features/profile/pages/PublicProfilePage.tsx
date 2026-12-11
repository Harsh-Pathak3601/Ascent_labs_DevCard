import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  BookMarked,
  Building2,
  Calendar,
  Code2,
  GitFork,
  Globe,
  MapPin,
  Search,
  Star,
} from 'lucide-react';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { ContributionHeatmap } from '@/components/shared/ContributionHeatmap';
import { LanguageDonut } from '@/components/shared/LanguageDonut';
import { LanguageTag } from '@/components/shared/LanguageTag';
import { Panel } from '@/components/shared/Panel';
import { QueryState } from '@/components/shared/QueryState';
import { StatCard, StatGrid } from '@/components/shared/StatCard';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { SearchBar } from '@/components/ui/SearchBar';
import { Select } from '@/components/ui/Select';
import { GITHUB_URL, ROUTES } from '@/config/constants';
import { formatCompact, formatDate, formatRelative } from '@/utils/format';
import { ShareableDevCard } from '../components/ShareableDevCard';
import { usePublicContributions, usePublicProfile } from '../hooks/useProfile';

type RepoSort = 'stars' | 'updated' | 'forks';

/** Complete GitHub user inspector at /u/:username — no login required. */
export function PublicProfilePage() {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const query = usePublicProfile(username);
  const [nextUser, setNextUser] = useState('');
  const [repoSearch, setRepoSearch] = useState('');
  const [repoSort, setRepoSort] = useState<RepoSort>('stars');
  const [heatmapYear, setHeatmapYear] = useState<number | 'recent'>('recent');
  const yearQuery = usePublicContributions(username, heatmapYear);

  const previousYears = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: 5 }, (_, i) => currentYear - 1 - i);
  }, []);

  const handleLookup = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = nextUser.trim().replace(/^@/, '');
    if (!cleaned) return;
    setNextUser('');
    setRepoSearch('');
    setHeatmapYear('recent');
    navigate(ROUTES.publicProfile(cleaned));
  };

  const filteredRepos = useMemo(() => {
    const repos = query.data?.repositories ?? [];
    const term = repoSearch.trim().toLowerCase();
    const matching = term
      ? repos.filter(
          (r) =>
            r.name.toLowerCase().includes(term) ||
            r.description.toLowerCase().includes(term) ||
            r.language.toLowerCase().includes(term),
        )
      : repos;

    return [...matching]
      .sort((a, b) => {
        if (repoSort === 'stars') return b.stars - a.stars;
        if (repoSort === 'forks') return b.forks - a.forks;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      })
      .slice(0, 12);
  }, [query.data?.repositories, repoSearch, repoSort]);

  return (
    <div className="min-h-screen bg-paper text-carbon">
      <PublicNavbar />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Top Bar: Back + Look up another GitHub user */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <Link
            to={ROUTES.home}
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-ash hover:text-signal"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>

          <form onSubmit={handleLookup} className="flex w-full max-w-sm items-center border border-concrete bg-chalk p-1 focus-within:border-carbon">
            <Search className="ml-2.5 h-3.5 w-3.5 text-ash" aria-hidden />
            <input
              type="text"
              value={nextUser}
              onChange={(event) => setNextUser(event.target.value)}
              aria-label="Inspect another GitHub username"
              placeholder="Inspect another username…"
              className="h-8 flex-1 bg-transparent px-2.5 font-mono text-xs text-carbon placeholder:text-ash/70 focus:outline-none"
            />
            <button
              type="submit"
              className="h-8 bg-carbon px-3 font-mono text-xs font-medium text-chalk transition-colors hover:bg-signal"
            >
              Inspect
            </button>
          </form>
        </div>

        <QueryState
          query={query}
          errorTitle="Could not load GitHub profile"
          skeleton={{ variant: 'stats', rows: 4 }}
        >
          {(data) => (
            <div className="space-y-6">
              {/* Identity Header */}
              <section className="panel flex flex-col justify-between gap-5 p-4 sm:p-6 md:flex-row md:items-center">
                <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
                  <Avatar name={data.user.name} src={data.user.avatarUrl} size="xl" />
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="break-words text-xl font-bold sm:text-2xl">{data.user.name}</h1>
                      <Badge variant="outline">GitHub Profile</Badge>
                    </div>
                    <a
                      href={`${GITHUB_URL}/${data.user.login}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs text-signal hover:underline"
                    >
                      @{data.user.login} <ArrowUpRight className="h-3 w-3" />
                    </a>
                    {data.user.bio && <p className="max-w-xl text-sm text-ash">{data.user.bio}</p>}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 font-mono text-2xs text-ash">
                      {data.user.company && (
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="h-3.5 w-3.5" /> {data.user.company}
                        </span>
                      )}
                      {data.user.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" /> {data.user.location}
                        </span>
                      )}
                      {data.user.website && (
                        <a
                          href={data.user.website}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex max-w-[230px] items-center gap-1 truncate text-carbon hover:text-signal sm:max-w-none"
                        >
                          <Globe className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{data.user.website}</span>
                        </a>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" /> Joined {formatDate(data.user.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-px border border-concrete bg-concrete sm:min-w-[260px]">
                  <div className="bg-paper p-3 text-center">
                    <p className="label">Followers</p>
                    <p className="mt-1 font-mono text-lg font-bold">{formatCompact(data.user.followers)}</p>
                  </div>
                  <div className="bg-paper p-3 text-center">
                    <p className="label">Following</p>
                    <p className="mt-1 font-mono text-lg font-bold">{formatCompact(data.user.following)}</p>
                  </div>
                  <div className="bg-paper p-3 text-center">
                    <p className="label">Repos</p>
                    <p className="mt-1 font-mono text-lg font-bold">{data.summary.totalRepositories}</p>
                  </div>
                </div>
              </section>

              {/* Key Telemetry */}
              <StatGrid className="grid-cols-2 md:grid-cols-4">
                <StatCard label="Public Repos" value={data.summary.totalRepositories} icon={BookMarked} accent />
                <StatCard label="Total Stars" value={formatCompact(data.summary.totalStars)} icon={Star} />
                <StatCard label="Total Forks" value={formatCompact(data.summary.totalForks)} icon={GitFork} />
                <StatCard label="Top Language" value={data.summary.topLanguage} icon={Code2} />
              </StatGrid>

              {/* Contribution Heatmap */}
              {(data.contributions.length > 0 || heatmapYear !== 'recent') && (
                <Panel
                  eyebrow="Activity"
                  title="Contribution Heatmap"
                  actions={
                    <div
                      className="flex flex-wrap items-center border border-concrete bg-paper p-0.5"
                      role="group"
                      aria-label="Contribution year"
                    >
                      <button
                        type="button"
                        onClick={() => setHeatmapYear('recent')}
                        aria-pressed={heatmapYear === 'recent'}
                        className={`px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                          heatmapYear === 'recent' ? 'bg-carbon text-chalk' : 'text-ash hover:text-carbon'
                        }`}
                      >
                        Last 12M
                      </button>
                      {previousYears.map((yr) => (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => setHeatmapYear(yr)}
                          aria-pressed={heatmapYear === yr}
                          className={`px-2 py-0.5 font-mono text-[10px] transition-colors ${
                            heatmapYear === yr ? 'bg-signal text-chalk' : 'text-ash hover:text-carbon'
                          }`}
                        >
                          {yr}
                        </button>
                      ))}
                    </div>
                  }
                >
                  {heatmapYear !== 'recent' && yearQuery.isLoading ? (
                    <div className="py-10 text-center font-mono text-xs text-ash">
                      Loading {heatmapYear} contributions…
                    </div>
                  ) : (
                    <ContributionHeatmap
                      days={heatmapYear === 'recent' ? data.contributions : (yearQuery.data ?? [])}
                    />
                  )}
                </Panel>
              )}

              {/* Shareable Developer Card */}
              <Panel eyebrow="Export" title="Shareable Developer Card">
                <ShareableDevCard data={data} />
              </Panel>

              {/* Languages & Insights + Repositories */}
              <div className="grid items-start gap-6 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-5">
                  <Panel eyebrow="Stack" title="Language Distribution">
                    {data.languages.length > 0 ? (
                      <div className="space-y-4">
                        <LanguageDonut languages={data.languages} size={180} />
                        <div className="flex items-center justify-between border-t border-concrete/70 pt-3 font-mono text-2xs text-ash">
                          <span>{data.languages.length} primary languages detected</span>
                          <span className="text-carbon">
                            Top: {data.languages[0]?.name} ({data.languages[0]?.percentage.toFixed(1)}%)
                          </span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-ash">No language breakdown available for public repositories.</p>
                    )}
                  </Panel>

                  {data.repositories.length > 0 && (() => {
                    const originalCount = data.repositories.filter((r) => !r.isFork).length;
                    const forkCount = data.repositories.length - originalCount;
                    const originalPct = Math.round((originalCount / data.repositories.length) * 100);
                    const mostStarred = [...data.repositories].sort((a, b) => b.stars - a.stars)[0];
                    const avgStars = Math.round(data.summary.totalStars / Math.max(1, data.repositories.length));

                    return (
                      <Panel eyebrow="Breakdown" title="Repository Insights">
                        <div className="space-y-4">
                          <div>
                            <div className="mb-1.5 flex items-center justify-between font-mono text-2xs">
                              <span className="text-ash">Original vs Forked</span>
                              <span className="text-carbon">
                                {originalCount} original · {forkCount} forked
                              </span>
                            </div>
                            <div className="flex h-2 w-full overflow-hidden border border-concrete/70 bg-paper">
                              <div className="h-full bg-signal" style={{ width: `${originalPct}%` }} />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-px border border-concrete bg-concrete">
                            <div className="bg-paper p-3">
                              <p className="font-mono text-[10px] uppercase tracking-wider text-ash">Avg Stars / Repo</p>
                              <p className="mt-1 font-mono text-lg font-bold text-carbon">{formatCompact(avgStars)}</p>
                            </div>
                            <div className="bg-paper p-3">
                              <p className="font-mono text-[10px] uppercase tracking-wider text-ash">Original Rate</p>
                              <p className="mt-1 font-mono text-lg font-bold text-signal">{originalPct}%</p>
                            </div>
                          </div>

                          {mostStarred && (
                            <a
                              href={mostStarred.url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center justify-between border border-concrete bg-paper px-3.5 py-2.5 transition-colors hover:border-carbon"
                            >
                              <div className="min-w-0">
                                <p className="font-mono text-[10px] uppercase tracking-wider text-ash">
                                  Most Starred Repo
                                </p>
                                <p className="truncate font-display text-sm font-semibold text-carbon">
                                  {mostStarred.name}
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-1.5 font-mono text-xs font-semibold text-signal">
                                <Star className="h-3.5 w-3.5" />
                                {formatCompact(mostStarred.stars)}
                                <ArrowUpRight className="h-3.5 w-3.5 text-carbon" />
                              </div>
                            </a>
                          )}
                        </div>
                      </Panel>
                    );
                  })()}

                  {data.recentActivity.length > 0 && (
                    <Panel eyebrow="Timeline" title="Recent Public Activity" bodyClassName="p-0">
                      <ul className="divide-y divide-concrete/70">
                        {data.recentActivity.slice(0, 5).map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between gap-3 px-4 py-3"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <Badge variant={item.type === 'pull_request' ? 'signal' : 'neutral'}>
                                  {item.type.replace('_', ' ')}
                                </Badge>
                                <span className="font-mono text-2xs text-ash">{formatRelative(item.timestamp)}</span>
                              </div>
                              <p className="mt-1 truncate text-xs font-medium text-carbon">{item.title}</p>
                              <p className="truncate font-mono text-[11px] text-ash">{item.repository}</p>
                            </div>
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`Open ${item.title} on GitHub`}
                              className="shrink-0 text-ash hover:text-signal"
                            >
                              <ArrowUpRight className="h-4 w-4" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </Panel>
                  )}
                </div>

                <Panel
                  eyebrow="Codebases"
                  title={`Repositories (${data.repositories.length})`}
                  className="lg:col-span-7"
                  bodyClassName="p-0"
                  actions={
                    <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                      <SearchBar
                        value={repoSearch}
                        onChange={setRepoSearch}
                        placeholder="Filter repos…"
                        className="min-w-[140px] flex-1 sm:w-48 sm:flex-none"
                      />
                      <Select
                        aria-label="Sort repositories"
                        value={repoSort}
                        onChange={(event) => setRepoSort(event.target.value as RepoSort)}
                        options={[
                          { value: 'stars', label: 'Most starred' },
                          { value: 'updated', label: 'Recently updated' },
                          { value: 'forks', label: 'Most forked' },
                        ]}
                        className="w-full sm:w-36"
                      />
                    </div>
                  }
                >
                  {filteredRepos.length === 0 ? (
                    <p className="p-6 text-sm text-ash">No public repositories match your search.</p>
                  ) : (
                    <>
                      <ul className="divide-y divide-concrete/70">
                        {filteredRepos.slice(0, 5).map((repo) => (
                        <li key={repo.id}>
                          <a
                            href={repo.url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex flex-col justify-between gap-2 px-5 py-4 transition-colors hover:bg-paper/70 sm:flex-row sm:items-center"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="truncate font-display text-sm font-semibold">{repo.name}</span>
                                {repo.isFork && <Badge variant="muted">Fork</Badge>}
                              </div>
                              {repo.description && (
                                <p className="mt-1 line-clamp-1 text-xs text-ash">{repo.description}</p>
                              )}
                            </div>
                            <div className="flex shrink-0 flex-wrap items-center gap-3 font-mono text-2xs text-ash sm:gap-4">
                              <LanguageTag language={repo.language} />
                              <span className="inline-flex items-center gap-1">
                                <Star className="h-3 w-3" /> {formatCompact(repo.stars)}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <GitFork className="h-3 w-3" /> {repo.forks}
                              </span>
                              <ArrowUpRight className="h-3.5 w-3.5 text-carbon" />
                            </div>
                          </a>
                        </li>
                      ))}
                    </ul>
                      {filteredRepos.length > 5 && (
                        <div className="flex items-center justify-between border-t border-concrete/70 bg-paper/50 px-5 py-2.5 font-mono text-2xs text-ash">
                          <span>Showing top 5 of {filteredRepos.length}</span>
                          <a
                            href={`${GITHUB_URL}/${data.user.login}?tab=repositories`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-carbon transition-colors hover:text-signal"
                          >
                            View all on GitHub <ArrowUpRight className="h-3 w-3" />
                          </a>
                        </div>
                      )}
                    </>
                  )}
                </Panel>
              </div>
            </div>
          )}
        </QueryState>
      </main>

      <PublicFooter />
    </div>
  );
}

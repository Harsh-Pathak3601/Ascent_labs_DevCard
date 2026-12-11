import { useRef, useState } from 'react';
import { toPng, toSvg } from 'html-to-image';
import { Check, Copy, Download, Link2, MapPin } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import { ROUTES } from '@/config/constants';
import { useClipboard } from '@/hooks/useClipboard';
import { useToast } from '@/hooks/useToast';
import { cn } from '@/utils/cn';
import { downloadFile } from '@/utils/download';
import { formatCompact, formatPercent } from '@/utils/format';
import type { ProfileData } from '../types/profile';

type CardTheme = 'carbon' | 'chalk';
type CardLayout = 'industrial' | 'player' | 'compact' | 'editorial';

function clampRating(val: number): number {
  return Math.max(45, Math.min(99, Math.round(val)));
}

function logScale(value: number, maxRef: number): number {
  if (value <= 0) return 45;
  const ratio = Math.log10(value + 1) / Math.log10(maxRef + 1);
  return clampRating(48 + ratio * 51);
}

function languageCode(lang: string): string {
  const map: Record<string, string> = {
    TypeScript: 'TS',
    JavaScript: 'JS',
    Python: 'PY',
    Rust: 'RS',
    Go: 'GO',
    Java: 'JV',
    'C++': 'CPP',
    C: 'SYS',
    HTML: 'WEB',
    CSS: 'UI',
  };
  return map[lang] ?? (lang.slice(0, 3).toUpperCase() || 'DEV');
}

function computePlayerRatings(data: ProfileData) {
  const activeDays = data.contributions.filter((d) => d.count > 0).length;
  const cmt = logScale(data.summary.totalContributions, 3000);
  const str = logScale(data.summary.totalStars, 25000);
  const rep = logScale(data.summary.totalRepositories, 150);
  const frk = logScale(data.summary.totalForks, 5000);
  const flw = logScale(data.user.followers, 20000);
  const stk = clampRating(48 + (Math.min(365, activeDays) / 365) * 51);
  const ovr = clampRating((cmt * 1.3 + str * 1.2 + rep + frk * 0.8 + flw * 0.9 + stk * 1.2) / 6.4);

  return {
    ovr,
    pos: languageCode(data.summary.topLanguage),
    stats: [
      { code: 'CMT', rating: cmt, raw: formatCompact(data.summary.totalContributions) },
      { code: 'STR', rating: str, raw: formatCompact(data.summary.totalStars) },
      { code: 'REP', rating: rep, raw: String(data.summary.totalRepositories) },
      { code: 'FRK', rating: frk, raw: formatCompact(data.summary.totalForks) },
      { code: 'FLW', rating: flw, raw: formatCompact(data.user.followers) },
      { code: 'STK', rating: stk, raw: `${activeDays}d` },
    ],
  };
}

function getMiniPulseBars(data: ProfileData): number[] {
  if (data.contributions.length === 0) return [];
  const slice = data.contributions.slice(-140);
  const bucketSize = Math.max(1, Math.floor(slice.length / 20));
  const bars: number[] = [];
  for (let i = 0; i < 20; i += 1) {
    const chunk = slice.slice(i * bucketSize, (i + 1) * bucketSize);
    bars.push(chunk.reduce((sum, d) => sum + d.count, 0));
  }
  const max = Math.max(...bars, 1);
  return bars.map((v) => Math.max(12, Math.round((v / max) * 100)));
}

export function ShareableDevCard({ data }: { data: ProfileData }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<CardTheme>('carbon');
  const [layout, setLayout] = useState<CardLayout>('industrial');
  const [exporting, setExporting] = useState<'png' | 'svg' | null>(null);
  const { copied, copy } = useClipboard();
  const { copied: urlCopied, copy: copyUrl } = useClipboard();
  const toast = useToast();

  const handleExportPng = async () => {
    if (!cardRef.current) return;
    setExporting('png');
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: theme === 'carbon' ? '#20201E' : '#F8F7F2',
      });
      downloadFile(dataUrl, `devcard-${data.user.login}.png`);
      toast.success('Developer card exported', `Saved devcard-${data.user.login}.png`);
    } catch {
      toast.error('Export failed', 'Could not render the developer card PNG.');
    } finally {
      setExporting(null);
    }
  };

  const handleExportSvg = async () => {
    if (!cardRef.current) return;
    setExporting('svg');
    try {
      const dataUrl = await toSvg(cardRef.current, {
        cacheBust: true,
        backgroundColor: theme === 'carbon' ? '#20201E' : '#F8F7F2',
      });
      downloadFile(dataUrl, `devcard-${data.user.login}.svg`);
      toast.success('Developer card exported', `Saved devcard-${data.user.login}.svg`);
    } catch {
      toast.error('Export failed', 'Could not render the developer card SVG.');
    } finally {
      setExporting(null);
    }
  };

  const handleCopyPublicUrl = async () => {
    const publicUrl = `${window.location.origin}${ROUTES.publicProfile(data.user.login)}`;
    const ok = await copyUrl(publicUrl);
    if (ok) toast.info('Profile link copied', publicUrl);
  };

  const handleCopyMarkdown = async () => {
    const markdown = [
      `**${data.user.name}** (@${data.user.login}) — DevCard`,
      `Repositories: ${data.summary.totalRepositories} | Stars: ${formatCompact(data.summary.totalStars)} | Forks: ${formatCompact(data.summary.totalForks)} | Followers: ${formatCompact(data.user.followers)}`,
      `Top languages: ${data.languages.slice(0, 3).map((l) => `${l.name} (${formatPercent(l.percentage)})`).join(', ')}`,
    ].join('\n');
    const ok = await copy(markdown);
    if (ok) toast.info('Summary copied', 'Markdown summary copied to clipboard.');
  };

  const isDark = theme === 'carbon';
  const pulseBars = getMiniPulseBars(data);
  const player = computePlayerRatings(data);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Tabs
            label="Card theme"
            size="sm"
            value={theme}
            onChange={setTheme}
            items={[
              { value: 'carbon', label: 'Carbon' },
              { value: 'chalk', label: 'Chalk' },
            ]}
          />
          <Tabs
            label="Card layout"
            size="sm"
            value={layout}
            onChange={setLayout}
            items={[
              { value: 'industrial', label: 'Industrial' },
              { value: 'player', label: 'Player Card' },
              { value: 'compact', label: 'Compact' },
              { value: 'editorial', label: 'Editorial' },
            ]}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void handleCopyPublicUrl()}
            leftIcon={urlCopied ? <Check className="h-3.5 w-3.5 text-signal" /> : <Link2 className="h-3.5 w-3.5" />}
          >
            {urlCopied ? 'Link Copied' : 'Copy Profile URL'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void handleCopyMarkdown()}
            leftIcon={copied ? <Check className="h-3.5 w-3.5 text-signal" /> : <Copy className="h-3.5 w-3.5" />}
          >
            {copied ? 'Copied' : 'Copy Summary'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void handleExportSvg()}
            isLoading={exporting === 'svg'}
            leftIcon={<Download className="h-3.5 w-3.5" />}
          >
            SVG
          </Button>
          <Button
            variant="signal"
            size="sm"
            onClick={() => void handleExportPng()}
            isLoading={exporting === 'png'}
            leftIcon={<Download className="h-3.5 w-3.5" />}
          >
            Export PNG
          </Button>
        </div>
      </div>

      {/* Drafting Mat Preview Stage */}
      <div className="flex justify-center overflow-hidden border border-concrete/70 bg-paper/65 p-3 sm:p-8">
        {layout === 'player' ? (
          <div
            ref={cardRef}
            data-testid="shareable-devcard"
            data-layout={layout}
            className={cn(
              'relative w-full max-w-[350px] p-5 pb-8 sm:p-6 sm:pb-8',
              isDark ? 'text-chalk' : 'text-carbon',
            )}
          >
            {/* Full SVG Shield Frame (no clipped CSS borders) */}
            <svg
              aria-hidden
              viewBox="0 0 350 470"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <polygon
                points="18,2 332,2 348,18 348,415 175,468 2,415 2,18"
                fill={isDark ? '#20201E' : '#F8F7F2'}
                stroke={isDark ? '#E44835' : '#20201E'}
                strokeWidth="2.5"
              />
              <polygon
                points="23,9 327,9 341,23 341,409 175,459 9,409 9,23"
                fill="none"
                stroke={isDark ? '#F8F7F2' : '#B8B5AC'}
                strokeOpacity={isDark ? '0.16' : '0.65'}
                strokeWidth="1"
              />
            </svg>

            <div className="relative z-10">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col items-center border-r border-current/15 pr-4">
                  <span className="font-mono text-5xl font-bold leading-none tracking-tighter text-signal">
                    {player.ovr}
                  </span>
                  <span className="mt-1 font-mono text-sm font-bold tracking-widest">
                    {player.pos}
                  </span>
                  <span className="mt-2 h-0.5 w-7 bg-signal" />
                  <span className={cn('mt-2 font-mono text-[10px] uppercase', isDark ? 'text-concrete' : 'text-ash')}>
                    {data.summary.topLanguage}
                  </span>
                </div>

                <div className="flex flex-1 flex-col items-end">
                  <div className="border-2 border-signal p-1">
                    <Avatar name={data.user.name} src={data.user.avatarUrl} size="lg" />
                  </div>
                  <span
                    className={cn(
                      'mt-2 max-w-[140px] truncate font-mono text-[10px] uppercase tracking-wider',
                      isDark ? 'text-concrete' : 'text-ash',
                    )}
                  >
                    {data.user.location || 'GITHUB PRO'}
                  </span>
                </div>
              </div>

              <div className="mt-4 border-y border-current/20 py-2.5 text-center">
                <h3 className="truncate font-display text-xl font-bold uppercase tracking-tight">
                  {data.user.name}
                </h3>
                <p className={cn('font-mono text-xs', isDark ? 'text-concrete' : 'text-ash')}>
                  @{data.user.login}
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 border-b border-current/15 pb-4">
                {player.stats.map((stat) => (
                  <div key={stat.code} className="flex items-baseline justify-between font-mono">
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-bold tabular-nums text-signal">{stat.rating}</span>
                      <span className="text-xs font-semibold tracking-wider">{stat.code}</span>
                    </div>
                    <span className={cn('text-[10px] tabular-nums', isDark ? 'text-concrete' : 'text-ash')}>
                      {stat.raw}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.22em]">
                <span className="text-signal">DEVCARD</span>
                <span className={isDark ? 'text-concrete' : 'text-ash'}> · {new Date().getFullYear()}</span>
              </div>
            </div>
          </div>
        ) : layout === 'compact' ? (
          <div
            ref={cardRef}
            data-testid="shareable-devcard"
            data-layout={layout}
            className={cn(
              'relative w-full max-w-[480px] border p-5',
              isDark
                ? 'tex-grid-dark border-carbon bg-carbon text-chalk shadow-hard-signal'
                : 'tex-grid border-carbon bg-chalk text-carbon shadow-hard',
            )}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="border-2 border-signal p-0.5">
                  <Avatar name={data.user.name} src={data.user.avatarUrl} size="md" />
                </div>
                <div className="min-w-0">
                  <h3 className="truncate font-display text-lg font-bold">{data.user.name}</h3>
                  <p className={cn('truncate font-mono text-xs', isDark ? 'text-concrete' : 'text-ash')}>
                    @{data.user.login}
                  </p>
                </div>
              </div>
              <span className="shrink-0 bg-signal px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-chalk">
                {data.summary.topLanguage}
              </span>
            </div>

            <div
              className={cn(
                'mt-4 grid grid-cols-2 gap-px border sm:grid-cols-4',
                isDark ? 'border-chalk/15 bg-chalk/15' : 'border-concrete bg-concrete',
              )}
            >
              {[
                ['REPOS', String(data.summary.totalRepositories)],
                ['STARS', formatCompact(data.summary.totalStars)],
                ['FORKS', formatCompact(data.summary.totalForks)],
                ['FOLLOWERS', formatCompact(data.user.followers)],
              ].map(([label, value]) => (
                <div key={label} className={cn('px-2.5 py-2.5 text-center', isDark ? 'bg-carbon' : 'bg-chalk')}>
                  <p className="font-mono text-sm font-bold tabular-nums">{value}</p>
                  <p className={cn('mt-0.5 font-mono text-[9px] tracking-wider', isDark ? 'text-concrete' : 'text-ash')}>
                    {label}
                  </p>
                </div>
              ))}
            </div>

            {data.languages.length > 0 && (
              <div className={cn('mt-4 flex h-2 w-full overflow-hidden', isDark ? 'bg-chalk/10' : 'bg-paper')}>
                {data.languages.map((language) => (
                  <span
                    key={language.name}
                    style={{ width: `${language.percentage}%`, backgroundColor: language.color }}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Industrial & Editorial Specimen Cards (proportioned 680px landscape) */
          <div
            ref={cardRef}
            data-testid="shareable-devcard"
            data-layout={layout}
            className={cn(
              'relative w-full max-w-[680px] border',
              isDark
                ? 'tex-grid-dark border-carbon bg-carbon text-chalk shadow-hard-signal'
                : 'tex-grid border-carbon bg-chalk text-carbon shadow-hard',
            )}
          >
            {/* Top Signal Red Specimen Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-current/15 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] sm:px-6">
              <span className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 bg-signal" />
                <span>GITHUB · @{data.user.login}</span>
              </span>
              <span className="text-signal">DEVCARD · {new Date().getFullYear()}</span>
            </div>

            <div className="grid gap-5 p-4 sm:grid-cols-12 sm:gap-6 sm:p-6">
              {/* Left Identity Column */}
              <div className="flex flex-col justify-between gap-4 sm:col-span-5 sm:border-r sm:border-current/15 sm:pr-5">
                <div>
                  <div className="inline-block border-2 border-signal p-1">
                    <Avatar name={data.user.name} src={data.user.avatarUrl} size="lg" />
                  </div>
                  <h3
                    className={cn(
                      'mt-3.5 font-display font-bold leading-tight',
                      layout === 'editorial' ? 'text-3xl tracking-tight' : 'text-2xl',
                    )}
                  >
                    {data.user.name}
                  </h3>
                  <p className={cn('mt-0.5 font-mono text-xs', isDark ? 'text-concrete' : 'text-ash')}>
                    @{data.user.login}
                  </p>
                  {data.user.location && (
                    <p
                      className={cn(
                        'mt-2 flex items-center gap-1.5 font-mono text-[11px]',
                        isDark ? 'text-concrete' : 'text-ash',
                      )}
                    >
                      <MapPin className="h-3 w-3 text-signal" />
                      {data.user.location}
                    </p>
                  )}
                  {data.user.bio && (
                    <p
                      className={cn(
                        'mt-3 line-clamp-3 border-l-2 border-signal pl-2.5 text-xs leading-relaxed',
                        isDark ? 'text-concrete' : 'text-ash',
                      )}
                    >
                      {data.user.bio}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-current/15 pt-3 font-mono text-[10px]">
                  <span className={isDark ? 'text-concrete' : 'text-ash'}>PRIMARY STACK</span>
                  <span className="bg-signal px-2 py-0.5 font-semibold uppercase text-chalk">
                    {data.summary.topLanguage}
                  </span>
                </div>
              </div>

              {/* Right Telemetry Column */}
              <div className="flex flex-col justify-between gap-5 sm:col-span-7">
                <div
                  className={cn(
                    'grid grid-cols-2 gap-px border',
                    isDark ? 'border-chalk/15 bg-chalk/15' : 'border-concrete bg-concrete',
                  )}
                >
                  {[
                    ['Public Repos', String(data.summary.totalRepositories)],
                    ['Total Stars', formatCompact(data.summary.totalStars)],
                    ['Total Forks', formatCompact(data.summary.totalForks)],
                    ['Followers', formatCompact(data.user.followers)],
                  ].map(([label, value]) => (
                    <div key={label} className={cn('p-3.5', isDark ? 'bg-carbon' : 'bg-chalk')}>
                      <p
                        className={cn(
                          'font-mono text-[10px] uppercase tracking-wider',
                          isDark ? 'text-concrete' : 'text-ash',
                        )}
                      >
                        {label}
                      </p>
                      <p
                        className={cn(
                          'mt-1 font-mono font-bold tabular-nums',
                          layout === 'editorial' ? 'text-2xl' : 'text-xl',
                        )}
                      >
                        {value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Mini 20-Week Activity Pulse */}
                {pulseBars.length > 0 && (
                  <div className={cn('border p-3', isDark ? 'border-chalk/15 bg-chalk/[0.03]' : 'border-concrete/70 bg-paper/50')}>
                    <div className="mb-2 flex items-center justify-between font-mono text-[10px]">
                      <span className={isDark ? 'text-concrete' : 'text-ash'}>RECENT CADENCE</span>
                      <span className="font-semibold text-signal">
                        {formatCompact(data.summary.totalContributions)} contributions
                      </span>
                    </div>
                    <div className="flex h-8 items-end gap-1">
                      {pulseBars.map((height, idx) => (
                        <span
                          key={idx}
                          className={cn('flex-1', height >= 60 ? 'bg-signal' : isDark ? 'bg-chalk/35' : 'bg-carbon/60')}
                          style={{ height: `${height}%` }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Language Breakdown */}
                {data.languages.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span className={isDark ? 'text-concrete' : 'text-ash'}>LANGUAGES</span>
                      <span>
                        {data.languages
                          .slice(0, 3)
                          .map((l) => `${l.name} ${Math.round(l.percentage)}%`)
                          .join(' · ')}
                      </span>
                    </div>
                    <div className={cn('flex h-2 w-full overflow-hidden', isDark ? 'bg-chalk/10' : 'bg-paper')}>
                      {data.languages.map((language) => (
                        <span
                          key={language.name}
                          style={{ width: `${language.percentage}%`, backgroundColor: language.color }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

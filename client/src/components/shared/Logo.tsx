import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';

export interface LogoProps {
  to?: string;
  tone?: 'dark' | 'light';
  className?: string;
  compact?: boolean;
}

/** DevCard wordmark: a 2×2 contribution cell mark + Space Grotesk logotype. */
export function Logo({ to = '/', tone = 'dark', className, compact = false }: LogoProps) {
  return (
    <Link to={to} className={cn('inline-flex items-center gap-2.5', className)} aria-label="DevCard home">
      <span className="grid h-7 w-7 grid-cols-2 gap-[3px] p-[3px] bg-carbon" aria-hidden>
        <span className="bg-signal" />
        <span className="bg-chalk/30" />
        <span className="bg-chalk/60" />
        <span className="bg-signal/60" />
      </span>
      {!compact && (
        <span
          className={cn(
            'font-display text-lg font-bold tracking-tight',
            tone === 'dark' ? 'text-carbon' : 'text-chalk',
          )}
        >
          DevCard
        </span>
      )}
    </Link>
  );
}

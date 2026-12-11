import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatNumber } from '@/utils/format';

export interface StatCardProps {
  label: string;
  value: number | string;
  icon?: LucideIcon;
  /** Secondary line, e.g. "+12 this month". */
  hint?: string;
  accent?: boolean;
  className?: string;
}

export function StatCard({ label, value, icon: Icon, hint, accent = false, className }: StatCardProps) {
  return (
    <div
      className={cn(
        'group relative flex min-w-0 flex-col justify-between gap-4 p-5 transition-colors',
        accent ? 'bg-carbon text-chalk' : 'bg-chalk text-carbon hover:bg-paper',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={cn('label truncate', accent && 'text-concrete')}>{label}</span>
        {Icon && <Icon className={cn('h-4 w-4 shrink-0', accent ? 'text-signal' : 'text-ash group-hover:text-signal')} aria-hidden />}
      </div>
      <div>
        <p className="font-mono text-2xl font-bold tabular-nums tracking-tight md:text-3xl">
          {typeof value === 'number' ? formatNumber(value) : value}
        </p>
        {hint && <p className={cn('mt-1 font-mono text-2xs', accent ? 'text-concrete' : 'text-ash')}>{hint}</p>}
      </div>
      {accent && <span className="absolute left-0 top-0 h-full w-1 bg-signal" aria-hidden />}
    </div>
  );
}

/** Hairline grid wrapper so adjacent stat cards share 1px borders. */
export function StatGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('grid gap-px border border-concrete bg-concrete', className)}>{children}</div>
  );
}

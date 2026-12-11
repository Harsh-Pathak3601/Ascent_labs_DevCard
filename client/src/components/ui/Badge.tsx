import type { HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export type BadgeVariant = 'neutral' | 'signal' | 'carbon' | 'outline' | 'muted';

const VARIANTS: Record<BadgeVariant, string> = {
  neutral: 'bg-paper text-carbon border-concrete',
  signal: 'bg-signal text-chalk border-signal',
  carbon: 'bg-carbon text-chalk border-carbon',
  outline: 'bg-transparent text-carbon border-carbon',
  muted: 'bg-transparent text-ash border-concrete',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
}

export function Badge({ variant = 'neutral', dot = false, className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap border px-1.5 py-0.5 font-mono text-2xs uppercase tracking-wider',
        VARIANTS[variant],
        className,
      )}
      {...props}
    >
      {dot && <span className="h-1.5 w-1.5 bg-current" aria-hidden />}
      {children}
    </span>
  );
}

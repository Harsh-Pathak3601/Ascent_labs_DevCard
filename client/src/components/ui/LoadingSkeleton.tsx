import { cn } from '@/utils/cn';

export interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return <div className={cn('animate-shimmer bg-concrete/40', className)} aria-hidden />;
}

export interface LoadingSkeletonProps {
  variant?: 'table' | 'cards' | 'chart' | 'stats' | 'list';
  rows?: number;
  className?: string;
  label?: string;
}

/** Layout-aware loading placeholder so content does not jump when data arrives. */
export function LoadingSkeleton({ variant = 'list', rows = 5, className, label = 'Loading' }: LoadingSkeletonProps) {
  return (
    <div role="status" aria-live="polite" aria-label={label} className={cn('w-full', className)}>
      {variant === 'stats' && (
        <div className="grid grid-cols-2 gap-px border border-concrete bg-concrete md:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: rows }, (_, index) => (
            <div key={index} className="space-y-3 bg-chalk p-5">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-8 w-24" />
            </div>
          ))}
        </div>
      )}
      {variant === 'chart' && <Skeleton className="h-64 w-full" />}
      {variant === 'cards' && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: rows }, (_, index) => (
            <div key={index} className="panel space-y-3 p-5">
              <Skeleton className="h-10 w-10" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-2 w-full" />
            </div>
          ))}
        </div>
      )}
      {(variant === 'table' || variant === 'list') && (
        <div className="divide-y divide-concrete border border-concrete bg-chalk">
          {Array.from({ length: rows }, (_, index) => (
            <div key={index} className="flex items-center gap-4 px-4 py-4">
              <Skeleton className="h-8 w-8 shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-1/3" />
                <Skeleton className="h-3 w-2/3" />
              </div>
              {variant === 'table' && <Skeleton className="hidden h-3 w-16 md:block" />}
            </div>
          ))}
        </div>
      )}
      <span className="sr-only">{label}…</span>
    </div>
  );
}

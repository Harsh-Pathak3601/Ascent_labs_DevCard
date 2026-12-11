import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';
import { getPageRange } from '@/utils/pagination';
import { formatNumber } from '@/utils/format';

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
  pageSize?: number;
  className?: string;
}

export function Pagination({ page, totalPages, onPageChange, totalItems, pageSize, className }: PaginationProps) {
  if (totalPages <= 1 && totalItems === undefined) return null;
  const tokens = getPageRange(page, totalPages);
  const from = totalItems && pageSize ? (page - 1) * pageSize + 1 : 0;
  const to = totalItems && pageSize ? Math.min(page * pageSize, totalItems) : 0;

  const cell = 'flex h-8 min-w-8 items-center justify-center border border-concrete px-2 font-mono text-xs transition-colors';

  return (
    <nav
      aria-label="Pagination"
      className={cn('flex flex-col items-center justify-between gap-3 sm:flex-row', className)}
    >
      {totalItems !== undefined && (
        <p className="font-mono text-xs text-ash">
          {totalItems === 0
            ? 'No results'
            : `${formatNumber(from)}–${formatNumber(to)} of ${formatNumber(totalItems)}`}
        </p>
      )}
      {totalPages > 1 && (
        <ul className="flex items-center gap-1">
          <li>
            <button
              type="button"
              className={cn(cell, 'hover:border-carbon disabled:opacity-40 disabled:hover:border-concrete')}
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </li>
          {tokens.map((token, index) =>
            token === 'ellipsis' ? (
              <li key={`ellipsis-${index}`} className="px-1 font-mono text-xs text-ash" aria-hidden>
                …
              </li>
            ) : (
              <li key={token}>
                <button
                  type="button"
                  onClick={() => onPageChange(token)}
                  aria-current={token === page ? 'page' : undefined}
                  aria-label={`Page ${token}`}
                  className={cn(
                    cell,
                    token === page ? 'border-carbon bg-carbon text-chalk' : 'bg-chalk hover:border-carbon',
                  )}
                >
                  {token}
                </button>
              </li>
            ),
          )}
          <li>
            <button
              type="button"
              className={cn(cell, 'hover:border-carbon disabled:opacity-40 disabled:hover:border-concrete')}
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </li>
        </ul>
      )}
    </nav>
  );
}

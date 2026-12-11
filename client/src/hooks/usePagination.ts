import { useCallback, useMemo, useState } from 'react';
import { clamp } from '@/utils/pagination';

export interface UsePaginationOptions {
  totalItems: number;
  pageSize?: number;
  initialPage?: number;
}

export interface UsePaginationResult {
  page: number;
  pageSize: number;
  totalPages: number;
  canPrevious: boolean;
  canNext: boolean;
  setPage: (page: number) => void;
  next: () => void;
  previous: () => void;
  reset: () => void;
  /** Slice an in-memory array to the current page. */
  paginate: <T>(items: readonly T[]) => T[];
}

/** Client-side pagination state. The current page is always clamped to the valid range. */
export function usePagination({ totalItems, pageSize = 10, initialPage = 1 }: UsePaginationOptions): UsePaginationResult {
  const [requestedPage, setRequestedPage] = useState(initialPage);
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  // Derived during render instead of syncing with an effect.
  const page = clamp(requestedPage, 1, totalPages);

  const setPage = useCallback((next: number) => setRequestedPage(Math.max(1, next)), []);
  const next = useCallback(() => setRequestedPage((current) => current + 1), []);
  const previous = useCallback(() => setRequestedPage((current) => Math.max(1, current - 1)), []);
  const reset = useCallback(() => setRequestedPage(1), []);

  const paginate = useCallback(
    <T,>(items: readonly T[]) => items.slice((page - 1) * pageSize, page * pageSize),
    [page, pageSize],
  );

  return useMemo(
    () => ({
      page,
      pageSize,
      totalPages,
      canPrevious: page > 1,
      canNext: page < totalPages,
      setPage,
      next: () => (page < totalPages ? next() : undefined),
      previous,
      reset,
      paginate,
    }),
    [page, pageSize, totalPages, setPage, next, previous, reset, paginate],
  );
}

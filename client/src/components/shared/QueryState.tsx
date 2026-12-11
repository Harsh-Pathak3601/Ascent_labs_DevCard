import type { ReactNode } from 'react';
import type { UseQueryResult } from '@tanstack/react-query';
import { LoadingSkeleton, type LoadingSkeletonProps } from '@/components/ui/LoadingSkeleton';
import { ErrorState } from './ErrorState';

export interface QueryStateProps<T> {
  query: Pick<UseQueryResult<T>, 'data' | 'error' | 'isPending' | 'isError' | 'refetch' | 'isRefetching'>;
  children: (data: T) => ReactNode;
  skeleton?: LoadingSkeletonProps;
  errorTitle?: string;
  /** Return true when the loaded data should render the empty state. */
  isEmpty?: (data: T) => boolean;
  empty?: ReactNode;
}

/**
 * Renders the loading / error / empty / success branches of a query so
 * that pages never repeat the same conditional JSX.
 */
export function QueryState<T>({ query, children, skeleton, errorTitle, isEmpty, empty }: QueryStateProps<T>) {
  if (query.isPending) return <LoadingSkeleton {...skeleton} />;
  if (query.isError || query.data === undefined) {
    return (
      <ErrorState
        title={errorTitle}
        error={query.error}
        onRetry={() => void query.refetch()}
        isRetrying={query.isRefetching}
      />
    );
  }
  if (isEmpty?.(query.data) && empty) return <>{empty}</>;
  return <>{children(query.data)}</>;
}

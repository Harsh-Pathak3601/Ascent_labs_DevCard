import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';
import { getErrorMessage } from '@/services/apiError';

export interface ErrorStateProps {
  title?: string;
  error?: unknown;
  onRetry?: () => void;
  isRetrying?: boolean;
  className?: string;
}

export function ErrorState({
  title = 'Could not load this data',
  error,
  onRetry,
  isRetrying,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-start gap-4 border border-signal bg-chalk p-6 sm:flex-row sm:items-center',
        className,
      )}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-signal text-chalk">
        <AlertTriangle className="h-5 w-5" aria-hidden />
      </span>
      <div className="flex-1">
        <h3 className="font-semibold">{title}</h3>
        <p className="mt-0.5 font-mono text-xs text-ash">
          {error ? getErrorMessage(error) : 'An unexpected error occurred.'}
        </p>
      </div>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          isLoading={isRetrying}
          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
        >
          Retry
        </Button>
      )}
    </div>
  );
}

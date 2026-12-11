import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  description?: string;
  error?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, error, className, id, ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={inputId} className="group flex cursor-pointer items-start gap-2.5">
        <span className="relative mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              'peer h-4 w-4 cursor-pointer appearance-none border bg-chalk transition-colors checked:border-carbon checked:bg-carbon',
              error ? 'border-signal' : 'border-ash group-hover:border-carbon',
            )}
            {...props}
          />
          <Check
            className="pointer-events-none absolute h-3 w-3 text-chalk opacity-0 peer-checked:opacity-100"
            strokeWidth={3}
            aria-hidden
          />
        </span>
        <span className="flex flex-col">
          <span className="text-sm text-carbon">{label}</span>
          {description && <span className="text-xs text-ash">{description}</span>}
        </span>
      </label>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-signal">
          {error}
        </p>
      )}
    </div>
  );
});

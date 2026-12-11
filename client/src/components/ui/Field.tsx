import { useId, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface FieldProps {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  /** Rendered next to the label (e.g. a "Forgot password" link). */
  labelAction?: ReactNode;
  children: (ids: { inputId: string; describedBy: string | undefined; invalid: boolean }) => ReactNode;
}

/** Label + control + hint/error wrapper shared by every form control. */
export function Field({ label, hint, error, required, className, labelAction, children }: FieldProps) {
  const inputId = useId();
  const messageId = `${inputId}-message`;
  const message = error ?? hint;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {(label || labelAction) && (
        <div className="flex items-center justify-between gap-2">
          {label && (
            <label htmlFor={inputId} className="label text-carbon">
              {label}
              {required && <span className="ml-0.5 text-signal">*</span>}
            </label>
          )}
          {labelAction}
        </div>
      )}
      {children({ inputId, describedBy: message ? messageId : undefined, invalid: Boolean(error) })}
      {message && (
        <p
          id={messageId}
          role={error ? 'alert' : undefined}
          className={cn('text-xs', error ? 'text-signal' : 'text-ash')}
        >
          {message}
        </p>
      )}
    </div>
  );
}

import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { Field } from './Field';
import { controlStyles } from './controlStyles';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
  labelAction?: ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, leftIcon, rightSlot, labelAction, containerClassName, className, required, ...props },
  ref,
) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={required}
      labelAction={labelAction}
      className={containerClassName}
    >
      {({ inputId, describedBy, invalid }) => (
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3 text-ash" aria-hidden>
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={props.id ?? inputId}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            aria-required={required || undefined}
            className={controlStyles(invalid, cn(leftIcon && 'pl-9', rightSlot && 'pr-11', className))}
            {...props}
          />
          {rightSlot && <span className="absolute right-1">{rightSlot}</span>}
        </div>
      )}
    </Field>
  );
});

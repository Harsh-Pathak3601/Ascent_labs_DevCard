import { forwardRef, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { Option } from '@/types/common';
import { Field } from './Field';
import { controlStyles } from './controlStyles';

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  options: ReadonlyArray<Option>;
  label?: string;
  hint?: string;
  error?: string;
  placeholder?: string;
  containerClassName?: string;
}

/** Native select (accessible and mobile friendly) with design-system styling. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { options, label, hint, error, placeholder, containerClassName, className, required, ...props },
  ref,
) {
  return (
    <Field label={label} hint={hint} error={error} required={required} className={containerClassName}>
      {({ inputId, describedBy, invalid }) => (
        <div className="relative">
          <select
            ref={ref}
            id={props.id ?? inputId}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={controlStyles(invalid, cn('cursor-pointer appearance-none pr-9', className))}
            {...props}
          >
            {placeholder && <option value="">{placeholder}</option>}
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ash"
            aria-hidden
          />
        </div>
      )}
    </Field>
  );
});

import { useId } from 'react';
import { cn } from '@/utils/cn';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}

/** Binary toggle used throughout settings. */
export function Switch({ checked, onChange, label, description, disabled, className }: SwitchProps) {
  const id = useId();
  return (
    <div className={cn('flex items-start justify-between gap-6', className)}>
      <div className="flex flex-col">
        <label htmlFor={id} className="cursor-pointer text-sm font-medium text-carbon">
          {label}
        </label>
        {description && <span className="text-xs text-ash">{description}</span>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-6 w-11 shrink-0 border transition-colors disabled:opacity-50',
          checked ? 'border-carbon bg-carbon' : 'border-concrete bg-paper',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-[18px] w-[18px] transition-all duration-150',
            checked ? 'left-[22px] bg-signal' : 'left-0.5 bg-ash',
          )}
        />
      </button>
    </div>
  );
}

import { forwardRef, type InputHTMLAttributes } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface SearchBarProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'type'> {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  shortcut?: string;
}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(function SearchBar(
  { value, onChange, label = 'Search', placeholder = 'Search…', shortcut, className, ...props },
  ref,
) {
  return (
    <div className={cn('relative flex items-center', className)}>
      <Search className="pointer-events-none absolute left-3 h-4 w-4 text-ash" aria-hidden />
      <input
        ref={ref}
        type="search"
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-10 w-full border border-concrete bg-chalk pl-9 pr-16 text-sm text-carbon placeholder:text-ash/80 hover:border-ash focus:border-carbon focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        {...props}
      />
      <div className="absolute right-2 flex items-center gap-1">
        {value ? (
          <button
            type="button"
            onClick={() => onChange('')}
            className="flex h-6 w-6 items-center justify-center text-ash hover:text-signal"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          shortcut && (
            <kbd className="hidden border border-concrete px-1.5 font-mono text-2xs text-ash sm:inline">{shortcut}</kbd>
          )
        )}
      </div>
    </div>
  );
});

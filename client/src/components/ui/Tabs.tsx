import { useRef, type KeyboardEvent } from 'react';
import { cn } from '@/utils/cn';

export interface TabItem<T extends string> {
  value: T;
  label: string;
  count?: number;
}

export interface TabsProps<T extends string> {
  items: ReadonlyArray<TabItem<T>>;
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
  size?: 'sm' | 'md';
}

/** Segmented tab list with roving keyboard focus (arrow keys). */
export function Tabs<T extends string>({ items, value, onChange, label, className, size = 'md' }: TabsProps<T>) {
  const listRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const offset = event.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (index + offset + items.length) % items.length;
    const next = items[nextIndex];
    if (!next) return;
    onChange(next.value);
    listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIndex]?.focus();
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={label}
      className={cn('inline-flex max-w-full overflow-x-auto border border-carbon bg-chalk scrollbar-thin', className)}
    >
      {items.map((item, index) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              'flex shrink-0 items-center gap-2 border-r border-carbon font-mono uppercase tracking-wider transition-colors last:border-r-0',
              size === 'sm' ? 'px-2.5 py-1.5 text-2xs' : 'px-3.5 py-2 text-xs',
              selected ? 'bg-carbon text-chalk' : 'text-carbon hover:bg-paper',
            )}
          >
            {item.label}
            {item.count !== undefined && (
              <span className={cn('tabular-nums', selected ? 'text-signal' : 'text-ash')}>{item.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

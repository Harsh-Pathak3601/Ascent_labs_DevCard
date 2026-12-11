import { useCallback, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/utils/cn';
import { useClickOutside } from '@/hooks/useClickOutside';

export interface DropdownItem {
  id: string;
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
  tone?: 'default' | 'danger';
}

export interface DropdownProps {
  /** Render the trigger; receives open state and toggle props. */
  trigger: (props: { open: boolean; toggle: () => void; 'aria-expanded': boolean; 'aria-haspopup': 'menu' }) => ReactNode;
  items?: DropdownItem[];
  /** Custom panel content (used instead of items). */
  children?: ReactNode | ((close: () => void) => ReactNode);
  align?: 'left' | 'right';
  className?: string;
  panelClassName?: string;
  label?: string;
}

export function Dropdown({
  trigger,
  items,
  children,
  align = 'right',
  className,
  panelClassName,
  label = 'Menu',
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => setOpen((value) => !value), []);
  useClickOutside(containerRef, close, open);

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      {trigger({ open, toggle, 'aria-expanded': open, 'aria-haspopup': 'menu' })}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className={cn(
              'absolute top-full z-40 mt-2 min-w-[12rem] border border-carbon bg-chalk shadow-hard',
              align === 'right' ? 'right-0' : 'left-0',
              panelClassName,
            )}
          >
            {items ? (
              <ul role="menu" aria-label={label} className="py-1">
                {items.map((item) => (
                  <li key={item.id} role="none">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        item.onSelect();
                        close();
                      }}
                      className={cn(
                        'flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm transition-colors hover:bg-paper',
                        item.tone === 'danger' ? 'text-signal' : 'text-carbon',
                      )}
                    >
                      {item.icon}
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : typeof children === 'function' ? (
              children(close)
            ) : (
              children
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

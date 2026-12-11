import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface PanelProps {
  title?: string;
  eyebrow?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  as?: 'section' | 'div' | 'article';
}

/** Bordered chalk surface with an editorial header row. */
export function Panel({ title, eyebrow, actions, children, className, bodyClassName, as: Tag = 'section' }: PanelProps) {
  return (
    <Tag className={cn('panel flex min-w-0 flex-col', className)}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-concrete px-5 py-3.5">
          <div className="min-w-0">
            {eyebrow && <p className="label">{eyebrow}</p>}
            {title && <h2 className="truncate text-base font-semibold">{title}</h2>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cn('flex-1 p-5', bodyClassName)}>{children}</div>
    </Tag>
  );
}

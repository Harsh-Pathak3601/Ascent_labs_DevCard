import type { ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { SortDirection } from '@/types/common';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Enables a sort toggle on this column header. */
  sortable?: boolean;
  align?: 'left' | 'right';
  className?: string;
  /** Hide the column below this breakpoint to keep mobile tables readable. */
  hideBelow?: 'sm' | 'md' | 'lg';
}

export interface DataTableSort {
  key: string;
  direction: SortDirection;
}

export interface DataTableProps<T> {
  columns: ReadonlyArray<DataTableColumn<T>>;
  rows: readonly T[];
  getRowKey: (row: T) => string;
  caption: string;
  sort?: DataTableSort;
  onSortChange?: (sort: DataTableSort) => void;
  onRowClick?: (row: T) => void;
  isFetching?: boolean;
  className?: string;
}

const HIDE_CLASSES = { sm: 'hidden sm:table-cell', md: 'hidden md:table-cell', lg: 'hidden lg:table-cell' } as const;

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  caption,
  sort,
  onSortChange,
  onRowClick,
  isFetching = false,
  className,
}: DataTableProps<T>) {
  const toggleSort = (key: string) => {
    if (!onSortChange) return;
    const direction: SortDirection = sort?.key === key && sort.direction === 'desc' ? 'asc' : 'desc';
    onSortChange({ key, direction });
  };

  return (
    <div className={cn('overflow-x-auto border border-concrete bg-chalk scrollbar-thin', className)}>
      <table className={cn('w-full border-collapse text-sm transition-opacity', isFetching && 'opacity-60')}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-carbon bg-paper">
            {columns.map((column) => {
              const active = sort?.key === column.key;
              const ariaSort = active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined;
              const SortIcon = !active ? ArrowUpDown : sort.direction === 'asc' ? ArrowUp : ArrowDown;
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={ariaSort}
                  className={cn(
                    'label whitespace-nowrap px-4 py-3 font-medium text-carbon',
                    column.align === 'right' ? 'text-right' : 'text-left',
                    column.hideBelow && HIDE_CLASSES[column.hideBelow],
                    column.className,
                  )}
                >
                  {column.sortable && onSortChange ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(column.key)}
                      className={cn(
                        'inline-flex items-center gap-1 uppercase hover:text-signal',
                        active && 'text-signal',
                      )}
                    >
                      {column.header}
                      <SortIcon className="h-3 w-3" aria-hidden />
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={getRowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(
                'border-b border-concrete/70 last:border-b-0 transition-colors hover:bg-paper/70',
                onRowClick && 'cursor-pointer',
              )}
            >
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={cn(
                    'dc-cell px-4 align-middle',
                    column.align === 'right' ? 'text-right' : 'text-left',
                    column.hideBelow && HIDE_CLASSES[column.hideBelow],
                    column.className,
                  )}
                >
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

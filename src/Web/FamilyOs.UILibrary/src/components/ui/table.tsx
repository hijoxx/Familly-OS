import { forwardRef, useMemo, useState, type ForwardedRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

const SortAscIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 15l-6-6-6 6" />
  </svg>
);
const SortDescIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M6 9l6 6 6-6" />
  </svg>
);
const SortIdleIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    opacity="0.3"
  >
    <path d="M8 9l4-4 4 4M8 15l4 4 4-4" />
  </svg>
);

function renderSortIcon(active: boolean, direction: 'asc' | 'desc' | null): ReactNode {
  if (!active) return <SortIdleIcon />;
  if (direction === 'asc') return <SortAscIcon />;
  return <SortDescIcon />;
}

export interface TableColumn<T = Record<string, unknown>> {
  key: string;
  header: string;
  width?: string | number;
  sortable?: boolean;
  render?: (value: unknown, row: T, index: number) => ReactNode;
  align?: 'left' | 'center' | 'right';
}

export interface TableRow {
  id: string | number;
  [key: string]: unknown;
}

export interface TableProps<T extends TableRow = TableRow>
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  columns: TableColumn<T>[];
  data: T[];
  selectable?: boolean;
  selectedRows?: (string | number)[];
  onSelectionChange?: (selectedIds: (string | number)[]) => void;
  onRowClick?: (row: T) => void;
  sortable?: boolean;
  defaultSortKey?: string;
  defaultSortDirection?: 'asc' | 'desc';
  onSort?: (key: string, direction: 'asc' | 'desc') => void;
  loading?: boolean;
  emptyMessage?: string;
  stickyHeader?: boolean;
  striped?: boolean;
  bordered?: boolean;
  compact?: boolean;
}

const alignClasses: Record<NonNullable<TableColumn['align']>, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

function TableInner<T extends TableRow = TableRow>(
  {
    columns,
    data,
    selectable = false,
    selectedRows = [],
    onSelectionChange,
    onRowClick,
    sortable = false,
    defaultSortKey,
    defaultSortDirection = 'asc',
    onSort,
    loading = false,
    emptyMessage = 'No data available',
    stickyHeader = false,
    striped = false,
    bordered = false,
    compact = false,
    className,
    ...props
  }: TableProps<T>,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const [sortKey, setSortKey] = useState<string | undefined>(defaultSortKey);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>(defaultSortDirection);

  const allSelected = data.length > 0 && selectedRows.length === data.length;
  const someSelected = selectedRows.length > 0 && selectedRows.length < data.length;

  const handleSelectAll = () => {
    if (!onSelectionChange) return;
    if (allSelected) onSelectionChange([]);
    else onSelectionChange(data.map((row) => row.id));
  };

  const handleSelectRow = (id: string | number) => {
    if (!onSelectionChange) return;
    if (selectedRows.includes(id))
      onSelectionChange(selectedRows.filter((rowId) => rowId !== id));
    else onSelectionChange([...selectedRows, id]);
  };

  const handleSort = (key: string) => {
    const newDirection = sortKey === key && sortDirection === 'asc' ? 'desc' : 'asc';
    setSortKey(key);
    setSortDirection(newDirection);
    onSort?.(key, newDirection);
  };

  const sortedData = useMemo(() => {
    if (!sortKey || onSort) return data;
    return [...data].sort((a, b) => {
      const aValue = a[sortKey];
      const bValue = b[sortKey];
      if (aValue === bValue) return 0;
      if (aValue == null) return 1;
      if (bValue == null) return -1;
      const comparison = aValue < bValue ? -1 : 1;
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [data, sortKey, sortDirection, onSort]);

  const cellPadding = compact ? 'px-2 py-1.5' : 'px-3 py-2.5';

  return (
    <div ref={ref} className={cn('w-full overflow-x-auto', className)} {...props}>
      <table
        className={cn(
          'w-full border-collapse text-sm',
          bordered && 'border border-border',
        )}
      >
        <thead
          className={cn(
            'border-b border-border bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground',
            stickyHeader && 'sticky top-0 z-10',
          )}
        >
          <tr>
            {selectable && (
              <th className={cn(cellPadding, 'w-10')}>
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someSelected;
                  }}
                  onChange={handleSelectAll}
                  aria-label="Select all rows"
                />
              </th>
            )}
            {columns.map((column) => {
              const isSortable = sortable || column.sortable;
              const isActive = sortKey === column.key;
              let ariaSort: 'ascending' | 'descending' | 'none' | undefined;
              if (isSortable) {
                if (isActive) ariaSort = sortDirection === 'asc' ? 'ascending' : 'descending';
                else ariaSort = 'none';
              }
              return (
                <th
                  key={column.key}
                  className={cn(cellPadding, 'font-semibold', column.align && alignClasses[column.align])}
                  style={{ width: column.width }}
                  aria-sort={ariaSort}
                  scope="col"
                >
                  {isSortable ? (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 font-semibold hover:text-foreground"
                      onClick={() => handleSort(column.key)}
                    >
                      {column.header}
                      <span aria-hidden="true">{renderSortIcon(isActive, sortDirection)}</span>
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
          {(() => {
            if (loading)
              return (
                <tr>
                  <td
                    colSpan={columns.length + (selectable ? 1 : 0)}
                    className={cn(cellPadding, 'text-center text-muted-foreground')}
                  >
                    Loading…
                  </td>
                </tr>
              );
            if (sortedData.length === 0)
              return (
                <tr>
                  <td
                    colSpan={columns.length + (selectable ? 1 : 0)}
                    className={cn(cellPadding, 'text-center text-muted-foreground')}
                  >
                    {emptyMessage}
                  </td>
                </tr>
              );
            return sortedData.map((row, rowIndex) => (
              <tr
                key={row.id}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  'border-b border-border/60',
                  striped && rowIndex % 2 === 1 && 'bg-muted/30',
                  selectedRows.includes(row.id) && 'bg-primary/5',
                  onRowClick && 'cursor-pointer hover:bg-muted/40',
                )}
              >
                {selectable && (
                  <td className={cn(cellPadding, 'w-10')}>
                    <input
                      type="checkbox"
                      checked={selectedRows.includes(row.id)}
                      onChange={(e) => {
                        e.stopPropagation();
                        handleSelectRow(row.id);
                      }}
                      aria-label={`Select row ${row.id}`}
                    />
                  </td>
                )}
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(cellPadding, column.align && alignClasses[column.align])}
                  >
                    {column.render
                      ? column.render(row[column.key], row, rowIndex)
                      : String(row[column.key] ?? '')}
                  </td>
                ))}
              </tr>
            ));
          })()}
        </tbody>
      </table>
    </div>
  );
}

export const Table = forwardRef(TableInner) as <T extends TableRow = TableRow>(
  props: TableProps<T> & { ref?: ForwardedRef<HTMLDivElement> },
) => ReturnType<typeof TableInner>;

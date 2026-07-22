import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

const columnsClasses: Record<NonNullable<GridProps['columns']>, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  5: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5',
  6: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-6',
  12: 'grid-cols-12',
  auto: 'grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))]',
};

const gapClasses: Record<NonNullable<GridProps['gap']>, string> = {
  none: 'gap-0',
  xs: 'gap-1',
  sm: 'gap-2',
  md: 'gap-4',
  lg: 'gap-6',
  xl: 'gap-8',
};

const alignItemsClasses: Record<NonNullable<GridProps['alignItems']>, string> = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
};

const justifyItemsClasses: Record<NonNullable<GridProps['justifyItems']>, string> = {
  start: 'justify-items-start',
  center: 'justify-items-center',
  end: 'justify-items-end',
  stretch: 'justify-items-stretch',
};

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  columns?: 1 | 2 | 3 | 4 | 5 | 6 | 12 | 'auto';
  gap?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  alignItems?: 'start' | 'center' | 'end' | 'stretch';
  justifyItems?: 'start' | 'center' | 'end' | 'stretch';
}

const GridBase = forwardRef<HTMLDivElement, GridProps>(
  (
    { children, columns = 'auto', gap = 'md', alignItems = 'stretch', justifyItems = 'stretch', className, ...props },
    ref,
  ) => (
    <div
      ref={ref}
      className={cn(
        'grid',
        columnsClasses[columns],
        gapClasses[gap],
        alignItemsClasses[alignItems],
        justifyItemsClasses[justifyItems],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  ),
);

GridBase.displayName = 'Grid';

const colSpanClasses: Record<NonNullable<GridItemProps['colSpan']>, string> = {
  1: 'col-span-1',
  2: 'col-span-2',
  3: 'col-span-3',
  4: 'col-span-4',
  5: 'col-span-5',
  6: 'col-span-6',
  full: 'col-span-full',
};

const rowSpanClasses: Record<NonNullable<GridItemProps['rowSpan']>, string> = {
  1: 'row-span-1',
  2: 'row-span-2',
  3: 'row-span-3',
  4: 'row-span-4',
};

export interface GridItemProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  colSpan?: 1 | 2 | 3 | 4 | 5 | 6 | 'full';
  rowSpan?: 1 | 2 | 3 | 4;
}

export const GridItem = forwardRef<HTMLDivElement, GridItemProps>(
  ({ children, colSpan, rowSpan, className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        colSpan && colSpanClasses[colSpan],
        rowSpan && rowSpanClasses[rowSpan],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  ),
);

GridItem.displayName = 'GridItem';

export const Grid = Object.assign(GridBase, { Item: GridItem });

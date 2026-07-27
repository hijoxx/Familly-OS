import { ChevronLeft, ChevronRight } from 'lucide-react';
import { forwardRef } from 'react';
import { DayPicker } from 'react-day-picker';
import { cn } from '../../lib/utils';
import { buttonVariants } from './button-variants';

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

// react-day-picker v9 ClassNames keys (UI enum):
// root, chevron, day, day_button, caption_label, dropdowns, dropdown,
// dropdown_root, footer, month_grid, month_caption, months_dropdown,
// month, months, nav, button_next, button_previous, week, weeks,
// weekday, weekdays, week_number, week_number_header, years_dropdown
// + DayFlag (disabled/hidden/outside/focused/today)
// + SelectionState (selected/range_start/range_end/range_middle)

export const Calendar = forwardRef<HTMLDivElement, CalendarProps>(
  ({ className, classNames, showOutsideDays = true, ...props }, ref) => (
    <div ref={ref}>
      <DayPicker
        showOutsideDays={showOutsideDays}
        className={cn('p-3', className)}
        classNames={{
          root: 'inline-block',
          months: 'flex flex-col gap-4 sm:flex-row sm:gap-6',
          month: 'flex flex-col gap-4',
          month_caption: 'flex h-9 items-center justify-center relative',
          caption_label: 'text-sm font-medium',
          nav: 'absolute inset-x-0 top-0 flex h-9 items-center justify-between px-1',
          button_previous: cn(
            buttonVariants({ variant: 'outline' }),
            'size-7 bg-transparent p-0 opacity-70 hover:opacity-100',
          ),
          button_next: cn(
            buttonVariants({ variant: 'outline' }),
            'size-7 bg-transparent p-0 opacity-70 hover:opacity-100',
          ),
          month_grid: 'w-full border-collapse',
          weekdays: 'flex',
          weekday: 'w-9 text-center text-[0.75rem] font-normal text-muted-foreground',
          week: 'mt-2 flex w-full',
          day: cn(
            'relative size-9 p-0 text-center text-sm',
            '[&:has([aria-selected].range_middle)]:bg-accent',
            '[&:has([aria-selected].range_start)]:rounded-l-md',
            '[&:has([aria-selected].range_end)]:rounded-r-md',
          ),
          day_button: cn(
            buttonVariants({ variant: 'ghost' }),
            'size-9 p-0 font-normal aria-selected:opacity-100',
          ),
          range_start: 'rounded-l-md bg-primary text-primary-foreground',
          range_end: 'rounded-r-md bg-primary text-primary-foreground',
          range_middle: 'bg-accent text-accent-foreground',
          selected:
            'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground',
          today: 'rounded-md bg-accent text-accent-foreground',
          outside: 'text-muted-foreground/50 aria-selected:text-muted-foreground',
          disabled: 'text-muted-foreground/40 opacity-50',
          hidden: 'invisible',
          ...classNames,
        }}
        components={{
          Chevron: ({ orientation }) =>
            orientation === 'left' ? (
              <ChevronLeft className="size-4" />
            ) : (
              <ChevronRight className="size-4" />
            ),
        }}
        {...props}
      />
    </div>
  ),
);

Calendar.displayName = 'Calendar';

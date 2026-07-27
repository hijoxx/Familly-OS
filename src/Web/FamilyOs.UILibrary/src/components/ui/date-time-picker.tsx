import { forwardRef } from 'react';
import { cn } from '../../lib/utils';
import { DatePicker } from './date-picker';
import {
  SelectContent,
  SelectItem,
  SelectRoot,
  SelectTrigger,
  SelectValue,
} from './select';

interface TimeOption {
  value: string;
  label: string;
}

export interface DateTimePickerProps {
  value?: Date;
  onValueChange?: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  /** Granularity of the minute dropdown, in minutes. */
  minuteStep?: number;
}

function pad(value: number): string {
  return value.toString().padStart(2, '0');
}

const hourOptions: TimeOption[] = Array.from({ length: 24 }, (_, h) => ({
  value: pad(h),
  label: pad(h),
}));

function buildMinuteOptions(step: number): TimeOption[] {
  const safeStep = Number.isInteger(step) && step > 0 && step <= 60 ? step : 5;
  const options: TimeOption[] = [];
  for (let m = 0; m < 60; m += safeStep) options.push({ value: pad(m), label: pad(m) });
  return options;
}

/**
 * Composition of `DatePicker` (date part) + two `Select`s (hours / minutes).
 * Emits a single `Date` carrying both the day and the time. Selecting a day
 * before any time defaults to 00:00; changing the time before a day defaults
 * to today.
 */
export const DateTimePicker = forwardRef<HTMLButtonElement, DateTimePickerProps>(
  (
    { value, onValueChange, placeholder, disabled = false, className, minuteStep = 5 },
    ref,
  ) => {
    const minuteOptions = buildMinuteOptions(minuteStep);

    const handleDateChange = (date: Date | undefined) => {
      if (!date) {
        onValueChange?.(undefined);
        return;
      }
      const next = new Date(date);
      next.setHours(value?.getHours() ?? 0, value?.getMinutes() ?? 0, 0, 0);
      onValueChange?.(next);
    };

    const handleHourChange = (hour: string) => {
      const next = value ? new Date(value) : new Date();
      next.setHours(Number(hour), value?.getMinutes() ?? 0, 0, 0);
      onValueChange?.(next);
    };

    const handleMinuteChange = (minute: string) => {
      const next = value ? new Date(value) : new Date();
      next.setHours(value?.getHours() ?? 0, Number(minute), 0, 0);
      onValueChange?.(next);
    };

    return (
      <div className={cn('flex items-center gap-2', className)}>
        <DatePicker
          ref={ref}
          value={value}
          onValueChange={handleDateChange}
          placeholder={placeholder}
          disabled={disabled}
        />
        <SelectRoot
          value={value ? pad(value.getHours()) : undefined}
          onValueChange={handleHourChange}
          disabled={disabled}
        >
          <SelectTrigger aria-label="Hours" className="w-[72px]">
            <SelectValue placeholder="HH" />
          </SelectTrigger>
          <SelectContent>
            {hourOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </SelectRoot>
        <span aria-hidden="true" className="text-muted-foreground">
          :
        </span>
        <SelectRoot
          value={value ? pad(value.getMinutes()) : undefined}
          onValueChange={handleMinuteChange}
          disabled={disabled}
        >
          <SelectTrigger aria-label="Minutes" className="w-[72px]">
            <SelectValue placeholder="MM" />
          </SelectTrigger>
          <SelectContent>
            {minuteOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </SelectRoot>
      </div>
    );
  },
);

DateTimePicker.displayName = 'DateTimePicker';

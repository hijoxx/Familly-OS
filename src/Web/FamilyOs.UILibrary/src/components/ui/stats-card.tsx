import { forwardRef, useMemo, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

const PROGRESS_SEGMENTS = 24;

export type StatsCardVariant = 'success' | 'error' | 'warning' | 'info';

const variantClasses: Record<StatsCardVariant, { card: string; icon: string; fill: string }> = {
  success: {
    card: 'border-success/30',
    icon: 'bg-success-subtle text-success-strong',
    fill: 'bg-success',
  },
  error: {
    card: 'border-error/30',
    icon: 'bg-error-subtle text-error-strong',
    fill: 'bg-error',
  },
  warning: {
    card: 'border-warning/30',
    icon: 'bg-warning-subtle text-warning-strong',
    fill: 'bg-warning',
  },
  info: {
    card: 'border-info/30',
    icon: 'bg-info-subtle text-info-strong',
    fill: 'bg-info',
  },
};

export interface StatsCardProps extends HTMLAttributes<HTMLDivElement> {
  value: string | number;
  label: string;
  variant?: StatsCardVariant;
  progress?: number;
  icon?: ReactNode;
}

export const StatsCard = forwardRef<HTMLDivElement, StatsCardProps>(
  ({ value, label, variant = 'info', progress, icon, className, ...props }, ref) => {
    const v = variantClasses[variant];

    const segmentIds = useMemo(
      () => Array.from({ length: PROGRESS_SEGMENTS }, (_, i) => `bar-segment-${i}`),
      [],
    );

    const filledCount =
      progress === undefined ? 0 : Math.round((progress / 100) * PROGRESS_SEGMENTS);

    return (
      <div
        ref={ref}
        className={cn(
          'flex items-start gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm',
          v.card,
          className,
        )}
        {...props}
      >
        <div
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-md text-lg font-semibold',
            v.icon,
          )}
        >
          {icon ?? (
            <span aria-hidden="true">
              {variant === 'success' && '✓'}
              {variant === 'error' && '✕'}
              {variant === 'warning' && '!'}
              {variant === 'info' && 'i'}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-semibold">{value}</span>
            <span className="text-sm text-muted-foreground">{label}</span>
          </div>
          {progress !== undefined && (
            <div className="mt-2 flex gap-0.5">
              {segmentIds.map((id, i) => (
                <span
                  key={id}
                  className={cn(
                    'h-1 flex-1 rounded-full',
                    i < filledCount ? v.fill : 'bg-border',
                  )}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  },
);

StatsCard.displayName = 'StatsCard';

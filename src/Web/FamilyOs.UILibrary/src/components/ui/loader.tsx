import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

export interface LoaderProps extends Omit<HTMLAttributes<HTMLElement>, 'color'> {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'spinner' | 'dots' | 'bars';
  color?: 'primary' | 'white' | 'gray';
  label?: string;
}

const sizeClasses: Record<NonNullable<LoaderProps['size']>, string> = {
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-10',
};

const dotSize: Record<NonNullable<LoaderProps['size']>, string> = {
  sm: 'size-1.5',
  md: 'size-2',
  lg: 'size-3',
};

const barSize: Record<NonNullable<LoaderProps['size']>, { wrap: string; bar: string }> = {
  sm: { wrap: 'h-4 gap-0.5', bar: 'w-1' },
  md: { wrap: 'h-6 gap-1', bar: 'w-1.5' },
  lg: { wrap: 'h-10 gap-1.5', bar: 'w-2' },
};

const colorClasses: Record<NonNullable<LoaderProps['color']>, string> = {
  primary: 'text-primary',
  white: 'text-white',
  gray: 'text-muted-foreground',
};

export const Loader = forwardRef<HTMLOutputElement, LoaderProps>(
  ({ size = 'md', variant = 'spinner', color = 'primary', label, className, ...props }, ref) => (
    <output
      ref={ref}
      aria-label={label ?? 'Loading'}
      className={cn('inline-flex items-center gap-2', colorClasses[color], className)}
      {...props}
    >
      {variant === 'spinner' && (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={cn('animate-spin', sizeClasses[size])}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" opacity="0.2" />
          <path
            d="M21 12a9 9 0 0 1-9 9"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      )}
      {variant === 'dots' && (
        <span className="inline-flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={cn(
                'inline-block animate-bounce rounded-full bg-current',
                dotSize[size],
              )}
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </span>
      )}
      {variant === 'bars' && (
        <span className={cn('inline-flex items-end', barSize[size].wrap)}>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={cn(
                'inline-block h-full animate-pulse rounded-sm bg-current',
                barSize[size].bar,
              )}
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </span>
      )}
      {label && <span className="text-sm">{label}</span>}
    </output>
  ),
);

Loader.displayName = 'Loader';

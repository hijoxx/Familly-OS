import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

const sizeClasses: Record<NonNullable<EmptyStateProps['size']>, { wrap: string; title: string; icon: string; iconWrap: string }> = {
  sm: { wrap: 'py-8', title: 'text-base', icon: 'size-6', iconWrap: 'size-12' },
  md: { wrap: 'py-12', title: 'text-lg', icon: 'size-7', iconWrap: 'size-14' },
  lg: { wrap: 'py-16', title: 'text-xl', icon: 'size-8', iconWrap: 'size-16' },
};

export interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

const defaultIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-full">
    <path d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
  </svg>
);

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ icon = defaultIcon, title, description, action, size = 'md', className, ...props }, ref) => {
    const s = sizeClasses[size];
    return (
      <div
        ref={ref}
        className={cn('flex flex-col items-center justify-center text-center', s.wrap, className)}
        {...props}
      >
        <div
          className={cn(
            'mb-4 flex items-center justify-center rounded-full bg-muted text-muted-foreground',
            s.iconWrap,
          )}
        >
          <div className={s.icon}>{icon}</div>
        </div>
        <h3 className={cn('font-semibold tracking-tight', s.title)}>{title}</h3>
        {description && (
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">{description}</p>
        )}
        {action && <div className="mt-5">{action}</div>}
      </div>
    );
  },
);

EmptyState.displayName = 'EmptyState';

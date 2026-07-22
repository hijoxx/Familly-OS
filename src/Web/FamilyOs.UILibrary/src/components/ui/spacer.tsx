import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

const sizeClasses: Record<NonNullable<SpacerProps['size']>, string> = {
  xs: 'size-1',
  sm: 'size-2',
  md: 'size-4',
  lg: 'size-6',
  xl: 'size-8',
  '2xl': 'size-12',
};

export interface SpacerProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  axis?: 'horizontal' | 'vertical';
}

export const Spacer = forwardRef<HTMLDivElement, SpacerProps>(
  ({ size = 'md', axis = 'vertical', className, ...props }, ref) => (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        axis === 'vertical' ? 'w-full' : 'inline-block h-full',
        sizeClasses[size],
        className,
      )}
      {...props}
    />
  ),
);

Spacer.displayName = 'Spacer';

import { forwardRef, useMemo, type HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded';
  width?: string | number;
  height?: string | number;
  lines?: number;
  animation?: 'pulse' | 'wave' | 'none';
}

const variantClasses: Record<NonNullable<SkeletonProps['variant']>, string> = {
  text: 'h-4 rounded',
  circular: 'rounded-full',
  rectangular: '',
  rounded: 'rounded-md',
};

const animationClasses: Record<NonNullable<SkeletonProps['animation']>, string> = {
  pulse: 'animate-pulse',
  wave: 'animate-pulse',
  none: '',
};

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  (
    { variant = 'text', width, height, lines = 1, animation = 'pulse', className, style: styleProp, ...props },
    ref,
  ) => {
    const lineIds = useMemo(
      () => Array.from({ length: lines }, (_, i) => `skeleton-line-${i}`),
      [lines],
    );

    const style: React.CSSProperties = {
      width,
      height: variant === 'text' ? undefined : height,
      ...styleProp,
    };

    if (variant === 'text' && lines > 1) {
      return (
        <div ref={ref} className={cn('flex flex-col gap-2', className)} style={{ width }} {...props}>
          {lineIds.map((id, index) => (
            <div
              key={id}
              className={cn('bg-muted', variantClasses.text, animationClasses[animation])}
              style={{ width: index === lines - 1 ? '80%' : '100%' }}
            />
          ))}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn('bg-muted', variantClasses[variant], animationClasses[animation], className)}
        style={style}
        {...props}
      />
    );
  },
);

Skeleton.displayName = 'Skeleton';

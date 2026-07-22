import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full font-semibold leading-none transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-secondary text-secondary-foreground',
        primary: 'bg-primary/15 text-primary ring-1 ring-inset ring-primary/20',
        success: 'bg-success/20 text-success-strong ring-1 ring-inset ring-success/25',
        warning: 'bg-warning/20 text-warning-strong ring-1 ring-inset ring-warning/30',
        error: 'bg-error/20 text-error-strong ring-1 ring-inset ring-error/25',
        info: 'bg-info/20 text-info-strong ring-1 ring-inset ring-info/25',
      },
      size: {
        sm: 'px-2 py-0.5 text-xs',
        md: 'px-2.5 py-1 text-xs',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
);

export type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>['variant']>;
export type BadgeSize = NonNullable<VariantProps<typeof badgeVariants>['size']>;

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  children: ReactNode;
  dot?: boolean;
  asChild?: boolean;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ children, variant, size, dot = false, asChild = false, className, ...props }, ref) => {
    const Comp = asChild ? Slot : 'span';
    return (
      <Comp ref={ref} className={cn(badgeVariants({ variant, size }), className)} {...props}>
        {dot && <span className="inline-block size-1.5 rounded-full bg-current" />}
        {children}
      </Comp>
    );
  },
);

Badge.displayName = 'Badge';

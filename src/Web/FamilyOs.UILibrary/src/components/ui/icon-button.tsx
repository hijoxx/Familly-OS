import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

/*
 * IconButton uses a single `variant` axis spelling out (style, tone) combos.
 * 2-axes (`variant` × `color`) was collapsed to avoid the prop-explosion rule
 * — one prop, one source of truth.
 */
const iconButtonVariants = cva(
  'inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        success: 'bg-success text-success-foreground hover:bg-success/90',
        error: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline: 'border border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground',
        'outline-primary': 'border border-primary text-primary hover:bg-primary/10',
        'outline-success': 'border border-success text-success-strong hover:bg-success-subtle',
        'outline-error': 'border border-destructive text-destructive hover:bg-destructive/10',
        ghost: 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
        'ghost-primary': 'text-primary hover:bg-primary/10',
        'ghost-success': 'text-success-strong hover:bg-success-subtle',
        'ghost-error': 'text-destructive hover:bg-destructive/10',
      },
      size: {
        sm: 'size-9',
        md: 'size-10',
        lg: 'size-12',
      },
      rounded: {
        true: 'rounded-full',
        false: 'rounded-md',
      },
    },
    defaultVariants: {
      variant: 'ghost',
      size: 'md',
      rounded: false,
    },
  },
);

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color'>,
    VariantProps<typeof iconButtonVariants> {
  icon: ReactNode;
  loading?: boolean;
  asChild?: boolean;
  'aria-label': string;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    { icon, variant, size, rounded, loading = false, asChild = false, disabled, className, ...props },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        className={cn(iconButtonVariants({ variant, size, rounded }), className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
            <path
              d="M12 2a10 10 0 0 1 10 10"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          icon
        )}
      </Comp>
    );
  },
);

IconButton.displayName = 'IconButton';

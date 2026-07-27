import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

const tagVariants = cva(
  'inline-flex items-center gap-1 rounded-md font-medium leading-none transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-muted text-foreground ring-1 ring-inset ring-border',
        primary: 'bg-primary/15 text-primary ring-1 ring-inset ring-primary/25',
        success: 'bg-success/20 text-success-strong ring-1 ring-inset ring-success/25',
        warning: 'bg-warning/20 text-warning-strong ring-1 ring-inset ring-warning/30',
        error: 'bg-error/20 text-error-strong ring-1 ring-inset ring-error/25',
        info: 'bg-info/20 text-info-strong ring-1 ring-inset ring-info/25',
      },
      size: {
        sm: 'px-1.5 py-0.5 text-xs',
        md: 'px-2 py-1 text-xs',
        lg: 'px-2.5 py-1.5 text-sm',
      },
    },
    defaultVariants: { variant: 'default', size: 'md' },
  },
);

export type TagVariant = NonNullable<VariantProps<typeof tagVariants>['variant']>;

export interface TagProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof tagVariants> {
  children: ReactNode;
  removable?: boolean;
  onRemove?: () => void;
  icon?: ReactNode;
  asChild?: boolean;
}

export const Tag = forwardRef<HTMLSpanElement, TagProps>(
  (
    { children, variant, size, removable = false, onRemove, icon, asChild = false, className, ...props },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'span';
    return (
      <Comp ref={ref} className={cn(tagVariants({ variant, size }), className)} {...props}>
        {icon && <span className="inline-flex">{icon}</span>}
        <span>{children}</span>
        {removable && (
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove"
            className="-mr-0.5 ml-0.5 inline-flex size-4 items-center justify-center rounded-sm opacity-60 transition-opacity hover:bg-black/5 hover:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-current dark:hover:bg-white/10"
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </Comp>
    );
  },
);

Tag.displayName = 'Tag';

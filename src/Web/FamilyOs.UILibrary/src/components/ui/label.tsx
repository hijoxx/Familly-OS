import * as LabelPrimitive from '@radix-ui/react-label';
import { cva, type VariantProps } from 'class-variance-authority';
import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ElementRef,
  type ReactNode,
} from 'react';
import { cn } from '../../lib/utils';

// shadcn-style Label built on @radix-ui/react-label. Radix Label handles
// the click-to-focus contract better than the bare <label> (synthesises a
// click on the associated control, ignores text-selection drags, etc.).

const labelVariants = cva(
  'font-medium leading-none text-foreground peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
  {
    variants: {
      size: {
        sm: 'text-xs',
        md: 'text-sm',
        lg: 'text-base',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

export interface LabelProps
  extends ComponentPropsWithoutRef<typeof LabelPrimitive.Root>,
    VariantProps<typeof labelVariants> {
  children?: ReactNode;
  required?: boolean;
}

export const Label = forwardRef<ElementRef<typeof LabelPrimitive.Root>, LabelProps>(
  ({ children, required, size, className, ...props }, ref) => (
    <LabelPrimitive.Root ref={ref} className={cn(labelVariants({ size }), className)} {...props}>
      {children}
      {required && (
        <span aria-hidden="true" className="ml-0.5 text-destructive">
          *
        </span>
      )}
    </LabelPrimitive.Root>
  ),
);

Label.displayName = 'Label';

export const LabelRoot = LabelPrimitive.Root;

import * as SeparatorPrimitive from '@radix-ui/react-separator';
import { forwardRef, type ComponentPropsWithoutRef, type ElementRef, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

// Divider is the "decorated" Separator (with optional spacing and an
// inline label). Underlying primitive is still `@radix-ui/react-separator`
// so role / aria-orientation come from the same place as the bare
// `<Separator />`.

export interface DividerProps
  extends Omit<ComponentPropsWithoutRef<typeof SeparatorPrimitive.Root>, 'orientation' | 'decorative'> {
  orientation?: 'horizontal' | 'vertical';
  variant?: 'solid' | 'dashed' | 'dotted';
  spacing?: 'none' | 'sm' | 'md' | 'lg';
  /** Inline label rendered in the middle of a horizontal divider. */
  label?: ReactNode;
}

const horizontalSpacing: Record<NonNullable<DividerProps['spacing']>, string> = {
  none: 'my-0',
  sm: 'my-2',
  md: 'my-4',
  lg: 'my-6',
};

const verticalSpacing: Record<NonNullable<DividerProps['spacing']>, string> = {
  none: 'mx-0',
  sm: 'mx-2',
  md: 'mx-4',
  lg: 'mx-6',
};

const variantBorder: Record<NonNullable<DividerProps['variant']>, string> = {
  solid: 'border-solid',
  dashed: 'border-dashed',
  dotted: 'border-dotted',
};

export const Divider = forwardRef<ElementRef<typeof SeparatorPrimitive.Root>, DividerProps>(
  (
    { orientation = 'horizontal', variant = 'solid', spacing = 'md', label, className, ...props },
    ref,
  ) => {
    if (label && orientation === 'horizontal') {
      // Labeled divider — composed of two Radix separators and a label
      // (the wrapper itself keeps role=separator so screen-readers
      // announce it once).
      return (
        <div
          role="separator"
          aria-orientation="horizontal"
          className={cn('flex items-center gap-3', horizontalSpacing[spacing], className)}
        >
          <SeparatorPrimitive.Root
            decorative
            orientation="horizontal"
            className={cn('h-px flex-1 border-t border-border', variantBorder[variant])}
          />
          <span className="text-xs uppercase tracking-wide text-muted-foreground">{label}</span>
          <SeparatorPrimitive.Root
            decorative
            orientation="horizontal"
            className={cn('h-px flex-1 border-t border-border', variantBorder[variant])}
          />
        </div>
      );
    }

    return (
      <SeparatorPrimitive.Root
        ref={ref}
        orientation={orientation}
        decorative={false}
        className={cn(
          'shrink-0 bg-transparent',
          orientation === 'horizontal'
            ? cn('h-px w-full border-t border-border', variantBorder[variant], horizontalSpacing[spacing])
            : cn('inline-block h-full w-px border-l border-border', variantBorder[variant], verticalSpacing[spacing]),
          className,
        )}
        {...props}
      />
    );
  },
);

Divider.displayName = 'Divider';

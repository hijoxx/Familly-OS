import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { Check, Minus } from 'lucide-react';
import {
  forwardRef,
  useId,
  type ComponentPropsWithoutRef,
  type ElementRef,
  type ChangeEvent,
} from 'react';
import { cn } from '../../lib/utils';

// shadcn-style Checkbox built on @radix-ui/react-checkbox. The convenience
// API (label / description / error / size / indeterminate) and legacy
// `onChange(SyntheticEvent)` are preserved on the wrapper; the Radix
// primitive's `onCheckedChange(boolean | 'indeterminate')` is also passed
// through for new consumers.

const sizeClasses: Record<'sm' | 'md' | 'lg', { box: string; icon: string; text: string }> = {
  sm: { box: 'size-4', icon: 'size-3', text: 'text-xs' },
  md: { box: 'size-5', icon: 'size-3.5', text: 'text-sm' },
  lg: { box: 'size-6', icon: 'size-4', text: 'text-base' },
};

// ----- Low-level primitives (shadcn API) -----

const CheckboxRoot = forwardRef<
  ElementRef<typeof CheckboxPrimitive.Root>,
  ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> & {
    size?: 'sm' | 'md' | 'lg';
    hasError?: boolean;
  }
>(({ className, size = 'md', hasError = false, children, ...props }, ref) => {
  const sizes = sizeClasses[size];
  return (
    <CheckboxPrimitive.Root
      ref={ref}
      className={cn(
        'peer inline-flex shrink-0 items-center justify-center rounded-xs border border-input bg-background text-primary-foreground shadow-sm transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:ring-offset-1 focus-visible:ring-offset-background',
        'hover:border-primary/60',
        'data-[state=checked]:border-primary data-[state=checked]:bg-primary',
        'data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary',
        'disabled:cursor-not-allowed disabled:opacity-60',
        hasError &&
          'border-destructive data-[state=checked]:border-destructive data-[state=checked]:bg-destructive data-[state=indeterminate]:border-destructive data-[state=indeterminate]:bg-destructive',
        sizes.box,
        className,
      )}
      {...props}
    >
      {children}
    </CheckboxPrimitive.Root>
  );
});
CheckboxRoot.displayName = CheckboxPrimitive.Root.displayName;

const CheckboxIndicator = forwardRef<
  ElementRef<typeof CheckboxPrimitive.Indicator>,
  ComponentPropsWithoutRef<typeof CheckboxPrimitive.Indicator> & {
    size?: 'sm' | 'md' | 'lg';
  }
>(({ className, size = 'md', ...props }, ref) => {
  const sizes = sizeClasses[size];
  return (
    <CheckboxPrimitive.Indicator
      ref={ref}
      className={cn('flex items-center justify-center text-current', className)}
      {...props}
    >
      <Check className={cn('hidden', sizes.icon, '[[data-state=checked]_&]:block')} strokeWidth={3} />
      <Minus className={cn('hidden', sizes.icon, '[[data-state=indeterminate]_&]:block')} strokeWidth={3} />
    </CheckboxPrimitive.Indicator>
  );
});
CheckboxIndicator.displayName = CheckboxPrimitive.Indicator.displayName;

// ----- Convenience API (consumer-facing) -----

export interface CheckboxProps
  extends Omit<
    ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>,
    'asChild' | 'onChange'
  > {
  label?: string;
  description?: string;
  error?: string;
  size?: 'sm' | 'md' | 'lg';
  /** Indeterminate state — maps to Radix `checked="indeterminate"`. */
  indeterminate?: boolean;
  /** Legacy event-style onChange — receives a synthetic-ish object with `target.checked`. */
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
}

export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(
  (
    {
      label,
      description,
      error,
      size = 'md',
      indeterminate = false,
      className,
      id,
      disabled,
      checked,
      defaultChecked,
      onCheckedChange,
      onChange,
      ...props
    },
    ref,
  ) => {
    const reactId = useId();
    const checkboxId = id ?? `checkbox-${reactId}`;
    const errorId = error ? `${checkboxId}-error` : undefined;
    const sizes = sizeClasses[size];

    const resolvedChecked = indeterminate ? 'indeterminate' : checked;

    const handleCheckedChange = (next: boolean | 'indeterminate') => {
      onCheckedChange?.(next);
      if (onChange) {
        // Synthesize a minimal change event for legacy consumers.
        const fakeEvent = {
          target: { checked: next === true, indeterminate: next === 'indeterminate' },
          currentTarget: { checked: next === true, indeterminate: next === 'indeterminate' },
        } as unknown as ChangeEvent<HTMLInputElement>;
        onChange(fakeEvent);
      }
    };

    return (
      <div className={cn('flex flex-col gap-1', className)}>
        <label
          className={cn(
            'inline-flex items-start gap-2.5',
            sizes.text,
            disabled && 'cursor-not-allowed opacity-60',
          )}
          htmlFor={checkboxId}
        >
          <CheckboxRoot
            ref={ref}
            id={checkboxId}
            size={size}
            hasError={!!error}
            disabled={disabled}
            checked={resolvedChecked}
            defaultChecked={defaultChecked}
            onCheckedChange={handleCheckedChange}
            aria-invalid={!!error || undefined}
            aria-describedby={errorId}
            {...props}
          >
            <CheckboxIndicator size={size} />
          </CheckboxRoot>
          {(label || description) && (
            <span className="flex flex-col gap-0.5 leading-tight">
              {label && <span className="font-medium text-foreground">{label}</span>}
              {description && (
                <span className="text-xs text-muted-foreground">{description}</span>
              )}
            </span>
          )}
        </label>
        {error && (
          <span id={errorId} className="text-xs font-medium text-destructive">
            {error}
          </span>
        )}
      </div>
    );
  },
);

Checkbox.displayName = 'Checkbox';

export { CheckboxRoot, CheckboxIndicator };

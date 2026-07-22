import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import {
  createContext,
  forwardRef,
  useContext,
  useId,
  type ComponentPropsWithoutRef,
  type ElementRef,
  type ReactNode,
} from 'react';
import { cn } from '../../lib/utils';

// shadcn-style RadioGroup + Radio built on @radix-ui/react-radio-group.
// Keeps the original convenience API (group `label` / `error` / `hint` /
// `disabled` / `size` / `orientation`; per-Radio `label` / `description`)
// while replacing the hand-rolled <input type=radio> + Context with the
// Radix primitive (proper keyboard navigation, focus management, ARIA).

type RadioSize = 'sm' | 'md' | 'lg';

const sizeClasses: Record<RadioSize, { box: string; dot: string; text: string }> = {
  sm: { box: 'size-4', dot: 'size-1.5', text: 'text-xs' },
  md: { box: 'size-5', dot: 'size-2', text: 'text-sm' },
  lg: { box: 'size-6', dot: 'size-2.5', text: 'text-base' },
};

interface RadioGroupContextValue {
  size: RadioSize;
  disabled: boolean;
}

const RadioGroupSizeContext = createContext<RadioGroupContextValue>({
  size: 'md',
  disabled: false,
});

// ----- Low-level primitives -----

const RadioGroupRoot = forwardRef<
  ElementRef<typeof RadioGroupPrimitive.Root>,
  ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>
>(({ className, ...props }, ref) => (
  <RadioGroupPrimitive.Root
    ref={ref}
    className={cn('grid gap-2', className)}
    {...props}
  />
));
RadioGroupRoot.displayName = RadioGroupPrimitive.Root.displayName;

const RadioGroupItem = forwardRef<
  ElementRef<typeof RadioGroupPrimitive.Item>,
  ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item> & { size?: RadioSize }
>(({ className, size: sizeProp, children, ...props }, ref) => {
  const ctx = useContext(RadioGroupSizeContext);
  const size = sizeProp ?? ctx.size;
  const sizes = sizeClasses[size];
  return (
    <RadioGroupPrimitive.Item
      ref={ref}
      className={cn(
        'aspect-square shrink-0 rounded-full border border-input bg-background text-primary shadow-sm transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:ring-offset-1 focus-visible:ring-offset-background',
        'hover:border-primary/60',
        'data-[state=checked]:border-primary',
        'disabled:cursor-not-allowed disabled:opacity-60',
        sizes.box,
        className,
      )}
      {...props}
    >
      {children ?? <RadioGroupIndicator size={size} />}
    </RadioGroupPrimitive.Item>
  );
});
RadioGroupItem.displayName = RadioGroupPrimitive.Item.displayName;

const RadioGroupIndicator = forwardRef<
  ElementRef<typeof RadioGroupPrimitive.Indicator>,
  ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Indicator> & { size?: RadioSize }
>(({ className, size = 'md', ...props }, ref) => {
  const sizes = sizeClasses[size];
  return (
    <RadioGroupPrimitive.Indicator
      ref={ref}
      className={cn('flex items-center justify-center', className)}
      {...props}
    >
      <span aria-hidden="true" className={cn('block rounded-full bg-primary', sizes.dot)} />
    </RadioGroupPrimitive.Indicator>
  );
});
RadioGroupIndicator.displayName = RadioGroupPrimitive.Indicator.displayName;

// ----- Convenience API -----

export interface RadioGroupProps
  extends Omit<ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>, 'onChange'> {
  children: ReactNode;
  label?: string;
  error?: string;
  hint?: string;
  size?: RadioSize;
  orientation?: 'horizontal' | 'vertical';
  /** Legacy alias for Radix `onValueChange(value: string)`. */
  onChange?: (value: string) => void;
}

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(
  (
    {
      children,
      label,
      error,
      hint,
      size = 'md',
      orientation = 'vertical',
      disabled = false,
      className,
      onValueChange,
      onChange,
      ...props
    },
    ref,
  ) => {
    const handleValueChange = (next: string) => {
      onValueChange?.(next);
      onChange?.(next);
    };

    return (
      <RadioGroupSizeContext.Provider value={{ size, disabled: Boolean(disabled) }}>
        <fieldset
          disabled={disabled}
          className={cn('flex flex-col gap-2 border-0 p-0', className)}
        >
          {label && (
            <legend className="mb-1 text-sm font-medium text-foreground">{label}</legend>
          )}
          <RadioGroupRoot
            ref={ref}
            disabled={disabled}
            onValueChange={handleValueChange}
            className={cn(
              orientation === 'vertical' ? 'grid-flow-row gap-3' : 'grid-flow-col auto-cols-max gap-4',
            )}
            {...props}
          >
            {children}
          </RadioGroupRoot>
          {error && <span className="text-xs text-destructive">{error}</span>}
          {hint && !error && <span className="text-xs text-muted-foreground">{hint}</span>}
        </fieldset>
      </RadioGroupSizeContext.Provider>
    );
  },
);

RadioGroup.displayName = 'RadioGroup';

export interface RadioProps
  extends Omit<ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item>, 'value'> {
  value: string;
  label?: string;
  description?: string;
  size?: RadioSize;
}

export const Radio = forwardRef<HTMLButtonElement, RadioProps>(
  ({ value, label, description, size: sizeProp, disabled, className, id, ...props }, ref) => {
    const ctx = useContext(RadioGroupSizeContext);
    const generatedId = useId();
    const inputId = id ?? `radio-${generatedId}`;
    const size = sizeProp ?? ctx.size;
    const sizes = sizeClasses[size];
    const isDisabled = disabled ?? ctx.disabled;

    return (
      <label
        htmlFor={inputId}
        className={cn(
          'inline-flex items-start gap-2.5',
          sizes.text,
          isDisabled && 'cursor-not-allowed opacity-60',
          className,
        )}
      >
        <RadioGroupItem
          ref={ref}
          id={inputId}
          value={value}
          size={size}
          disabled={isDisabled}
          {...props}
        />
        {(label || description) && (
          <span className="flex flex-col gap-0.5 leading-tight">
            {label && <span className="font-medium text-foreground">{label}</span>}
            {description && <span className="text-xs text-muted-foreground">{description}</span>}
          </span>
        )}
      </label>
    );
  },
);

Radio.displayName = 'Radio';

export { RadioGroupRoot, RadioGroupItem, RadioGroupIndicator };

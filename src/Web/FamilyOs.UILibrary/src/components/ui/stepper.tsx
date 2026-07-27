import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { Check } from 'lucide-react';
import {
  createContext,
  forwardRef,
  useContext,
  useMemo,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '../../lib/utils';

export type StepperOrientation = 'horizontal' | 'vertical';
export type StepperItemState = 'active' | 'completed' | 'inactive';

interface StepperContextValue {
  value: number;
  orientation: StepperOrientation;
  // Defined only when the stepper is navigable (uncontrolled, or controlled with onValueChange).
  onStepSelect?: (step: number) => void;
}

const StepperContext = createContext<StepperContextValue | null>(null);

function useStepperRoot(): StepperContextValue {
  const ctx = useContext(StepperContext);
  if (!ctx) throw new Error('Stepper parts must be rendered within <Stepper>.');
  return ctx;
}

interface StepperItemContextValue {
  step: number;
  state: StepperItemState;
  disabled: boolean;
}

const StepperItemContext = createContext<StepperItemContextValue | null>(null);

function useStepperItem(): StepperItemContextValue {
  const ctx = useContext(StepperItemContext);
  if (!ctx) throw new Error('Stepper item parts must be rendered within <StepperItem>.');
  return ctx;
}

export interface StepperProps extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'> {
  /** Active step index (0-based). Controlled. */
  value?: number;
  /** Initial active step index (0-based). Uncontrolled. */
  defaultValue?: number;
  /** Called with the clicked step index when a trigger is activated. */
  onValueChange?: (step: number) => void;
  orientation?: StepperOrientation;
}

export const Stepper = forwardRef<HTMLDivElement, StepperProps>(
  (
    { value, defaultValue = 0, onValueChange, orientation = 'horizontal', className, children, ...props },
    ref,
  ) => {
    const isControlled = value !== undefined;
    const [internal, setInternal] = useState(defaultValue);
    const current = isControlled ? value : internal;

    const onStepSelect = useMemo(() => {
      // Navigable when we own the state, or when the consumer wired a change handler.
      if (isControlled && !onValueChange) return undefined;
      return (step: number) => {
        if (!isControlled) setInternal(step);
        onValueChange?.(step);
      };
    }, [isControlled, onValueChange]);

    const ctx = useMemo<StepperContextValue>(
      () => ({ value: current, orientation, onStepSelect }),
      [current, orientation, onStepSelect],
    );

    return (
      <StepperContext.Provider value={ctx}>
        <div
          ref={ref}
          role="group"
          data-orientation={orientation}
          className={cn(
            'flex',
            orientation === 'horizontal' ? 'w-full items-center' : 'flex-col',
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </StepperContext.Provider>
    );
  },
);
Stepper.displayName = 'Stepper';

export interface StepperItemProps extends HTMLAttributes<HTMLDivElement> {
  /** This item's index (0-based), compared against the stepper's active value. */
  step: number;
  /** Force the completed state regardless of the active value. */
  completed?: boolean;
  disabled?: boolean;
}

export const StepperItem = forwardRef<HTMLDivElement, StepperItemProps>(
  ({ step, completed, disabled = false, className, children, ...props }, ref) => {
    const { value, orientation } = useStepperRoot();
    const computed: StepperItemState =
      step < value ? 'completed' : step === value ? 'active' : 'inactive';
    const state: StepperItemState = completed === true ? 'completed' : computed;

    const ctx = useMemo<StepperItemContextValue>(
      () => ({ step, state, disabled }),
      [step, state, disabled],
    );

    return (
      <StepperItemContext.Provider value={ctx}>
        <div
          ref={ref}
          data-state={state}
          data-orientation={orientation}
          className={cn(
            'flex',
            orientation === 'horizontal'
              ? 'items-center [&:not(:last-child)]:flex-1'
              : 'flex-col [&:not(:last-child)]:flex-1',
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </StepperItemContext.Provider>
    );
  },
);
StepperItem.displayName = 'StepperItem';

export interface StepperTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
}

export const StepperTrigger = forwardRef<HTMLButtonElement, StepperTriggerProps>(
  ({ asChild = false, className, onClick, ...props }, ref) => {
    const { onStepSelect } = useStepperRoot();
    const { step, state, disabled } = useStepperItem();
    const navigable = Boolean(onStepSelect) && !disabled;
    const Comp = asChild ? Slot : 'button';

    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : 'button'}
        data-state={state}
        aria-current={state === 'active' ? 'step' : undefined}
        disabled={asChild ? undefined : !navigable}
        onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
          onClick?.(event);
          if (navigable) onStepSelect?.(step);
        }}
        className={cn(
          'inline-flex items-center gap-3 rounded-md text-left transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
          navigable ? 'cursor-pointer' : 'cursor-default',
          className,
        )}
        {...props}
      />
    );
  },
);
StepperTrigger.displayName = 'StepperTrigger';

const stepperIndicatorVariants = cva(
  'inline-flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold transition-colors',
  {
    variants: {
      state: {
        active: 'border-primary bg-primary text-primary-foreground ring-2 ring-primary/30',
        completed: 'border-primary bg-primary text-primary-foreground',
        inactive: 'border-border bg-background text-muted-foreground',
      },
    },
    defaultVariants: { state: 'inactive' },
  },
);

export interface StepperIndicatorProps extends HTMLAttributes<HTMLSpanElement> {
  /** Override the auto content (defaults to a check when completed, else the 1-based step number). */
  children?: ReactNode;
}

export const StepperIndicator = forwardRef<HTMLSpanElement, StepperIndicatorProps>(
  ({ className, children, ...props }, ref) => {
    const { step, state } = useStepperItem();
    const showCheck = state === 'completed' && children === undefined;
    return (
      <span
        ref={ref}
        data-state={state}
        className={cn(stepperIndicatorVariants({ state }), className)}
        {...props}
      >
        {showCheck ? <Check className="size-4" aria-hidden="true" /> : (children ?? step + 1)}
      </span>
    );
  },
);
StepperIndicator.displayName = 'StepperIndicator';

const stepperSeparatorVariants = cva('shrink-0 rounded-full transition-colors', {
  variants: {
    orientation: {
      horizontal: 'mx-3 h-0.5 flex-1',
      vertical: 'my-1 ms-4 w-0.5 min-h-6 flex-1',
    },
    state: {
      completed: 'bg-primary',
      active: 'bg-border',
      inactive: 'bg-border',
    },
  },
  defaultVariants: { orientation: 'horizontal', state: 'inactive' },
});

export type StepperSeparatorProps = HTMLAttributes<HTMLDivElement> &
  Pick<VariantProps<typeof stepperSeparatorVariants>, never>;

export const StepperSeparator = forwardRef<HTMLDivElement, StepperSeparatorProps>(
  ({ className, ...props }, ref) => {
    const { orientation } = useStepperRoot();
    const { state } = useStepperItem();
    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-state={state}
        data-orientation={orientation}
        className={cn(stepperSeparatorVariants({ orientation, state }), className)}
        {...props}
      />
    );
  },
);
StepperSeparator.displayName = 'StepperSeparator';

export const StepperTitle = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const { state } = useStepperItem();
    return (
      <div
        ref={ref}
        data-state={state}
        className={cn(
          'text-sm font-medium leading-tight',
          state === 'inactive' ? 'text-muted-foreground' : 'text-foreground',
          className,
        )}
        {...props}
      />
    );
  },
);
StepperTitle.displayName = 'StepperTitle';

export const StepperDescription = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('text-xs text-muted-foreground', className)} {...props} />
  ),
);
StepperDescription.displayName = 'StepperDescription';

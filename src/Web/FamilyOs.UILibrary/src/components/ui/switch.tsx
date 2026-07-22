import * as SwitchPrimitive from '@radix-ui/react-switch';
import {
  forwardRef,
  useId,
  type ComponentPropsWithoutRef,
  type ElementRef,
  type ChangeEvent,
} from 'react';
import { cn } from '../../lib/utils';

// shadcn-style Switch built on @radix-ui/react-switch. Convenience props
// (label / description / size) and legacy `onChange(SyntheticEvent)` are
// preserved on the wrapper; Radix `onCheckedChange(boolean)` is also
// passed through.

const sizeClasses: Record<
  'sm' | 'md' | 'lg',
  { track: string; thumb: string; translate: string; text: string }
> = {
  sm: { track: 'h-4 w-7', thumb: 'size-3', translate: 'data-[state=checked]:translate-x-3', text: 'text-xs' },
  md: { track: 'h-5 w-9', thumb: 'size-4', translate: 'data-[state=checked]:translate-x-4', text: 'text-sm' },
  lg: { track: 'h-6 w-11', thumb: 'size-5', translate: 'data-[state=checked]:translate-x-5', text: 'text-base' },
};

// ----- Low-level primitives -----

const SwitchRoot = forwardRef<
  ElementRef<typeof SwitchPrimitive.Root>,
  ComponentPropsWithoutRef<typeof SwitchPrimitive.Root> & { size?: 'sm' | 'md' | 'lg' }
>(({ className, size = 'md', children, ...props }, ref) => {
  const sizes = sizeClasses[size];
  return (
    <SwitchPrimitive.Root
      ref={ref}
      className={cn(
        'peer relative inline-flex shrink-0 cursor-pointer items-center rounded-full bg-muted shadow-inner transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:ring-offset-1 focus-visible:ring-offset-background',
        'hover:bg-muted-foreground/30',
        'data-[state=checked]:bg-primary data-[state=checked]:hover:bg-primary/90',
        'disabled:cursor-not-allowed disabled:opacity-60',
        sizes.track,
        className,
      )}
      {...props}
    >
      {children ?? <SwitchThumb size={size} />}
    </SwitchPrimitive.Root>
  );
});
SwitchRoot.displayName = SwitchPrimitive.Root.displayName;

const SwitchThumb = forwardRef<
  ElementRef<typeof SwitchPrimitive.Thumb>,
  ComponentPropsWithoutRef<typeof SwitchPrimitive.Thumb> & { size?: 'sm' | 'md' | 'lg' }
>(({ className, size = 'md', ...props }, ref) => {
  const sizes = sizeClasses[size];
  return (
    <SwitchPrimitive.Thumb
      ref={ref}
      className={cn(
        'pointer-events-none absolute left-0.5 inline-block rounded-full bg-white shadow ring-1 ring-black/5 transition-transform duration-200 ease-out',
        sizes.thumb,
        sizes.translate,
        className,
      )}
      {...props}
    />
  );
});
SwitchThumb.displayName = SwitchPrimitive.Thumb.displayName;

// ----- Convenience API -----

export interface SwitchProps
  extends Omit<ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>, 'asChild' | 'onChange'> {
  label?: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg';
  /** Legacy event-style onChange — receives a synthetic-ish object with `target.checked`. */
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
}

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  (
    { label, description, size = 'md', className, id, disabled, onCheckedChange, onChange, ...props },
    ref,
  ) => {
    const reactId = useId();
    const switchId = id ?? `switch-${reactId}`;
    const sizes = sizeClasses[size];

    const handleCheckedChange = (next: boolean) => {
      onCheckedChange?.(next);
      if (onChange) {
        const fakeEvent = {
          target: { checked: next },
          currentTarget: { checked: next },
        } as unknown as ChangeEvent<HTMLInputElement>;
        onChange(fakeEvent);
      }
    };

    return (
      <label
        htmlFor={switchId}
        className={cn(
          'inline-flex items-center gap-3',
          sizes.text,
          disabled && 'cursor-not-allowed opacity-60',
          className,
        )}
      >
        <SwitchRoot
          ref={ref}
          id={switchId}
          size={size}
          disabled={disabled}
          onCheckedChange={handleCheckedChange}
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

Switch.displayName = 'Switch';

export { SwitchRoot, SwitchThumb };

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const inputWrapperVariants = cva(
  'flex items-center gap-2 rounded-md border border-input bg-background shadow-sm transition-[border-color,box-shadow] hover:border-ring/60 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30',
  {
    variants: {
      size: {
        sm: 'h-8 px-2.5 text-sm',
        md: 'h-10 px-3 text-sm',
        lg: 'h-12 px-4 text-base',
      },
      hasError: {
        true: 'border-destructive hover:border-destructive focus-within:border-destructive focus-within:ring-destructive/30',
        false: '',
      },
      isDisabled: {
        true: 'cursor-not-allowed bg-muted opacity-60 hover:border-input',
        false: '',
      },
    },
    defaultVariants: {
      size: 'md',
      hasError: false,
      isDisabled: false,
    },
  },
);

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>,
    Pick<VariantProps<typeof inputWrapperVariants>, 'size'> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    { label, error, hint, size, leftIcon, rightIcon, fullWidth, className, id, disabled, required, ...props },
    ref,
  ) => {
    const reactId = useId();
    const inputId = id ?? `input-${reactId}`;
    let describedBy: string | undefined;
    if (error) describedBy = `${inputId}-error`;
    else if (hint) describedBy = `${inputId}-hint`;

    return (
      <div className={cn('flex flex-col gap-1.5', fullWidth && 'w-full', className)}>
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium leading-none text-foreground">
            {label}
            {required && (
              <span aria-hidden="true" className="ml-0.5 text-destructive">
                *
              </span>
            )}
          </label>
        )}
        <div
          className={cn(
            inputWrapperVariants({ size, hasError: !!error, isDisabled: !!disabled }),
            fullWidth && 'w-full',
          )}
        >
          {leftIcon && <span className="text-muted-foreground">{leftIcon}</span>}
          <input
            ref={ref}
            id={inputId}
            className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed"
            disabled={disabled}
            required={required}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            aria-required={required ? true : undefined}
            {...props}
          />
          {rightIcon && <span className="text-muted-foreground">{rightIcon}</span>}
        </div>
        {error && (
          <span id={`${inputId}-error`} className="text-xs font-medium text-destructive">
            {error}
          </span>
        )}
        {hint && !error && (
          <span id={`${inputId}-hint`} className="text-xs text-muted-foreground">
            {hint}
          </span>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';

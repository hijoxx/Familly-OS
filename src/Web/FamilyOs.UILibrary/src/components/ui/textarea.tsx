import { forwardRef, useId, type TextareaHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  resize?: 'none' | 'vertical' | 'horizontal' | 'both';
  fullWidth?: boolean;
}

const resizeClasses: Record<NonNullable<TextareaProps['resize']>, string> = {
  none: 'resize-none',
  vertical: 'resize-y',
  horizontal: 'resize-x',
  both: 'resize',
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    { label, error, hint, resize = 'vertical', fullWidth, className, id, disabled, rows = 4, required, ...props },
    ref,
  ) => {
    const reactId = useId();
    const textareaId = id ?? `textarea-${reactId}`;
    let describedBy: string | undefined;
    if (error) describedBy = `${textareaId}-error`;
    else if (hint) describedBy = `${textareaId}-hint`;

    return (
      <div className={cn('flex flex-col gap-1.5', fullWidth && 'w-full', className)}>
        {label && (
          <label htmlFor={textareaId} className="text-sm font-medium leading-none text-foreground">
            {label}
            {required && (
              <span aria-hidden="true" className="ml-0.5 text-destructive">
                *
              </span>
            )}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          disabled={disabled}
          required={required}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          aria-required={required ? true : undefined}
          className={cn(
            'min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground shadow-sm transition-[border-color,box-shadow] hover:border-ring/60 focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60',
            error && 'border-destructive hover:border-destructive focus:border-destructive focus:ring-destructive/30',
            resizeClasses[resize],
            fullWidth && 'w-full',
          )}
          {...props}
        />
        {error && (
          <span id={`${textareaId}-error`} className="text-xs font-medium text-destructive">
            {error}
          </span>
        )}
        {hint && !error && (
          <span id={`${textareaId}-hint`} className="text-xs text-muted-foreground">
            {hint}
          </span>
        )}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';

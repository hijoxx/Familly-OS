import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  type ReactNode,
} from 'react';
import { cn } from '../../lib/utils';

export interface InputGroupProps {
  children: ReactNode;
  className?: string;
  leftAddon?: ReactNode;
  rightAddon?: ReactNode;
  leftElement?: ReactNode;
  rightElement?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  error?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
}

export const InputGroup = forwardRef<HTMLDivElement, InputGroupProps>(
  (
    {
      children,
      className,
      leftAddon,
      rightAddon,
      leftElement,
      rightElement,
      size = 'md',
      error = false,
      disabled = false,
      fullWidth = false,
    },
    ref,
  ) => {
    const enhancedChildren = Children.map(children, (child) => {
      if (isValidElement(child)) {
        return cloneElement(child as React.ReactElement<{ size?: string; disabled?: boolean }>, {
          size,
          disabled,
        });
      }
      return child;
    });

    return (
      <div
        ref={ref}
        data-state={error ? 'error' : undefined}
        className={cn(
          'inline-flex items-stretch rounded-md',
          // Strip the inner Input wrapper's left/right borders and rounding so we attach cleanly to addons.
          leftAddon && '[&_>div:nth-child(2)_>div]:rounded-l-none',
          rightAddon && '[&_>div:nth-last-child(2)_>div]:rounded-r-none',
          error && 'border-destructive',
          disabled && 'opacity-60',
          fullWidth && 'w-full',
          className,
        )}
      >
        {leftAddon && (
          <span
            className={cn(
              'inline-flex items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-sm font-medium text-muted-foreground',
              error && 'border-destructive',
            )}
          >
            {leftAddon}
          </span>
        )}
        <div className="relative flex min-w-0 flex-1 items-center">
          {leftElement && (
            <span className="pointer-events-none absolute left-3 z-10 text-muted-foreground">
              {leftElement}
            </span>
          )}
          <div className={cn('flex min-w-0 flex-1', leftElement && '[&_input]:pl-9', rightElement && '[&_input]:pr-9')}>
            {enhancedChildren}
          </div>
          {rightElement && (
            <span className="pointer-events-none absolute right-3 z-10 text-muted-foreground">
              {rightElement}
            </span>
          )}
        </div>
        {rightAddon && (
          <span
            className={cn(
              'inline-flex items-center rounded-r-md border border-l-0 border-input bg-muted px-3 text-sm font-medium text-muted-foreground',
              error && 'border-destructive',
            )}
          >
            {rightAddon}
          </span>
        )}
      </div>
    );
  },
);

InputGroup.displayName = 'InputGroup';

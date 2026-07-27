import { Slot } from '@radix-ui/react-slot';
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

const paddingClasses: Record<NonNullable<CardProps['padding']>, string> = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

const shadowClasses: Record<NonNullable<CardProps['shadow']>, string> = {
  none: '',
  sm: 'shadow-sm',
  md: 'shadow-md',
  lg: 'shadow-lg',
};

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  shadow?: 'none' | 'sm' | 'md' | 'lg';
  bordered?: boolean;
  hoverable?: boolean;
  asChild?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      children,
      header,
      footer,
      title,
      subtitle,
      actions,
      padding = 'md',
      shadow = 'sm',
      bordered = true,
      hoverable = false,
      asChild = false,
      className,
      ...props
    },
    ref,
  ) => {
    const hasHeader = header || title || subtitle || actions;
    const isInteractive = Boolean(props.onClick) && !asChild;
    const Comp = asChild ? Slot : 'div';
    const a11yProps = isInteractive
      ? {
          role: 'button' as const,
          tabIndex: 0,
          onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              (props.onClick as React.MouseEventHandler<HTMLDivElement> | undefined)?.(
                event as unknown as React.MouseEvent<HTMLDivElement>,
              );
            }
            props.onKeyDown?.(event);
          },
        }
      : {};
    return (
      <Comp
        ref={ref}
        className={cn(
          'rounded-lg bg-card text-card-foreground transition-[box-shadow,border-color,transform] duration-200',
          bordered && 'border border-border',
          shadowClasses[shadow],
          hoverable && 'hover:-translate-y-0.5 hover:border-border/80 hover:shadow-md',
          isInteractive && 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
          className,
        )}
        {...a11yProps}
        {...props}
      >
        {hasHeader && (
          <div className={cn('flex items-start justify-between gap-4 pb-3', paddingClasses[padding])}>
            {header ?? (
              <>
                <div className="min-w-0">
                  {title && <h3 className="text-base font-semibold leading-tight tracking-tight">{title}</h3>}
                  {subtitle && (
                    <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>
                  )}
                </div>
                {actions && <div className="shrink-0">{actions}</div>}
              </>
            )}
          </div>
        )}
        <div className={cn(paddingClasses[padding], hasHeader && 'pt-0')}>{children}</div>
        {footer && (
          <div className={cn('mt-3 border-t border-border pt-3', paddingClasses[padding])}>
            {footer}
          </div>
        )}
      </Comp>
    );
  },
);

Card.displayName = 'Card';

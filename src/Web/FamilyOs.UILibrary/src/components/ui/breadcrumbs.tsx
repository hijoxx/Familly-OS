import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  type AnchorHTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '../../lib/utils';

const sizeClasses: Record<NonNullable<BreadcrumbsProps['size']>, string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

export interface BreadcrumbsProps {
  children: ReactNode;
  separator?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  maxItems?: number;
  itemsBeforeCollapse?: number;
  itemsAfterCollapse?: number;
  className?: string;
}

export const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(
  (
    {
      children,
      separator,
      size = 'md',
      maxItems,
      itemsBeforeCollapse = 1,
      itemsAfterCollapse = 2,
      className,
    },
    ref,
  ) => {
    const childrenArray = Children.toArray(children).filter(isValidElement);
    const totalItems = childrenArray.length;

    const shouldCollapse = maxItems && totalItems > maxItems;
    let displayedChildren = childrenArray;

    if (shouldCollapse) {
      const before = childrenArray.slice(0, itemsBeforeCollapse);
      const after = childrenArray.slice(totalItems - itemsAfterCollapse);
      displayedChildren = [...before, <BreadcrumbEllipsis key="ellipsis" />, ...after];
    }

    const items = displayedChildren.map((child, index) => {
      const isLast = index === displayedChildren.length - 1;
      const itemKey = child.key ?? `crumb-${index}`;
      return (
        <li key={itemKey} className="inline-flex items-center gap-1">
          {cloneElement(child as React.ReactElement<Record<string, unknown>>, {
            'aria-current': isLast ? 'page' : undefined,
          })}
          {!isLast && (
            <span className="text-muted-foreground" aria-hidden="true">
              {separator ?? <DefaultSeparator />}
            </span>
          )}
        </li>
      );
    });

    return (
      <nav
        ref={ref}
        aria-label="Breadcrumb"
        className={cn('inline-flex', sizeClasses[size], className)}
      >
        <ol className="inline-flex flex-wrap items-center gap-1">{items}</ol>
      </nav>
    );
  },
);

Breadcrumbs.displayName = 'Breadcrumbs';

export interface BreadcrumbItemProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: ReactNode;
  href?: string;
  disabled?: boolean;
  icon?: ReactNode;
  'aria-current'?: 'page' | 'step' | 'location';
}

export const BreadcrumbItem = forwardRef<HTMLAnchorElement, BreadcrumbItemProps>(
  ({ children, href, disabled = false, icon, onClick, className, ...props }, ref) => {
    const isCurrent = props['aria-current'] === 'page';

    const content = (
      <>
        {icon && <span className="inline-flex shrink-0">{icon}</span>}
        <span>{children}</span>
      </>
    );

    if (isCurrent || !href) {
      return (
        <span
          className={cn(
            'inline-flex items-center gap-1',
            isCurrent ? 'font-medium text-foreground' : 'text-muted-foreground',
            disabled && 'cursor-not-allowed opacity-60',
            className,
          )}
          aria-current={props['aria-current']}
        >
          {content}
        </span>
      );
    }

    return (
      <a
        ref={ref}
        href={disabled ? undefined : href}
        className={cn(
          'inline-flex items-center gap-1 rounded-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline',
          disabled && 'pointer-events-none cursor-not-allowed opacity-60 hover:no-underline',
          className,
        )}
        onClick={disabled ? undefined : onClick}
        aria-disabled={disabled || undefined}
        {...props}
      >
        {content}
      </a>
    );
  },
);

BreadcrumbItem.displayName = 'BreadcrumbItem';

const BreadcrumbEllipsis = () => (
  <span className="px-1 text-muted-foreground" aria-hidden="true">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="5" cy="12" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="19" cy="12" r="2" />
    </svg>
  </span>
);

const DefaultSeparator = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="m9 18 6-6-6-6" />
  </svg>
);

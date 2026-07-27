import { forwardRef, type AnchorHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

const variantClasses: Record<NonNullable<NavbarProps['variant']>, string> = {
  default: 'bg-background border-b border-border',
  transparent: 'bg-transparent',
  dark: 'bg-foreground text-background border-b border-foreground',
};

export interface NavbarProps extends HTMLAttributes<HTMLElement> {
  brand?: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  variant?: 'default' | 'transparent' | 'dark';
  sticky?: boolean;
}

export interface NavItemProps extends Omit<AnchorHTMLAttributes<HTMLElement>, 'href'> {
  href?: string;
  active?: boolean;
  children: ReactNode;
}

const NavbarBase = forwardRef<HTMLElement, NavbarProps>(
  ({ brand, children, actions, variant = 'default', sticky = false, className, ...props }, ref) => (
    <nav
      ref={ref}
      className={cn(
        'w-full',
        variantClasses[variant],
        sticky && 'sticky top-0 z-30 backdrop-blur-sm',
        className,
      )}
      {...props}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4">
        {brand && <div className="shrink-0">{brand}</div>}
        {children && <div className="flex flex-1 items-center gap-1">{children}</div>}
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
    </nav>
  ),
);

NavbarBase.displayName = 'Navbar';

export const NavItem = forwardRef<HTMLElement, NavItemProps>(
  ({ href, active = false, children, onClick, className, ...props }, ref) => {
    const cls = cn(
      'inline-flex items-center rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
      active
        ? 'bg-accent text-accent-foreground'
        : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground',
      className,
    );

    if (href) {
      return (
        <a
          ref={ref as React.Ref<HTMLAnchorElement>}
          href={href}
          onClick={onClick}
          className={cls}
          aria-current={active ? 'page' : undefined}
          {...props}
        >
          {children}
        </a>
      );
    }

    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type="button"
        onClick={onClick}
        className={cls}
        aria-current={active ? 'page' : undefined}
      >
        {children}
      </button>
    );
  },
);

NavItem.displayName = 'NavItem';

export const Navbar = Object.assign(NavbarBase, { Item: NavItem });

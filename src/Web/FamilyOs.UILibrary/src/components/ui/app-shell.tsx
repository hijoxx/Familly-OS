import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

const maxWidthClasses: Record<NonNullable<AppShellProps['maxWidth']>, string> = {
  sm: 'max-w-3xl',
  md: 'max-w-5xl',
  lg: 'max-w-7xl',
  xl: 'max-w-[88rem]',
  full: 'max-w-full',
};

const paddingClasses: Record<NonNullable<AppShellProps['padding']>, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
  header: ReactNode;
  subHeader?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  skipLinkLabel?: string;
  contained?: boolean;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const AppShell = forwardRef<HTMLDivElement, AppShellProps>((
  {
    header,
    subHeader,
    children,
    footer,
    skipLinkLabel = 'Skip to content',
    contained = true,
    maxWidth = 'lg',
    padding = 'md',
    className,
    ...props
  },
  ref,
) => {
  const mainId = useId();

  return (
    <div
      ref={ref}
      className={cn('flex min-h-screen flex-col bg-background text-foreground', className)}
      {...props}
    >
      <a
        href={`#${mainId}`}
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        {skipLinkLabel}
      </a>

      <div>{header}</div>
      {subHeader && <div className="border-b border-border bg-muted/30">{subHeader}</div>}

      <main
        id={mainId}
        tabIndex={-1}
        className={cn(
          'flex-1 outline-none',
          contained && 'mx-auto w-full',
          contained && maxWidthClasses[maxWidth],
          paddingClasses[padding],
        )}
      >
        {children}
      </main>

      {footer && <footer className="border-t border-border bg-background">{footer}</footer>}
    </div>
  );
});

AppShell.displayName = 'AppShell';

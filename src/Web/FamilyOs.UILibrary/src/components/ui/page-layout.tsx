import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

const maxWidthClasses: Record<NonNullable<PageLayoutProps['maxWidth']>, string> = {
  sm: 'max-w-3xl',
  md: 'max-w-5xl',
  lg: 'max-w-7xl',
  xl: 'max-w-[88rem]',
  full: 'max-w-full',
};

const paddingClasses: Record<NonNullable<PageLayoutProps['padding']>, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export interface PageLayoutProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  subtitle?: string;
  headerActions?: ReactNode;
  sidebar?: ReactNode;
  children: ReactNode;
  sidebarPosition?: 'left' | 'right';
  showSidebar?: boolean;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const PageLayout = forwardRef<HTMLDivElement, PageLayoutProps>((
  {
    title,
    subtitle,
    headerActions,
    sidebar,
    children,
    sidebarPosition = 'left',
    showSidebar = true,
    className,
    maxWidth = 'full',
    padding = 'md',
    ...props
  },
  ref,
) => {
  const hasHeader = title || subtitle || headerActions;
  const hasSidebar = sidebar && showSidebar;

  return (
    <div
      ref={ref}
      className={cn(
        'mx-auto flex w-full gap-6',
        maxWidthClasses[maxWidth],
        paddingClasses[padding],
        hasSidebar && sidebarPosition === 'right' && 'flex-row-reverse',
        className,
      )}
      {...props}
    >
      {hasSidebar && (
        <aside className="w-64 shrink-0">{sidebar}</aside>
      )}

      <main className="flex-1 min-w-0">
        {hasHeader && (
          <header className="mb-6 flex items-start justify-between gap-4">
            <div className="min-w-0">
              {title && <h1 className="text-2xl font-semibold leading-tight">{title}</h1>}
              {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
            </div>
            {headerActions && <div className="shrink-0">{headerActions}</div>}
          </header>
        )}
        <div>{children}</div>
      </main>
    </div>
  );
});

PageLayout.displayName = 'PageLayout';

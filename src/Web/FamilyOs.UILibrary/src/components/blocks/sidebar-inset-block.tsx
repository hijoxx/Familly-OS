import { type ReactNode, useState } from 'react';
import { Sidebar, type SidebarSection } from '../ui/sidebar';
import { Breadcrumbs, BreadcrumbItem } from '../ui/breadcrumbs';
import { Separator } from '../ui/separator';
import { cn } from '../../lib/utils';

export interface SidebarInsetCrumb {
  label: string;
  href?: string;
}

export interface SidebarInsetBlockProps {
  brand?: ReactNode;
  sections: SidebarSection[];
  user?: { name: string; role: string; avatarUrl?: string };
  /** Breadcrumbs rendered in the header. */
  crumbs?: SidebarInsetCrumb[];
  /** Right-aligned header actions (e.g. user menu, search). */
  headerActions?: ReactNode;
  children: ReactNode;
  defaultCollapsed?: boolean;
  className?: string;
}

/**
 * Inset sidebar layout (à la shadcn "sidebar-03"): the main area is rounded,
 * elevated, and floats inside a tinted background. The header carries
 * breadcrumbs + actions.
 */
export function SidebarInsetBlock({
  brand,
  sections,
  user,
  crumbs,
  headerActions,
  children,
  defaultCollapsed = false,
  className,
}: Readonly<SidebarInsetBlockProps>) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  return (
    <div className={cn('flex h-svh w-full bg-secondary text-foreground', className)}>
      <Sidebar
        logo={brand}
        sections={sections}
        user={user}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        className="border-r-0 bg-secondary"
      />
      <div className="m-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-background shadow-sm">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4">
          {crumbs && crumbs.length > 0 && (
            <>
              <Breadcrumbs>
                {crumbs.map((c, i) => (
                  <BreadcrumbItem key={`${c.label}-${i}`} href={c.href}>
                    {c.label}
                  </BreadcrumbItem>
                ))}
              </Breadcrumbs>
              {headerActions && <Separator orientation="vertical" className="h-6" />}
            </>
          )}
          <div className="ml-auto flex items-center gap-2">{headerActions}</div>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto p-4">{children}</main>
      </div>
    </div>
  );
}

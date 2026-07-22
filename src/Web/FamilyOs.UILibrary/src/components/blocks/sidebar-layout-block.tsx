import { useState, type ReactNode } from 'react';
import { Sidebar, type SidebarSection } from '../ui/sidebar';
import { cn } from '../../lib/utils';

export interface SidebarLayoutBlockProps {
  brand?: ReactNode;
  sections: SidebarSection[];
  user?: { name: string; role: string; avatarUrl?: string };
  /** Header content rendered above the main area. */
  header?: ReactNode;
  /** Main content. */
  children: ReactNode;
  /** Whether the sidebar starts collapsed. */
  defaultCollapsed?: boolean;
  className?: string;
}

/**
 * Sidebar layout (à la shadcn "sidebar-02"): collapsible sidebar on the left,
 * fluid main column on the right with optional header bar.
 */
export function SidebarLayoutBlock({
  brand,
  sections,
  user,
  header,
  children,
  defaultCollapsed = false,
  className,
}: Readonly<SidebarLayoutBlockProps>) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  return (
    <div className={cn('flex h-svh w-full bg-background text-foreground', className)}>
      <Sidebar
        logo={brand}
        sections={sections}
        user={user}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        {header && (
          <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4">
            {header}
          </header>
        )}
        <main className="min-h-0 flex-1 overflow-y-auto p-4">{children}</main>
      </div>
    </div>
  );
}

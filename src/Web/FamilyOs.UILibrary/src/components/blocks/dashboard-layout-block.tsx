import { type ReactNode, useState } from 'react';
import { Sidebar, type SidebarSection } from '../ui/sidebar';
import { Breadcrumbs, BreadcrumbItem } from '../ui/breadcrumbs';
import { Separator } from '../ui/separator';
import { DesktopAppCta, type DesktopAppCtaProps } from '../ui/desktop-app-cta';
import { cn } from '../../lib/utils';

export interface DashboardCrumb {
  label: string;
  href?: string;
}

export interface DashboardLayoutBlockProps {
  brand?: ReactNode;
  sections: SidebarSection[];
  user?: { name: string; role: string; avatarUrl?: string };
  /** Sidebar CTA. Pass `false` to hide entirely. */
  sidebarCta?: DesktopAppCtaProps | false;
  crumbs?: DashboardCrumb[];
  /** Right-aligned actions in the header. */
  headerActions?: ReactNode;
  /** Optional toolbar rendered just under the header. */
  toolbar?: ReactNode;
  children: ReactNode;
  defaultCollapsed?: boolean;
  className?: string;
}

/**
 * Full dashboard scaffold — sidebar + header (crumbs + actions) + optional
 * toolbar + main canvas. The sidebar carries a CTA slot wired to
 * `DesktopAppCta` by default; pass `sidebarCta={false}` to suppress, or
 * override the copy/handlers for any product nudge.
 */
export function DashboardLayoutBlock({
  brand,
  sections,
  user,
  sidebarCta,
  crumbs,
  headerActions,
  toolbar,
  children,
  defaultCollapsed = false,
  className,
}: Readonly<DashboardLayoutBlockProps>) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const cta = sidebarCta === false ? null : <DesktopAppCta {...(sidebarCta ?? {})} />;
  return (
    <div className={cn('flex h-svh w-full bg-background text-foreground', className)}>
      <Sidebar
        logo={brand}
        sections={sections}
        user={user}
        footer={cta}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4">
          {crumbs && crumbs.length > 0 && (
            <Breadcrumbs>
              {crumbs.map((c, i) => (
                <BreadcrumbItem key={`${c.label}-${i}`} href={c.href}>
                  {c.label}
                </BreadcrumbItem>
              ))}
            </Breadcrumbs>
          )}
          <div className="ml-auto flex items-center gap-2">{headerActions}</div>
        </header>
        {toolbar && (
          <div className="flex shrink-0 items-center gap-2 border-b border-border px-4 py-2">
            {toolbar}
            <Separator orientation="vertical" className="h-4" />
          </div>
        )}
        <main className="min-h-0 flex-1 overflow-y-auto p-4">{children}</main>
      </div>
    </div>
  );
}

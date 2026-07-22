import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { Avatar } from './avatar';
import { cn } from '../../lib/utils';

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: ReactNode;
  href?: string;
  badge?: number;
  isActive?: boolean;
  onClick?: () => void;
}

export interface SidebarSection {
  title?: string;
  items: SidebarNavItem[];
}

export interface SidebarProps extends HTMLAttributes<HTMLElement> {
  logo?: ReactNode;
  sections: SidebarSection[];
  user?: {
    name: string;
    role: string;
    avatarUrl?: string;
  };
  /**
   * Slot rendered between the nav and the user block. Hidden when the sidebar
   * is collapsed. Typical use: a CTA card promoting the desktop app, a "Pro"
   * upgrade pitch, or a release-notes nudge.
   */
  footer?: ReactNode;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const Sidebar = forwardRef<HTMLElement, SidebarProps>((
  { logo, sections, user, footer, collapsed = false, onToggleCollapse, className, ...props },
  ref,
) => {
  return (
    <aside
      ref={ref}
      {...props}
      className={cn(
        'flex h-full flex-col border-r border-border bg-background',
        collapsed ? 'w-16' : 'w-64',
        'transition-[width] duration-200',
        className,
      )}
    >
      <div className="flex h-14 items-center justify-between border-b border-border px-3">
        {logo && <div className={cn(collapsed && 'sr-only')}>{logo}</div>}
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Toggle sidebar"
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <line x1="9" y1="3" x2="9" y2="21" />
            </svg>
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3">
        {sections.map((section, sectionIndex) => (
          <div key={section.title ?? `section-${sectionIndex}`} className="mb-4">
            {section.title && !collapsed && (
              <h3 className="mb-1 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {section.title}
              </h3>
            )}
            <ul className="flex flex-col gap-0.5">
              {section.items.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href ?? '#'}
                    title={collapsed ? item.label : undefined}
                    onClick={(e) => {
                      if (item.onClick) {
                        e.preventDefault();
                        item.onClick();
                      }
                    }}
                    className={cn(
                      'group flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium transition-colors',
                      item.isActive
                        ? 'bg-accent text-accent-foreground'
                        : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                    )}
                  >
                    <span className="inline-flex size-5 shrink-0 items-center justify-center">
                      {item.icon}
                    </span>
                    {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                    {!collapsed && item.badge !== undefined && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                        {item.badge}
                      </span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {footer && !collapsed && (
        <div className="border-t border-border p-3">{footer}</div>
      )}

      {user && (
        <div className="flex items-center gap-3 border-t border-border p-3">
          <Avatar name={user.name} src={user.avatarUrl} size="md" />
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.role}</p>
            </div>
          )}
        </div>
      )}
    </aside>
  );
});

Sidebar.displayName = 'Sidebar';

import { AnimatePresence, motion } from 'motion/react';
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface NotificationItem {
  id: string;
  title: string;
  description?: string;
  icon?: ReactNode;
  /** Optional CTA / actions. */
  actions?: ReactNode;
}

export interface NotificationListProps extends HTMLAttributes<HTMLUListElement> {
  items: NotificationItem[];
  /** Position of the stack. */
  side?: 'top' | 'bottom';
}

export const NotificationList = forwardRef<HTMLUListElement, NotificationListProps>(
  ({ items, side = 'top', className, ...props }, ref) => (
    <ul
      ref={ref}
      className={cn(
        'flex w-full max-w-sm flex-col gap-2',
        side === 'top' ? 'origin-top' : 'origin-bottom',
        className,
      )}
      aria-live="polite"
      {...props}
    >
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <motion.li
            key={item.id}
            layout
            initial={{ opacity: 0, y: side === 'top' ? -16 : 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, x: 24 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            className="rounded-md border border-border bg-card p-3 text-card-foreground shadow-sm"
          >
            <div className="flex items-start gap-3">
              {item.icon && (
                <span className="mt-0.5 shrink-0 text-muted-foreground">{item.icon}</span>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{item.title}</p>
                {item.description && (
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                )}
              </div>
              {item.actions && <div className="shrink-0">{item.actions}</div>}
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  ),
);

NotificationList.displayName = 'NotificationList';

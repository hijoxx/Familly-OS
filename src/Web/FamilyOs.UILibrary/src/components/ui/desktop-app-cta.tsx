import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { Button } from './button';
import { cn } from '../../lib/utils';

export interface DesktopAppCtaProps extends HTMLAttributes<HTMLElement> {
  /** Heading line (default: "Get the desktop app"). */
  title?: string;
  /** Supporting body copy. */
  description?: string;
  /** Primary CTA label. */
  primaryLabel?: string;
  /** Primary CTA href or click handler. */
  primaryHref?: string;
  onPrimaryClick?: () => void;
  /** Secondary CTA (optional, e.g. "Learn more"). */
  secondaryLabel?: string;
  secondaryHref?: string;
  onSecondaryClick?: () => void;
  /** Optional icon shown in the corner. */
  icon?: ReactNode;
  /** Variant — `accent` = gradient-tinted card (default), `flat` = plain card. */
  variant?: 'accent' | 'flat';
  /** Dismiss button hook. */
  onDismiss?: () => void;
  className?: string;
}

/**
 * Compact CTA card designed to fit in a Sidebar footer (or anywhere else).
 * Promotes downloading the FamilyOs Desktop ingestion app — but the copy is fully
 * overridable so the same component can pitch any product nudge.
 */
export const DesktopAppCta = forwardRef<HTMLElement, DesktopAppCtaProps>((
  {
    title = 'Get the desktop app',
    description = 'Sync your documents automatically — no copy-paste.',
    primaryLabel = 'Download',
    primaryHref,
    onPrimaryClick,
    secondaryLabel,
    secondaryHref,
    onSecondaryClick,
    icon,
    variant = 'accent',
    onDismiss,
    className,
    ...props
  },
  ref,
) => {
  return (
    <aside
      ref={ref}
      {...props}
      className={cn(
        'relative flex flex-col gap-2 rounded-md border p-3 text-sm',
        variant === 'accent'
          ? 'border-primary/30 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent'
          : 'border-border bg-card',
        className,
      )}
      role="complementary"
    >
      <header className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          {icon && <span className="shrink-0 text-primary">{icon}</span>}
          <h4 className="font-semibold leading-tight">{title}</h4>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss"
            className="-mr-1 -mt-1 inline-flex size-5 items-center justify-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </header>
      <p className="text-xs text-muted-foreground">{description}</p>
      <div className="mt-1 flex items-center gap-2">
        {primaryHref ? (
          <a
            href={primaryHref}
            className="inline-flex h-8 items-center justify-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {primaryLabel}
          </a>
        ) : (
          <Button variant="primary" size="sm" onClick={onPrimaryClick}>
            {primaryLabel}
          </Button>
        )}
        {secondaryLabel && (
          secondaryHref ? (
            <a
              href={secondaryHref}
              className="inline-flex h-8 items-center justify-center rounded-md px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              {secondaryLabel}
            </a>
          ) : (
            <Button variant="ghost" size="sm" onClick={onSecondaryClick}>
              {secondaryLabel}
            </Button>
          )
        )}
      </div>
    </aside>
  );
});

DesktopAppCta.displayName = 'DesktopAppCta';

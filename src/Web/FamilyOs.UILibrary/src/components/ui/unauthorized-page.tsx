import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

export type UnauthorizedKind = 401 | 403;

export interface UnauthorizedPageProps extends HTMLAttributes<HTMLDivElement> {
  kind: UnauthorizedKind;
  title: string;
  description?: string;
  context?: string;
  primaryAction?: ReactNode;
  secondaryAction?: ReactNode;
}

function LockIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 018 0v3" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 3l8 3v6c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V6l8-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

export const UnauthorizedPage = forwardRef<HTMLDivElement, UnauthorizedPageProps>(
  ({ kind, title, description, context, primaryAction, secondaryAction, className, ...props }, ref) => (
    <div
      ref={ref}
      role="alert"
      aria-labelledby="unauthorized-title"
      className={cn(
        'mx-auto flex max-w-md flex-col items-center py-16 text-center',
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          'mb-5 flex size-16 items-center justify-center rounded-full ring-1 ring-inset',
          kind === 401
            ? 'bg-info-subtle text-info-strong ring-info/20'
            : 'bg-warning-subtle text-warning-strong ring-warning/20',
        )}
        aria-hidden="true"
      >
        {kind === 401 ? <LockIcon /> : <ShieldIcon />}
      </div>
      <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">{kind}</p>
      <h1 id="unauthorized-title" className="mt-1.5 text-2xl font-semibold tracking-tight">
        {title}
      </h1>
      {description && <p className="mt-2 text-sm text-muted-foreground">{description}</p>}
      {context && <p className="mt-1 text-xs text-muted-foreground">{context}</p>}
      {(primaryAction || secondaryAction) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {primaryAction}
          {secondaryAction}
        </div>
      )}
    </div>
  ),
);

UnauthorizedPage.displayName = 'UnauthorizedPage';

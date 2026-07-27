import { type FormEvent, type ReactNode, useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Checkbox } from '../ui/checkbox';
import { cn } from '../../lib/utils';

export interface LoginBlockProps {
  /** Heading text. */
  title?: string;
  /** Smaller text under the heading. */
  description?: string;
  /** Brand mark (text + logo) rendered above the title. */
  brand?: ReactNode;
  /** OAuth providers. Each renders as a button above the divider. */
  oauthProviders?: Array<{ id: string; label: string; icon?: ReactNode; onClick?: () => void }>;
  /** Whether to show the "remember me" checkbox. */
  showRememberMe?: boolean;
  /** Whether to show the "forgot password" link. */
  showForgotPassword?: boolean;
  /** Footer slot ("don't have an account? Sign up"). */
  footer?: ReactNode;
  /** Background image / illustration on the right column. Hidden on mobile. */
  illustration?: ReactNode;
  /** Submit handler. Called with email + password + remember flag. */
  onSubmit?: (values: { email: string; password: string; remember: boolean }) => void;
  /** Submit button label. */
  submitLabel?: string;
  /** Disable the form (e.g. while submitting). */
  loading?: boolean;
  className?: string;
}

export function LoginBlock({
  title = 'Welcome back',
  description = 'Sign in to your account to continue.',
  brand,
  oauthProviders,
  showRememberMe = true,
  showForgotPassword = true,
  footer,
  illustration,
  onSubmit,
  submitLabel = 'Sign in',
  loading = false,
  className,
}: Readonly<LoginBlockProps>) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit?.({ email, password, remember });
  };

  return (
    <div className={cn('grid min-h-svh w-full lg:grid-cols-2', className)}>
      <div className="flex flex-col gap-6 p-6 md:p-10">
        {brand && <div>{brand}</div>}
        <div className="flex flex-1 items-center justify-center">
          <form className="flex w-full max-w-sm flex-col gap-6" onSubmit={handleSubmit}>
            <header className="flex flex-col gap-1.5 text-center">
              <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
              {description && (
                <p className="text-sm text-muted-foreground">{description}</p>
              )}
            </header>

            {oauthProviders && oauthProviders.length > 0 && (
              <>
                <div className="flex flex-col gap-2">
                  {oauthProviders.map((p) => (
                    <Button
                      key={p.id}
                      type="button"
                      variant="outline"
                      onClick={p.onClick}
                      disabled={loading}
                      className="w-full"
                    >
                      {p.icon && <span className="mr-2">{p.icon}</span>}
                      {p.label}
                    </Button>
                  ))}
                </div>
                <div className="relative text-center text-xs uppercase">
                  <span className="absolute inset-0 top-1/2 h-px bg-border" aria-hidden="true" />
                  <span className="relative bg-background px-2 text-muted-foreground">or</span>
                </div>
              </>
            )}

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="login-email">Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="login-password">Password</Label>
                  {showForgotPassword && (
                    <a href="#" className="text-xs text-muted-foreground underline-offset-2 hover:underline">
                      Forgot password?
                    </a>
                  )}
                </div>
                <Input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
              </div>
              {showRememberMe && (
                <Checkbox
                  label="Remember me on this device"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  disabled={loading}
                />
              )}
            </div>

            <Button type="submit" variant="primary" disabled={loading} isLoading={loading}>
              {submitLabel}
            </Button>

            {footer && (
              <div className="text-center text-sm text-muted-foreground">{footer}</div>
            )}
          </form>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-muted lg:block">
        {illustration ?? (
          <>
            <div className="absolute inset-0 bg-gradient-to-br from-primary/25 via-primary/5 to-background" />
            <div
              aria-hidden="true"
              className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-32 -left-16 h-72 w-72 rounded-full bg-secondary/30 blur-3xl"
            />
          </>
        )}
      </div>
    </div>
  );
}

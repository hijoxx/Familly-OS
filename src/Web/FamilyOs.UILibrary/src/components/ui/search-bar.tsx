import { forwardRef, useId, useRef, useState, type FormEvent, type FormHTMLAttributes } from 'react';
import { Icon } from './icon';
import { cn } from '../../lib/utils';

export type SearchBarVariant = 'hero' | 'default' | 'compact';

export interface SearchBarProps
  extends Omit<FormHTMLAttributes<HTMLFormElement>, 'defaultValue' | 'onChange' | 'onSubmit'> {
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  label?: string;
  submitLabel?: string;
  variant?: SearchBarVariant;
  autoFocus?: boolean;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
}

const variantClasses: Record<SearchBarVariant, string> = {
  hero: 'h-14 rounded-full px-5 text-base',
  default: 'h-11 rounded-lg px-4 text-sm',
  compact: 'h-9 rounded-md px-3 text-sm',
};

export const SearchBar = forwardRef<HTMLFormElement, SearchBarProps>((
  {
    value,
    defaultValue = '',
    placeholder = 'Rechercher…',
    label = 'Recherche',
    submitLabel,
    variant = 'default',
    autoFocus,
    onChange,
    onSubmit,
    className,
    ...props
  },
  ref,
) => {
  const inputId = useId();
  const [internal, setInternal] = useState(defaultValue);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const isControlled = value !== undefined;
  const current = isControlled ? value : internal;

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value;
    if (!isControlled) setInternal(next);
    onChange?.(next);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = (current ?? '').trim();
    if (!trimmed) return;
    onSubmit?.(trimmed);
  };

  return (
    <form
      ref={ref}
      role="search"
      onSubmit={handleSubmit}
      {...props}
      className={cn(
        'flex w-full items-center gap-2 border border-input bg-background text-foreground shadow-sm transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30',
        variantClasses[variant],
        className,
      )}
    >
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <span className="text-muted-foreground" aria-hidden="true">
        <Icon name="search" size={variant === 'compact' ? 'sm' : 'md'} />
      </span>
      <input
        ref={inputRef}
        id={inputId}
        type="search"
        placeholder={placeholder}
        value={current}
        onChange={handleChange}
        autoFocus={autoFocus}
        className="flex-1 border-0 bg-transparent p-0 placeholder:text-muted-foreground focus:outline-none focus:ring-0 focus-visible:shadow-none [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
      />
      {current && (
        <button
          type="button"
          onClick={() => {
            if (!isControlled) setInternal('');
            onChange?.('');
            inputRef.current?.focus();
          }}
          aria-label="Clear search"
          className="inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      )}
      {submitLabel && (
        <button
          type="submit"
          className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground hover:bg-primary/90"
        >
          {submitLabel}
        </button>
      )}
    </form>
  );
});

SearchBar.displayName = 'SearchBar';

import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const kbdVariants = cva(
  'inline-flex items-center justify-center font-mono font-medium leading-none',
  {
    variants: {
      size: {
        sm: 'h-5 min-w-5 rounded px-1 text-[10px]',
        md: 'h-6 min-w-6 rounded-md px-1.5 text-xs',
        lg: 'h-7 min-w-7 rounded-md px-2 text-sm',
      },
      variant: {
        default: 'border border-border bg-muted text-muted-foreground shadow-sm',
        outline: 'border border-border bg-transparent text-foreground',
        ghost: 'bg-muted/60 text-muted-foreground',
      },
    },
    defaultVariants: { size: 'md', variant: 'default' },
  },
);

export interface KbdProps
  extends HTMLAttributes<HTMLElement>,
    VariantProps<typeof kbdVariants> {
  children: ReactNode;
}

export const Kbd = forwardRef<HTMLElement, KbdProps>(
  ({ children, size, variant, className, ...props }, ref) => (
    <kbd ref={ref} className={cn(kbdVariants({ size, variant }), className)} {...props}>
      {children}
    </kbd>
  ),
);

Kbd.displayName = 'Kbd';

export const KeySymbols = {
  command: '⌘',
  cmd: '⌘',
  ctrl: 'Ctrl',
  control: 'Ctrl',
  alt: 'Alt',
  option: '⌥',
  opt: '⌥',
  shift: '⇧',
  enter: '↵',
  return: '↵',
  tab: '⇥',
  backspace: '⌫',
  delete: '⌦',
  escape: 'Esc',
  esc: 'Esc',
  space: '␣',
  up: '↑',
  down: '↓',
  left: '←',
  right: '→',
  capsLock: '⇪',
  fn: 'fn',
} as const;

export type KeySymbol = keyof typeof KeySymbols;

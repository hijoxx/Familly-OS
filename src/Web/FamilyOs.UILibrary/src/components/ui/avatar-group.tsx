import { motion } from 'motion/react';
import { Children, forwardRef, type ReactElement, type ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { Avatar, type AvatarSize } from './avatar';

export interface AvatarGroupProps {
  /** Avatars to stack — typically `<Avatar />`. */
  children: ReactNode;
  /** Max visible avatars before collapsing into "+N". */
  max?: number;
  /** Negative overlap as a Tailwind class (e.g. "-space-x-2"). */
  spacing?: string;
  /** Spread on hover (animate-ui signature behavior). */
  spreadOnHover?: boolean;
  /** Size of the "+N" overflow tile — should match the avatars inside. */
  overflowSize?: AvatarSize;
  className?: string;
}

const overflowSizeClasses: Record<AvatarSize, string> = {
  xs: 'size-6 text-[10px]',
  sm: 'size-8 text-xs',
  md: 'size-10 text-xs',
  lg: 'size-12 text-sm',
  xl: 'size-16 text-base',
};

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(
  (
    {
      children,
      max,
      spacing = '-space-x-2',
      spreadOnHover = true,
      overflowSize = 'sm',
      className,
    },
    ref,
  ) => {
    const arr = Children.toArray(children) as ReactElement[];
    const visible = max ? arr.slice(0, max) : arr;
    const hidden = max && arr.length > max ? arr.length - max : 0;

    return (
      <motion.div
        ref={ref}
        className={cn('group flex items-center', spacing, className)}
        whileHover={spreadOnHover ? 'spread' : undefined}
        role="group"
      >
        {visible.map((child, i) => (
          <motion.div
            key={i}
            className="relative ring-2 ring-card rounded-full"
            variants={spreadOnHover ? { initial: { x: 0 }, spread: { x: i * 8 } } : undefined}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          >
            {child}
          </motion.div>
        ))}
        {hidden > 0 && (
          <span
            className={cn(
              'relative inline-flex items-center justify-center rounded-full bg-muted font-medium text-muted-foreground ring-2 ring-card',
              overflowSizeClasses[overflowSize],
            )}
            aria-label={`${hidden} more`}
          >
            +{hidden}
          </span>
        )}
      </motion.div>
    );
  },
);

AvatarGroup.displayName = 'AvatarGroup';

export { Avatar };

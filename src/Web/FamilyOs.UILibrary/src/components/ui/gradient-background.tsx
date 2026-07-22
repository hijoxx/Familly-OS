import { motion } from 'motion/react';
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface GradientBackgroundProps extends HTMLAttributes<HTMLDivElement> {
  /** CSS color stops. Length ≥ 2 required. Defaults to brand tokens. */
  colors?: string[];
  /** Animation duration in seconds. */
  duration?: number;
  children?: ReactNode;
}

const DEFAULT_COLORS = [
  'var(--color-primary)',
  'var(--color-primary-hover)',
  'var(--color-warning)',
  'var(--color-accent)',
];

export const GradientBackground = forwardRef<HTMLDivElement, GradientBackgroundProps>(
  ({ colors = DEFAULT_COLORS, duration = 12, children, className, ...props }, ref) => {
    const gradient = `linear-gradient(135deg, ${colors.join(', ')})`;
    return (
      <div ref={ref} className={cn('relative isolate overflow-hidden', className)} {...props}>
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{ background: gradient, backgroundSize: '300% 300%' }}
          animate={{
            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
          }}
          transition={{ duration, ease: 'easeInOut', repeat: Infinity }}
        />
        {children}
      </div>
    );
  },
);

GradientBackground.displayName = 'GradientBackground';

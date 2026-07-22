import { motion } from 'motion/react';
import { forwardRef, useMemo, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface StarsBackgroundProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color'> {
  /** Number of stars to render. */
  count?: number;
  /** Star color (defaults to currentColor). */
  color?: string;
  children?: ReactNode;
}

interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
}

function makeStars(count: number, seed = 1): Star[] {
  let s = seed;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: rand() * 100,
    y: rand() * 100,
    size: 1 + rand() * 1.5,
    delay: rand() * 4,
    duration: 2 + rand() * 3,
  }));
}

export const StarsBackground = forwardRef<HTMLDivElement, StarsBackgroundProps>(
  ({ count = 80, color = 'currentColor', children, className, ...props }, ref) => {
  const stars = useMemo(() => makeStars(count), [count]);
  return (
    <div ref={ref} className={cn('relative isolate overflow-hidden', className)} {...props}>
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {stars.map((star) => (
          <motion.span
            key={star.id}
            className="absolute rounded-full"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: star.size,
              height: star.size,
              background: color,
            }}
            initial={{ opacity: 0.2 }}
            animate={{ opacity: [0.2, 1, 0.2] }}
            transition={{
              duration: star.duration,
              delay: star.delay,
              ease: 'easeInOut',
              repeat: Infinity,
            }}
          />
        ))}
      </div>
      {children}
    </div>
  );
});

StarsBackground.displayName = 'StarsBackground';

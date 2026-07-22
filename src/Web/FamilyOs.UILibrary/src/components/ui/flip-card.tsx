import { motion } from 'motion/react';
import { forwardRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface FlipCardProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  front: ReactNode;
  back: ReactNode;
  /** Trigger - 'hover' (default) flips on mouse, 'click' on activation. */
  trigger?: 'hover' | 'click';
  /** Animation axis. */
  axis?: 'x' | 'y';
}

export const FlipCard = forwardRef<HTMLButtonElement, FlipCardProps>((
  { front, back, trigger = 'hover', axis = 'y', className, ...props },
  ref,
) => {
  const [flipped, setFlipped] = useState(false);
  const rotateProp = axis === 'y' ? 'rotateY' : 'rotateX';
  const target = flipped ? 180 : 0;

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => trigger === 'click' && setFlipped((f) => !f)}
      onMouseEnter={() => trigger === 'hover' && setFlipped(true)}
      onMouseLeave={() => trigger === 'hover' && setFlipped(false)}
      onFocus={() => trigger === 'hover' && setFlipped(true)}
      onBlur={() => trigger === 'hover' && setFlipped(false)}
      className={cn('group relative block', className)}
      style={{ perspective: 1000 }}
      aria-pressed={trigger === 'click' ? flipped : undefined}
      {...props}
    >
      <motion.div
        className="relative size-full"
        animate={{ [rotateProp]: target }}
        transition={{ duration: 0.55, ease: 'easeInOut' }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div
          className="absolute inset-0 size-full"
          style={{ backfaceVisibility: 'hidden' }}
        >
          {front}
        </div>
        <div
          className="absolute inset-0 size-full"
          style={{ backfaceVisibility: 'hidden', transform: `${rotateProp}(180deg)` }}
        >
          {back}
        </div>
      </motion.div>
    </button>
  );
});

FlipCard.displayName = 'FlipCard';

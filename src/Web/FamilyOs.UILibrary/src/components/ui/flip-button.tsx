import { motion } from 'motion/react';
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { buttonVariants } from './button-variants';
import { type VariantProps } from 'class-variance-authority';

export interface FlipButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Front content (default state). */
  front: ReactNode;
  /** Back content (hover state). */
  back: ReactNode;
}

export const FlipButton = forwardRef<HTMLButtonElement, FlipButtonProps>(
  ({ className, variant, size, front, back, ...props }, ref) => (
    <motion.button
      ref={ref}
      whileHover="hovered"
      initial="rest"
      animate="rest"
      style={{ perspective: 800 }}
      className={cn(
        // Variant gives intrinsic min sizing; transparent host so flip faces paint.
        buttonVariants({ variant, size }),
        'relative isolate bg-transparent p-0 text-transparent shadow-none hover:bg-transparent',
        className,
      )}
      {...(props as React.ComponentProps<typeof motion.button>)}
    >
      <motion.span
        className="inline-grid"
        variants={{ rest: { rotateX: 0 }, hovered: { rotateX: 180 } }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <span
          className={cn(
            'col-start-1 row-start-1 flex items-center justify-center rounded-md',
            buttonVariants({ variant, size }),
          )}
          style={{ backfaceVisibility: 'hidden' }}
        >
          {front}
        </span>
        <span
          className={cn(
            'col-start-1 row-start-1 flex items-center justify-center rounded-md',
            buttonVariants({ variant, size }),
          )}
          style={{ backfaceVisibility: 'hidden', transform: 'rotateX(180deg)' }}
        >
          {back}
        </span>
      </motion.span>
    </motion.button>
  ),
);
FlipButton.displayName = 'FlipButton';

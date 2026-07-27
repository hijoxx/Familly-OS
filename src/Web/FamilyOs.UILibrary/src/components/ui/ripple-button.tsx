import { motion, AnimatePresence } from 'motion/react';
import {
  forwardRef,
  useState,
  type ButtonHTMLAttributes,
  type MouseEvent,
} from 'react';
import { cn } from '../../lib/utils';
import { buttonVariants } from './button-variants';
import { type VariantProps } from 'class-variance-authority';

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

export interface RippleButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  rippleColor?: string;
}

let rippleSeq = 0;

export const RippleButton = forwardRef<HTMLButtonElement, RippleButtonProps>(
  ({ className, variant, size, rippleColor, children, onClick, ...props }, ref) => {
    const [ripples, setRipples] = useState<Ripple[]>([]);
    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2;
      const ripple: Ripple = {
        id: ++rippleSeq,
        x: event.clientX - rect.left - size / 2,
        y: event.clientY - rect.top - size / 2,
        size,
      };
      setRipples((prev) => [...prev, ripple]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== ripple.id));
      }, 600);
      onClick?.(event);
    };
    return (
      <button
        ref={ref}
        onClick={handleClick}
        className={cn(buttonVariants({ variant, size }), 'relative overflow-hidden', className)}
        {...props}
      >
        <span className="relative z-10">{children}</span>
        <AnimatePresence>
          {ripples.map((r) => (
            <motion.span
              key={r.id}
              initial={{ opacity: 0.35, scale: 0 }}
              animate={{ opacity: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="absolute rounded-full"
              style={{
                left: r.x,
                top: r.y,
                width: r.size,
                height: r.size,
                background: rippleColor ?? 'rgba(255,255,255,0.6)',
                pointerEvents: 'none',
              }}
            />
          ))}
        </AnimatePresence>
      </button>
    );
  },
);
RippleButton.displayName = 'RippleButton';

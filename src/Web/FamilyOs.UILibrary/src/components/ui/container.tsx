import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

const containerVariants = cva('w-full', {
  variants: {
    size: {
      sm: 'max-w-2xl',
      md: 'max-w-4xl',
      lg: 'max-w-6xl',
      xl: 'max-w-7xl',
      full: 'max-w-full',
    },
    centered: { true: 'mx-auto', false: '' },
    padding: { true: 'px-4 sm:px-6 lg:px-8', false: '' },
  },
  defaultVariants: { size: 'lg', centered: true, padding: true },
});

export type ContainerSize = NonNullable<VariantProps<typeof containerVariants>['size']>;

export interface ContainerProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof containerVariants> {
  children: ReactNode;
}

export const Container = forwardRef<HTMLDivElement, ContainerProps>(
  ({ children, size, centered, padding, className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(containerVariants({ size, centered, padding }), className)}
      {...props}
    >
      {children}
    </div>
  ),
);

Container.displayName = 'Container';

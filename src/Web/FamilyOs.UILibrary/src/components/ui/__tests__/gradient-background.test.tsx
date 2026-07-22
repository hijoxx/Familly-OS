import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GradientBackground } from '../gradient-background';

describe('GradientBackground', () => {
  it('renders its children', () => {
    render(
      <GradientBackground>
        <p>Foreground</p>
      </GradientBackground>,
    );
    expect(screen.getByText('Foreground')).toBeInTheDocument();
  });

  it('applies the base layout classes', () => {
    const { container } = render(
      <GradientBackground>
        <p>x</p>
      </GradientBackground>,
    );
    const el = container.firstChild as HTMLElement;
    expect(el).toHaveClass('relative');
    expect(el).toHaveClass('overflow-hidden');
  });

  it('merges a custom className', () => {
    const { container } = render(
      <GradientBackground className="custom-class">
        <p>x</p>
      </GradientBackground>,
    );
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('uses the provided colors in the background gradient', () => {
    const { container } = render(
      <GradientBackground colors={['#ff0000', '#00ff00']}>
        <p>x</p>
      </GradientBackground>,
    );
    const inner = container.querySelector('[aria-hidden="true"]') as HTMLElement;
    expect(inner.style.background).toContain('#ff0000');
    expect(inner.style.background).toContain('#00ff00');
  });
});

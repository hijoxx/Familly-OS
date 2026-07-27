import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StarsBackground } from '../stars-background';

describe('StarsBackground', () => {
  it('renders its children', () => {
    render(
      <StarsBackground>
        <p>Foreground</p>
      </StarsBackground>,
    );
    expect(screen.getByText('Foreground')).toBeInTheDocument();
  });

  it('renders the requested number of stars', () => {
    const { container } = render(<StarsBackground count={5} />);
    const stars = container.querySelectorAll('[aria-hidden="true"] > span');
    expect(stars.length).toBe(5);
  });

  it('applies the base layout classes', () => {
    const { container } = render(<StarsBackground />);
    const el = container.firstChild as HTMLElement;
    expect(el).toHaveClass('relative');
    expect(el).toHaveClass('overflow-hidden');
  });

  it('merges a custom className', () => {
    const { container } = render(<StarsBackground className="custom-class" />);
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('applies the provided color to stars', () => {
    const { container } = render(<StarsBackground count={2} color="red" />);
    const star = container.querySelector('[aria-hidden="true"] > span') as HTMLElement;
    expect(star.style.background).toBe('red');
  });
});

import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Icon } from '../icon';

describe('Icon', () => {
  it('renders an svg element', () => {
    const { container } = render(<Icon name="search" />);
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
  });

  it('applies the requested size class', () => {
    const { container } = render(<Icon name="check" size="xl" />);
    expect(container.querySelector('svg')).toHaveClass('size-8');
  });

  it('uses the provided color for the stroke', () => {
    const { container } = render(<Icon name="x" color="red" />);
    expect(container.querySelector('svg')).toHaveAttribute('stroke', 'red');
  });

  it('merges a custom className', () => {
    const { container } = render(<Icon name="plus" className="custom-class" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveClass('custom-class');
    expect(svg?.className.baseVal).toMatch(/inline-block/);
  });
});

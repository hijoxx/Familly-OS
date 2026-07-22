import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Badge } from '../badge';

describe('Badge', () => {
  it('renders its children', () => {
    render(<Badge>New</Badge>);
    expect(screen.getByText('New')).toBeInTheDocument();
  });

  it('applies the requested variant class', () => {
    render(<Badge variant="success">Done</Badge>);
    expect(screen.getByText('Done')).toHaveClass('text-success-strong');
  });

  it('applies the requested size class', () => {
    render(<Badge size="sm">Small</Badge>);
    expect(screen.getByText('Small')).toHaveClass('text-xs');
  });

  it('merges a custom className with the variant classes', () => {
    render(<Badge className="custom-class">Tag</Badge>);
    const el = screen.getByText('Tag');
    expect(el).toHaveClass('custom-class');
    expect(el.className).toMatch(/rounded-full/);
  });

  it('renders a leading dot when dot is true', () => {
    const { container } = render(<Badge dot>Active</Badge>);
    const dot = container.querySelector('.rounded-full .rounded-full');
    expect(dot).not.toBeNull();
  });
});

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Divider } from '../divider';

describe('Divider', () => {
  it('renders a separator with default horizontal orientation', () => {
    render(<Divider />);
    const sep = screen.getByRole('separator');
    expect(sep).toBeInTheDocument();
    expect(sep).toHaveClass('border-t');
  });

  it('renders a vertical separator with the right ARIA attribute', () => {
    render(<Divider orientation="vertical" />);
    const sep = screen.getByRole('separator');
    expect(sep).toHaveAttribute('aria-orientation', 'vertical');
    expect(sep).toHaveClass('border-l');
  });

  it('renders the label when provided horizontally', () => {
    render(<Divider label="OR" />);
    expect(screen.getByText('OR')).toBeInTheDocument();
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });

  it('applies the requested variant border style', () => {
    render(<Divider variant="dashed" />);
    expect(screen.getByRole('separator')).toHaveClass('border-dashed');
  });

  it('merges a custom className', () => {
    render(<Divider className="custom-class" />);
    expect(screen.getByRole('separator')).toHaveClass('custom-class');
  });
});

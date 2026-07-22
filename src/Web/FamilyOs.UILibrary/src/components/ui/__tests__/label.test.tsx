import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Label } from '../label';

describe('Label', () => {
  it('renders its children', () => {
    render(<Label>Email</Label>);
    expect(screen.getByText('Email')).toBeInTheDocument();
  });

  it('renders a required asterisk when required is true', () => {
    render(<Label required>Email</Label>);
    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('applies the requested size class', () => {
    render(<Label size="lg">Label</Label>);
    expect(screen.getByText('Label')).toHaveClass('text-base');
  });

  it('forwards the htmlFor attribute', () => {
    render(<Label htmlFor="email">Email</Label>);
    expect(screen.getByText('Email')).toHaveAttribute('for', 'email');
  });

  it('merges a custom className', () => {
    render(<Label className="custom-class">Label</Label>);
    const el = screen.getByText('Label');
    expect(el).toHaveClass('custom-class');
    expect(el.className).toMatch(/font-medium/);
  });
});

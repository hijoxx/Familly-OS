import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Kbd } from '../kbd';

describe('Kbd', () => {
  it('renders its children inside a kbd element', () => {
    render(<Kbd>Ctrl</Kbd>);
    const el = screen.getByText('Ctrl');
    expect(el.tagName.toLowerCase()).toBe('kbd');
  });

  it('applies the requested size class', () => {
    render(<Kbd size="lg">Esc</Kbd>);
    expect(screen.getByText('Esc')).toHaveClass('h-7');
  });

  it('applies the requested variant class', () => {
    render(<Kbd variant="outline">Tab</Kbd>);
    expect(screen.getByText('Tab')).toHaveClass('bg-transparent');
  });

  it('merges a custom className with the variant classes', () => {
    render(<Kbd className="custom-class">A</Kbd>);
    const el = screen.getByText('A');
    expect(el).toHaveClass('custom-class');
    expect(el.className).toMatch(/inline-flex/);
  });
});

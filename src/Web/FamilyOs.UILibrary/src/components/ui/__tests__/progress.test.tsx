import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Progress } from '../progress';

describe('Progress', () => {
  it('exposes role=progressbar with the accessible name', () => {
    render(<Progress value={42} aria-label="loading" />);
    expect(screen.getByRole('progressbar', { name: 'loading' })).toBeInTheDocument();
  });

  it('renders an indicator element translated by (100 - value) percent', () => {
    const { container } = render(<Progress value={25} aria-label="loading" />);
    const indicator = container.querySelector<HTMLDivElement>('.bg-primary');
    expect(indicator).not.toBeNull();
    expect(indicator?.getAttribute('style') ?? '').toContain('translateX(-75');
  });

  it('renders without value', () => {
    render(<Progress aria-label="loading" />);
    expect(screen.getByRole('progressbar', { name: 'loading' })).toBeInTheDocument();
  });
});

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { FlipCard } from '../flip-card';

describe('FlipCard', () => {
  it('renders both front and back content', () => {
    render(<FlipCard front="Front" back="Back" />);
    expect(screen.getByText('Front')).toBeInTheDocument();
    expect(screen.getByText('Back')).toBeInTheDocument();
  });

  it('exposes a button role', () => {
    render(<FlipCard front="F" back="B" aria-label="flip" />);
    expect(screen.getByRole('button', { name: 'flip' })).toBeInTheDocument();
  });

  it('toggles aria-pressed when trigger is "click"', async () => {
    render(<FlipCard front="F" back="B" trigger="click" />);
    const btn = screen.getByRole('button');
    expect(btn).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(btn);
    expect(btn).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(btn);
    expect(btn).toHaveAttribute('aria-pressed', 'false');
  });

  it('does not expose aria-pressed in hover mode', () => {
    render(<FlipCard front="F" back="B" trigger="hover" />);
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-pressed');
  });

  it('merges a custom className', () => {
    render(<FlipCard front="F" back="B" className="custom-class" />);
    expect(screen.getByRole('button')).toHaveClass('custom-class');
  });
});

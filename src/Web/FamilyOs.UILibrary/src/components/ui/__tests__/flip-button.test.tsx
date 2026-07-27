import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FlipButton } from '../flip-button';

describe('FlipButton', () => {
  it('renders both front and back content', () => {
    render(<FlipButton front="Hello" back="World" />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(screen.getByText('World')).toBeInTheDocument();
  });

  it('exposes a button role', () => {
    render(<FlipButton front="Front" back="Back" aria-label="flip" />);
    expect(screen.getByRole('button', { name: 'flip' })).toBeInTheDocument();
  });

  it('fires onClick when clicked', async () => {
    const onClick = vi.fn();
    render(<FlipButton front="F" back="B" onClick={onClick} />);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('does not fire onClick when disabled', async () => {
    const onClick = vi.fn();
    render(<FlipButton front="F" back="B" disabled onClick={onClick} />);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('merges a custom className', () => {
    render(<FlipButton front="F" back="B" className="custom-class" />);
    expect(screen.getByRole('button')).toHaveClass('custom-class');
  });
});

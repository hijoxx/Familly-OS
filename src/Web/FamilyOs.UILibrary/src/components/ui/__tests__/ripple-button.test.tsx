import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RippleButton } from '../ripple-button';

describe('RippleButton', () => {
  it('renders its children', () => {
    render(<RippleButton>Click me</RippleButton>);
    expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument();
  });

  it('fires onClick when clicked', async () => {
    const onClick = vi.fn();
    render(<RippleButton onClick={onClick}>Go</RippleButton>);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('does not fire onClick when disabled', async () => {
    const onClick = vi.fn();
    render(
      <RippleButton disabled onClick={onClick}>
        Go
      </RippleButton>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('applies the requested variant class', () => {
    render(<RippleButton variant="outline">Outline</RippleButton>);
    expect(screen.getByRole('button')).toHaveClass('border');
  });

  it('merges a custom className', () => {
    render(<RippleButton className="custom-class">Click</RippleButton>);
    expect(screen.getByRole('button')).toHaveClass('custom-class');
  });
});

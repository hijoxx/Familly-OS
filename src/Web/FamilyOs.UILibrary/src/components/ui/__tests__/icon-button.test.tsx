import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { IconButton } from '../icon-button';

describe('IconButton', () => {
  it('renders the icon and exposes an accessible label', () => {
    render(
      <IconButton aria-label="Settings" icon={<span data-testid="icon" />} />,
    );
    expect(screen.getByRole('button', { name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('fires onClick when clicked', async () => {
    const onClick = vi.fn();
    render(
      <IconButton
        aria-label="Settings"
        icon={<span />}
        onClick={onClick}
      />,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('disables the button when disabled is true', async () => {
    const onClick = vi.fn();
    render(
      <IconButton
        aria-label="Settings"
        icon={<span />}
        disabled
        onClick={onClick}
      />,
    );
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
    await userEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('shows a spinner and disables interaction when loading', async () => {
    const onClick = vi.fn();
    render(
      <IconButton
        aria-label="Saving"
        icon={<span data-testid="icon" />}
        loading
        onClick={onClick}
      />,
    );
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
    expect(screen.queryByTestId('icon')).not.toBeInTheDocument();
    await userEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('applies the rounded variant class', () => {
    render(
      <IconButton aria-label="Settings" icon={<span />} rounded />,
    );
    expect(screen.getByRole('button')).toHaveClass('rounded-full');
  });
});

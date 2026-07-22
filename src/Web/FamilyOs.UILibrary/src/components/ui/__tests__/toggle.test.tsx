import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Toggle } from '../toggle';

describe('Toggle', () => {
  it('toggles the pressed state on click', async () => {
    render(<Toggle aria-label="bold">B</Toggle>);
    const btn = screen.getByRole('button', { name: 'bold' });
    expect(btn).toHaveAttribute('data-state', 'off');
    await userEvent.click(btn);
    expect(btn).toHaveAttribute('data-state', 'on');
  });

  it('fires onPressedChange with the new state', async () => {
    const onPressedChange = vi.fn();
    render(
      <Toggle aria-label="italic" onPressedChange={onPressedChange}>
        I
      </Toggle>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onPressedChange).toHaveBeenCalledWith(true);
  });

  it('disables interaction when disabled', async () => {
    const onPressedChange = vi.fn();
    render(
      <Toggle disabled aria-label="u" onPressedChange={onPressedChange}>
        U
      </Toggle>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onPressedChange).not.toHaveBeenCalled();
  });
});

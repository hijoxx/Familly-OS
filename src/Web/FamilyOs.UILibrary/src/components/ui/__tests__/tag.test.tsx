import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Tag } from '../tag';

describe('Tag', () => {
  it('renders its children', () => {
    render(<Tag>+18</Tag>);
    expect(screen.getByText('+18')).toBeInTheDocument();
  });

  it('does not render a remove button by default', () => {
    render(<Tag>+18</Tag>);
    expect(screen.queryByRole('button', { name: 'Remove' })).not.toBeInTheDocument();
  });

  it('renders a remove button when removable and calls onRemove on click', async () => {
    const onRemove = vi.fn();
    render(
      <Tag removable onRemove={onRemove}>
        +18
      </Tag>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onRemove).toHaveBeenCalledOnce();
  });

  it('renders the optional icon', () => {
    render(<Tag icon={<span data-testid="icon" />}>x</Tag>);
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });
});

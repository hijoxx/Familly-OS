import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Alert } from '../alert';

describe('Alert', () => {
  it('has the alert role', () => {
    render(<Alert>Heads up!</Alert>);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('renders the title and children', () => {
    render(<Alert title="Warning">The thing happened</Alert>);
    expect(screen.getByText('Warning')).toBeInTheDocument();
    expect(screen.getByText('The thing happened')).toBeInTheDocument();
  });

  it('applies the error variant class', () => {
    render(
      <Alert variant="error" title="Boom">
        Failed
      </Alert>,
    );
    expect(screen.getByRole('alert').className).toMatch(/error/);
  });

  it('renders a dismiss button that fires onDismiss', async () => {
    const onDismiss = vi.fn();
    render(
      <Alert dismissible onDismiss={onDismiss}>
        Heads up
      </Alert>,
    );
    const dismiss = screen.getByRole('button', { name: 'Dismiss' });
    await userEvent.click(dismiss);
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it('does not render a dismiss button by default', () => {
    render(<Alert>Heads up</Alert>);
    expect(screen.queryByRole('button', { name: 'Dismiss' })).not.toBeInTheDocument();
  });
});

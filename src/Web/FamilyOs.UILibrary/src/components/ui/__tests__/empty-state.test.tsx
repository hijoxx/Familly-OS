import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EmptyState } from '../empty-state';
import { ErrorState } from '../error-state';

describe('EmptyState', () => {
  it('renders title and description', () => {
    render(<EmptyState title="No runs yet" description="Upload your first run." />);
    expect(screen.getByRole('heading', { name: 'No runs yet' })).toBeInTheDocument();
    expect(screen.getByText('Upload your first run.')).toBeInTheDocument();
  });

  it('renders the optional action', () => {
    render(
      <EmptyState
        title="Empty"
        action={<button type="button">Upload</button>}
      />,
    );
    expect(screen.getByRole('button', { name: 'Upload' })).toBeInTheDocument();
  });
});

describe('ErrorState', () => {
  it('renders title and description with a destructive icon area', () => {
    render(<ErrorState title="Failed" description="Try again." />);
    expect(screen.getByRole('heading', { name: 'Failed' })).toBeInTheDocument();
    expect(screen.getByText('Try again.')).toBeInTheDocument();
  });

  it('shows the retry button only when onRetry is provided and calls it', async () => {
    const onRetry = vi.fn();
    render(<ErrorState onRetry={onRetry} retryLabel="Retry now" />);

    await userEvent.click(screen.getByRole('button', { name: 'Retry now' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('hides the retry button without onRetry', () => {
    render(<ErrorState />);
    expect(screen.queryByRole('button', { name: /try again/i })).not.toBeInTheDocument();
  });

  it('exposes technical details when an error is passed', async () => {
    render(<ErrorState error={new Error('boom')} />);

    const summary = screen.getByText('Technical details');
    await userEvent.click(summary);
    expect(screen.getByText('boom')).toBeInTheDocument();
  });
});
